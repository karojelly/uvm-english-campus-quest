#!/usr/bin/env python3
"""Servidor local para UVM English: The Campus Quest.
El Service Worker (modo offline/PWA) necesita http://localhost; no funciona con file://.
Uso:  python3 serve.py   (o doble clic en start-windows.bat / start-mac-linux.sh)
"""
import http.server, socketserver, os, sys, webbrowser, threading
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def log_message(self, *a): pass
for port in range(PORT, PORT + 20):
    try:
        httpd = socketserver.ThreadingTCPServer(('127.0.0.1', port), H)
        break
    except OSError:
        continue
else:
    sys.exit('No hay puertos libres entre %d y %d' % (PORT, PORT + 19))
url = 'http://localhost:%d/' % port
print('UVM English: The Campus Quest')
print('Abriendo', url, '(Ctrl+C para detener)')
if '--no-browser' not in sys.argv:
    threading.Timer(0.8, lambda: webbrowser.open(url)).start()
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    print('\nServidor detenido.')
