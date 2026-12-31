"""Sólo para el COG S09 E013 de Copernicus GLO-30, edición consultada. Ver CREDITS.md."""
from pathlib import Path
import json, statistics, xml.etree.ElementTree as ET, sys
import struct,subprocess,zlib
url='https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S09_00_E013_00_DEM/Copernicus_DSM_COG_10_S09_00_E013_00_DEM.tif'
def leer(i,n):
 b=subprocess.check_output(['curl','-fsSL','--max-time','20','-r',f'{i}-{i+n-1}',url])
 if len(b)!=n: raise ValueError("Respuesta parcial inválida")
 return b
cab=leer(0,1224)
assert struct.unpack_from('<6d',cab,438)[3:5]==(13,-8)
i,n=[struct.unpack_from('<I',cab,k+8*4)[0] for k in (1096,1160)]
datos=zlib.decompress(leer(i,n))
def fila(y):
 a=bytearray(datos[(y-2048)*4096:(y-2047)*4096])
 for j in range(1,len(a)):a[j]=(a[j]+a[j-1])%256
 return [struct.unpack('>f',a[x::1024])[0] for x in range(826,863)]
grid=[fila(y) for y in range(2903,2940)]
# Percentil bajo local para reducir el efecto de tejados, después suavizar.
def filtrar(m,r,fn):
 return [[fn([v for fila in m[max(0,j-r):j+r+1] for v in fila[max(0,k-r):k+r+1]])
          for k in range(37)] for j in range(37)]
baja=filtrar(grid,2,lambda v:sorted(v)[len(v)//5])
lisa=filtrar(filtrar(baja,2,statistics.mean),2,statistics.mean)
salida=Path(__file__).parent
(salida/'cotas.json').write_text(json.dumps([[round(v,2) for v in f] for f in lisa],separators=(',',':')))
raiz=ET.parse(sys.argv[1])
puntos={q.get('id'):[round((float(q.get('lon'))-13.2345)*110015-1664,1),
                     round((-8.8115-float(q.get('lat')))*110600+1293,1)] for q in raiz.findall('node')}
costa=[]
for q in raiz.find("way[@id='854388258']").findall('nd'):
 x,z=puntos[q.get('ref')]
 costa.append([x,z])
 if x<-2176:break
assert all(a[0]>b[0] for a,b in zip(costa,costa[1:]))
(salida/'costa.json').write_text(json.dumps(costa[::-1]))
