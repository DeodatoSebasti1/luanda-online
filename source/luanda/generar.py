"""Recorte experimental. Datos © OpenStreetMap contributors, ODbL 1.0."""
import gzip, json, math, sys
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
from shapely import union_all
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import split

destino = Path(__file__).parent / 'celdas'
destino.mkdir(exist_ok=True)
X, Z = -1664, 1293
lon, lat = 13.2345, -8.8115
area = box(X-512, Z-512, X+512, Z+512)
celdas = {(i,j): [[],[],[],[],[],[]] for i in range(-8,-4) for j in range(4,8)}
limites = {k: box(i*256-128,j*256-243,i*256+128,j*256+13)
           for k in celdas for i,j in [k]}
assert union_all(list(limites.values())).equals(area)

def partes(g, tipo):
    if g.is_empty:
        return
    if g.geom_type == tipo:
        yield g
    for h in getattr(g, 'geoms', []):
        yield from partes(h, tipo)

def puntos(g):
    anillo = g.geom_type == 'Polygon'
    coords = orient(g).exterior.coords[:-1] if anillo else g.coords
    p = []
    for x,z in coords:
        q = [round(x*10),round(z*10)]
        if not p or q != p[-1]:
            p.append(q)
    return p

def cortar(g, capa, ficha, tipo='LineString'):
    for k,b in limites.items():
        if not b.intersects(g):
            continue
        for h in partes(g.intersection(b), tipo):
            p = puntos(h)
            if len(p) >= (3 if tipo=='Polygon' else 2):
                celdas[k][capa].append(ficha(p))

raiz = ET.parse(sys.argv[1])
nodos = {a.get('id'): (X+(float(a.get('lon'))-lon)*110015,
                       Z-(float(a.get('lat'))-lat)*110600) for a in raiz.findall('node')}
vias, casas, costas = [], [], []
grados = Counter()
for w in raiz.findall('way'):
    t = {a.get('k'):a.get('v') for a in w.findall('tag')}
    ids = [a.get('ref') for a in w.findall('nd')]
    if len(ids)<2:
        continue
    l = LineString([nodos[i] for i in ids])
    if not area.intersects(l):
        continue
    if t.get('natural') == 'coastline':
        costas.append(l)
    if t.get('building','no')!='no' and l.is_ring:
        casas.append((int(w.get('id')),t,Polygon(l)))
    h = t.get('highway','').replace('_link','')
    if h in ('path','footway','pedestrian','cycleway'):
        cortar(l,2,lambda p:[7 if h=='cycleway' else 6,p])
    if h not in ('primary','secondary','trunk','residential','service','unclassified','tertiary','living_street') or t.get('access') in ('private','no'):
        continue
    cat = {'primary':2,'trunk':3,'secondary':1,'tertiary':1}.get(h,0)
    n = t.get('lanes','')
    ancho = 2.2 if h=='service' else max(2.38,min(10.6,(int(n) if n.isdigit() else [2,2,3,3][cat])*1.58+.44))
    sentido = t.get('oneway')
    if sentido=='-1':
        l = l.reverse()
    unica = int(sentido in ('yes','1','-1') or t.get('junction')=='roundabout')
    nombre = t.get('name:pt') or t.get('name') or t.get('alt_name','Via local')
    cortar(l,0,lambda p:[round(ancho*100),cat,nombre,p,unica])
    vias.append(l.buffer(ancho,quad_segs=3))
    for a,b in zip(ids,ids[1:]):
        grados.update([a,b])
assert len(costas)==1
zonas = split(area,costas[0]).geoms
assert len(zonas)==2
mar = next(g for g in zonas if g.contains(Point(X,Z-480)))
cortar(mar,2,lambda p:[3,p],'Polygon')
asfalto = union_all(vias).simplify(.16)
cortar(asfalto.boundary,4,lambda p:p)
pisos = 0
for clave,t,g in casas:
    if not area.covers(g) or not g.is_valid:
        continue
    q = max(partes(g.difference(asfalto),'Polygon'),key=lambda h:h.area,default=None)
    if not q or q.area<18 or q.intersects(mar):
        continue
    x,z = q.centroid.coords[0]
    n = t.get('building:levels','')
    pisos += n.isdigit()
    altura = max(1,min(65,int(n))) if n.isdigit() else 2+clave%4
    p = puntos(q.simplify(.25))
    if len(p)<3 or not Polygon(p).is_valid:
        continue
    if clave==37013316:
        print('BNA',x,z,q.representative_point())
    celdas[math.floor((x+128)/256),math.floor((z+243)/256)][1].append(
        [clave,altura,1 if altura>=5 else 0,p,[]])
for (i,j),d in celdas.items():
    (destino/f'{i}_{j}.bin').write_bytes(gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
print('Capas', [sum(len(d[i]) for d in celdas.values()) for i in range(6)],
      'mar m²',round(mar.area),'pisos conocidos',pisos,
      'cruces',sum(v>=3 and area.contains(Point(nodos[k])) for k,v in grados.items()))
