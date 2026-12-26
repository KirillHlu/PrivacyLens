"""PrivacyLens static loopback server. Python 3.10+; no upload endpoint."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, webbrowser, threading, sys

ROOT = Path(__file__).resolve().parent / "web"
class Static(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".mjs":"text/javascript",".wasm":"application/wasm",
                      ".gz":"application/octet-stream",".onnx":"application/octet-stream"}
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args): pass
    def list_directory(self,path): self.send_error(403)
    def end_headers(self):
        self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.send_header("Cross-Origin-Opener-Policy","same-origin")
        self.send_header("Cross-Origin-Embedder-Policy","require-corp")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("X-Content-Type-Options","nosniff")
        super().end_headers()

if __name__=="__main__":
    host="0.0.0.0" if os.environ.get("PL_CONTAINER")=="1" else "127.0.0.1"
    try:
        http=ThreadingHTTPServer((host,8765),Static)
    except OSError:
        if host!="127.0.0.1" or "--serve" in sys.argv: raise
        http=ThreadingHTTPServer((host,0),Static)
    url=f"http://127.0.0.1:{http.server_port}/"
    print(url,"  |  Ctrl+C to stop",flush=True)
    if "--serve" not in sys.argv: threading.Timer(.5,webbrowser.open,args=(url,)).start()
    try: http.serve_forever()
    except KeyboardInterrupt: pass
    finally: http.server_close()
