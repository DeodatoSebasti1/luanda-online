"""Servidor local de ensayo. Nunca escribe en dist."""
import gzip, re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

base = Path(__file__).resolve().parent
dist = base.parents[1] / 'dist'
vacio = gzip.compress(b'[[],[],[],[],[],[]]')
inicio = '/?calle=-1650,1132,1.27,0.12&pruebas=1'
aviso = """<a style="position:fixed;bottom:2px;right:4px;z-index:99999;background:#102233df;color:white;padding:5px;font:12px sans-serif" href="https://www.openstreetmap.org/copyright">Marginal · ensaio 0.3 | © OpenStreetMap contributors · ODbL</a>"""

def sustituir(s, antes, despues):
    if s.count(antes)!=1:
        raise ValueError(antes)
    return s.replace(antes,despues)

class Ensayo(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory=str(dist))

    def do_GET(self):
        ruta = urlsplit(self.path).path
        if self.path=='/':
            self.send_response(302)
            self.send_header('Location',inicio)
            self.end_headers()
            return
        tipo = 'application/octet-stream'
        m = re.fullmatch(r'/ciudad/(?:norte/|urbana/)?(-?\d+_-?\d+\.bin)',ruta)
        if m:
            archivo = base/'celdas'/m[1]
            datos = archivo.read_bytes() if archivo.exists() else vacio
        elif re.fullmatch(r'/ciudad/(?:urbana/)?mdt/-?\d+_-?\d+\.bin',ruta):
            datos = gzip.compress(bytes(103*103*2))
        elif ruta=='/ciudad/urbana/horizonte.bin':
            datos = gzip.compress(bytes(701*1056*2))
        elif ruta in ('/','/index.html','/en.html'):
            tipo = 'text/html; charset=utf-8'
            datos = ((dist/'index.html').read_text()+aviso).encode()
        elif ruta in ('/ciudad.js','/juego.js'):
            tipo = 'text/javascript; charset=utf-8'
            s = (dist/ruta[1:]).read_text()
            if ruta=='/ciudad.js':
                # No montar sedes, parques ni infraestructura específica de Bogotá.
                s = sustituir(s,'prepararSede(t.id),calles?.preparar(t.id)', 'null,null')
                a = s.index(' separadores(b,d,n,t.i,t.j)')
                b = s.index(' const grupos=conjuntoDe(t.id)',a)
                s = s[:a]+s[b:]
                s = sustituir(s,"poligono(r,'estanque',0xffffff,.151+fase,1)", "poligono(r,'solid',0x207c99,.21,1)")
                inicio_agua = s.index("const agua=redAgua[")
                fin_agua = s.index("const laminas=agua.filter",inicio_agua)
                s = s[:inicio_agua]+"const agua=zonas.filter(q=>q[0]===3).map(q=>[0,0,q[1]])\n  "+s[fin_agua:]
            else:
                s = s.replace('Math.round(2550+','Math.round(0+')
                s = sustituir(s,'  cabinaPropia(dt)',"""  cabinaPropia(dt)
  if(window.vistaMarginal){
   camera.position.set(-1664,235,1320)
   camera.lookAt(-1664,0,1100)
  }""")
                s += """
window.ensayo=()=>({x:p.x,z:p.z,a:p.a,y:altura(p.x,p.z),auto:!!p.seat,
 calle:calleCercana(p.x,p.z)[0],bna:blocked(-1721.52,1221.2,.3,null,false),
 libre:blocked(-1650,1136,.3,null,false),mar:blocked(-1650,1000,.3,null,false)})
"""
            datos = s.encode()
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type',tipo)
        self.send_header('Content-Length',str(len(datos)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(datos)

ThreadingHTTPServer(('127.0.0.1',8033),Ensayo).serve_forever()
