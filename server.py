
#!/usr/bin/env python3
from http.server import HTTPServer, SimpleHTTPRequestHandler
import socketserver
import os

PORT = 43451

class UTF8HTTPRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        super().end_headers()
    
    def guess_type(self, path):
        mimetype = super().guess_type(path)
        if mimetype and 'text' in mimetype:
            return f'{mimetype}; charset=utf-8'
        return mimetype

os.chdir('/workspace')

with HTTPServer(('', PORT), UTF8HTTPRequestHandler) as httpd:
    print(f"Server running at http://localhost:{PORT}")
    print("Press Ctrl+C to stop the server")
    httpd.serve_forever()
