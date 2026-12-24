import json,re,difflib,unicodedata,geopandas as gpd,warnings;warnings.filterwarnings('ignore')
R=json.load(open('odop.json'));l=gpd.read_parquet('LGD.parquet')
SM={'JAMMU & KASHMIR':'Jammu & Kashmir','ANDAMAN & NICOBAR':'Andaman & Nicobar Islands','DADRA,NAGAR HAVELI,DAMAN & DIU':'Dadra & Nagar Haveli and Daman & Diu'}
l['st']=[SM.get(s,s.title()) for s in l.stname]
n=lambda s:re.sub('[^a-z]','',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode().replace('district',''))
def forms(d):
    a=re.sub(r'\(.*?\)','',d); o=[d,a]+re.findall(r'\((.*?)\)',d)+re.split('/',a); return {n(x) for x in o if n(x)}
AL=json.load(open('alias.json')) if __import__('os').path.exists('alias.json') else {}
M={};miss=[]
D={(r[1],r[2]) for r in R}
for s,d in sorted(D):
    p={n(x):x for x in l[l.st==s].dtname}; f=forms(AL[s+'|'+d]) if s+'|'+d in AL else forms(d); h=[p[x] for x in f if x in p]
    if not h:
        c=[(difflib.SequenceMatcher(None,x,y).ratio(),p[y]) for x in f for y in p]; c.sort(reverse=True)
        if c and c[0][0]>=.86: h=[c[0][1]]; print('fuzzy',s,'|',d,'->',h[0],round(c[0][0],2))
    if h: M[s+'|'+d]=h[0]
    else: miss.append((s,d,[x[1] for x in c[:3]]))
print(len(D),len(M));[print('MISS',x) for x in miss]
got={(k.split('|')[0],v) for k,v in M.items()}
print('no product:',[(r.st,r.dtname) for _,r in l.iterrows() if (r.st,r.dtname) not in got])
dup={}
for k,v in M.items(): dup.setdefault((k.split('|')[0],v),[]).append(k)
print('dup',[v for v in dup.values() if len(v)>1]); json.dump(M,open('match.json','w'),ensure_ascii=False)
