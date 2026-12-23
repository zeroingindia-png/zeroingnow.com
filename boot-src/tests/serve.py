#!/usr/bin/env python3
"""Serves app/ for the browser tests exactly as it is published, except that each page's own rule also allows the test engine on this computer, and the
test tool's own way of asking questions (eval). Pages stay as they are on the real site."""
import http.server, os, pathlib, sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        p = pathlib.Path(self.translate_path(self.path))
        if p.is_dir(): p = p / "index.html"
        if p.suffix != ".html" or not p.exists(): return super().do_GET()
        b = p.read_text(encoding="utf-8").replace("connect-src 'self'", "connect-src 'self' http://localhost:* http://127.0.0.1:*", 1).replace("script-src 'self'", "script-src 'self' 'unsafe-eval'", 1).encode()
        self.send_response(200); self.send_header("content-type", "text/html; charset=utf-8"); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
class S(http.server.ThreadingHTTPServer): allow_reuse_address = True; daemon_threads = True; request_queue_size = 128
if __name__ == "__main__":
    os.chdir(pathlib.Path(__file__).resolve().parent.parent / "app"); S(("", int(sys.argv[1]) if len(sys.argv) > 1 else 8798), H).serve_forever()
