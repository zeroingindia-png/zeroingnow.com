"""Run Boot on your own computer: python3 serve.py, then open http://127.0.0.1:8080
The app works offline for the shopper side. Brand checks use the engine set in app/config.js
(the public Boot engine by default, or your own; see worker/). Nothing is shared unless you tick the box."""
import http.server, functools, os, sys, webbrowser
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(os.path.dirname(os.path.abspath(__file__)), "app"))
print(f"Boot is running at http://127.0.0.1:{port}  (Ctrl+C to stop)")
try: webbrowser.open(f"http://127.0.0.1:{port}")
except Exception:
    print("Open the address above in your browser.")  # no default browser on this machine
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
