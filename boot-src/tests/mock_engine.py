import json, http.server
R={"/api/check":{"url":"https://haldi.example.in/","checked":"2026-12-16T09:00:00Z","audit":{"findings":[{"severity":"high","finding":"No meta description.","fix":"Write one under 155 characters."},{"severity":"medium","finding":"2 H1 headings on the page.","fix":"Use exactly one H1."}]},"claims":[{"phrase":"clinically proven","context":"…our clinically proven gel…","proof_needed":"Test report naming the lab, sample size and date."},{"phrase":"Only 3 left","context":"…Only 3 left! Hurry…","proof_needed":"Must be true at that moment."}]},
"/api/keywords":{"seed":"haldi gel","ideas":["haldi gel for face","haldi gel price","best haldi gel for oily skin","haldi gel benefits"],"check_demand":"https://trends.google.com/trends/explore?geo=IN&q=haldi+gel"},
"/api/share":{"saved":True,"id":"abc","delete_token":"tok"},"/api/forget":{"deleted":1}}
class H(http.server.SimpleHTTPRequestHandler):
    def cors(s):
        s.send_header("access-control-allow-origin","*"); s.send_header("access-control-allow-headers","content-type")
    def do_OPTIONS(s): s.send_response(204); s.cors(); s.end_headers()
    def do_POST(s):
        n=int(s.headers.get("content-length",0)); body=json.loads(s.rfile.read(n) or b"{}")
        if s.path=="/api/share": open("/tmp/shared.json","w").write(json.dumps(body))
        s.send_response(200); s.send_header("content-type","application/json"); s.cors(); s.end_headers(); s.wfile.write(json.dumps(R[s.path]).encode())
http.server.ThreadingHTTPServer(("127.0.0.1",8799),H).serve_forever()
