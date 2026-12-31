"""Complemento OSM. Mantiene intactos los seis canales originales de 0.3."""
from pathlib import Path
import math, json, sys, xml.etree.ElementTree as ET
from collections import defaultdict
datos=defaultdict(list)
for q in ET.parse(sys.argv[1]).findall('node'):
    t={a.get('k'):a.get('v') for a in q.findall('tag')}
    tipo=1 if t.get('highway')=='traffic_signals' else 2 if t.get('natural')=='tree' else 0
    if not tipo:
        continue
    x=round((float(q.get('lon'))-13.2345)*110015-1664,1)
    z=round((-8.8115-float(q.get('lat')))*110600+1293,1)
    i,j=math.floor((x+128)/256),math.floor((z+243)/256)
    if -8<=i<=-5 and 4<=j<=7:
        datos[f'{i}_{j}'].append([tipo,x,z])
for t in (1,2):
    print(t,sum(v[0]==t for p in datos.values() for v in p))
Path(__file__).with_name('puntos.json').write_text(json.dumps(datos,separators=(',',':'),sort_keys=True))
