"""Verifica los datos publicados sin dependencias externas."""
import gzip, json, math
from pathlib import Path

base = Path(__file__).parent/'celdas'
edificios = set()
capas = [0]*6
nombres = set()
for i in range(-8,-4):
    for j in range(4,8):
        with gzip.open(base/f'{i}_{j}.bin') as f:
            d = json.load(f)
        assert len(d)==6
        for k,r in enumerate(d):
            capas[k]+=len(r)
        lineas = list(d[4])
        for ancho,clase,nombre,p,sentido in d[0]:
            assert ancho>0 and sentido in (0,1)
            nombres.add(nombre)
            lineas.append(p)
        for t,p in d[2]:
            assert len(p)>=(3 if t==3 else 2)
            lineas.append(p)
        for linea in lineas:
            assert len(linea)>=2
            for x,z in linea:
                assert abs(x-i*2560)<=1280 and abs(z+1150-j*2560)<=1280
        for clave,n,perfil,p,frentes in d[1]:
            assert clave not in edificios and len(p)>=3 and 1<=n<=65
            edificios.add(clave)
assert 37013316 in edificios and 'Avenida 4 de Fevereiro' in nombres
assert capas==[370,150,57,0,297,0]
print('OK', capas)
