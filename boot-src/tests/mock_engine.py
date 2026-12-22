import json, http.server, os
R={"/api/check":{"url":"https://haldi.example.in/","checked":"2026-12-16T09:00:00Z","audit":{"findings":[{"severity":"high","finding":"No meta description.","fix":"Write one under 155 characters."},{"severity":"medium","finding":"2 H1 headings on the page.","fix":"Use exactly one H1."}]},"claims":[{"phrase":"clinically proven","context":"…our clinically proven gel…","proof_needed":"Test report naming the lab, sample size and date."},{"phrase":"Only 3 left","context":"…Only 3 left! Hurry…","proof_needed":"Must be true at that moment."}]},
"/api/keywords":{"seed":"haldi gel","ideas":["haldi gel for face","haldi gel price","best haldi gel for oily skin","haldi gel benefits"],"check_demand":"https://trends.google.com/trends/explore?geo=IN&q=haldi+gel"},
"/api/product":json.load(open(os.path.join(os.path.dirname(__file__),"fixtures","product.json"))),
"/api/ask":{"skill":"honest-marketing-india","picked":"matched","answer":"1. Haldi, honestly.\n2. Made in India.\n3. No claims we cannot show."},
"/api/share":{"saved":True,"id":"abc","delete_token":"tok"},"/api/forget":{"deleted":1},"/api/account/me":{"account":{"kind":"brand","name":"Test","site":"haldi.example.in","since":"2026-12-23"}}}
class H(http.server.SimpleHTTPRequestHandler):
    def cors(self):
        self.send_header("access-control-allow-origin","*"); self.send_header("access-control-allow-headers","content-type")
    def do_OPTIONS(self): self.send_response(204); self.cors(); self.end_headers()
    def do_POST(self):
        n=int(self.headers.get("content-length",0)); body=json.loads(self.rfile.read(n) or b"{}")
        if self.path=="/api/share":
            with open("/tmp/shared.json","w") as fh: fh.write(json.dumps(body))
        self.send_response(200); self.send_header("content-type","application/json"); self.cors(); self.end_headers(); self.wfile.write(json.dumps(R[self.path]).encode())
http.server.ThreadingHTTPServer(("127.0.0.1",8799),H).serve_forever()
