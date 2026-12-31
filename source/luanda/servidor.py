"""Sirve la entrada independiente y los recursos compartidos. Sólo loopback."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit,unquote
import re,sys
base=Path(__file__).resolve().parent
dist=base.parents[1]/'dist'

class Local(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory=str(dist))

    def translate_path(self,path):
        ruta=unquote(urlsplit(path).path)
        if ruta=='/':
            return str(base/'luanda.html')
        if re.fullmatch(r'/luanda/(region\.js|inicio\.js|cotas\.json|costa\.json|puntos\.json|celdas/-?\d+_-?\d+\.bin)',ruta):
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
    ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8000),Local).serve_forever()
