"""Sirve la entrada independiente y los recursos compartidos. Loopback por defecto; usar --lan para red local (iPhone)."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit,unquote
import re,socket,sys
base=Path(__file__).resolve().parent
dist=base.parents[1]/'dist'

class Local(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory=str(dist))

    def translate_path(self,path):
        ruta=unquote(urlsplit(path).path)
        if ruta=='/':
            return str(base/'luanda.html')
        if re.fullmatch(r'/luanda/(region\.js|inicio\.js|carga\.js|cotas\.json|costa\.json|puntos\.json|celdas/-?\d+_-?\d+\.bin)',ruta):
            return str(base/ruta[8:])
        archivo=Path(super().translate_path(path))
        clave=archivo.relative_to(dist).parts
        if not clave or clave[0] in ('ciudad','barrio.json','vias.json','index.html','en.html'):
            return str(base/'sin-acceso')
        return str(archivo)

    def list_directory(self,path):
        self.send_error(403)

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

if __name__=='__main__':
    args=[a for a in sys.argv[1:] if a!='--lan']
    lan='--lan' in sys.argv[1:]
    puerto=int(args[0]) if args else 8000
    host='0.0.0.0' if lan else '127.0.0.1'
    if lan:
        try:
            s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
            s.connect(('1.1.1.1',80))
            ip=s.getsockname()[0]
            s.close()
        except Exception:
            ip='0.0.0.0'
        print(f'Luanda Online (LAN): http://{ip}:{puerto}/  (local: http://127.0.0.1:{puerto}/)',flush=True)
    ThreadingHTTPServer((host,puerto),Local).serve_forever()
