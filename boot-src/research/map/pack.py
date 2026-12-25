import geopandas as gpd,json,re,os,warnings;warnings.filterwarnings('ignore')
from shapely.ops import polylabel
OUT=os.environ.get('BOOT_INDIA','../../app/india'); os.makedirs(OUT+'/d',exist_ok=True)
LAST=re.compile(r'^(food processing|tourism|handicrafts?( items| products?)?|handloom|marine (products|foods)|engineering (products|goods.*)|pharma\w*(/ medical equipment| related)?|(ready ?made )?garments( & (apparel|textiles))?|textiles?|agr[io] products|chemicals?\b.*|fruits|cement|furniture products)$',re.I) # words any district could use go after the ones only it can
R=json.load(open('odop.json'));M=json.load(open('match.json'));FIX=FIX0=json.load(open('en_fix.json'));HP=[x for l in open('hi_products.txt').read().strip().split('\n') for x in l.split('|')]
u=[]
for r in R:
    if r[3] not in u: u.append(r[3])
assert len(u)==len(HP)==846; HP=dict(zip(u,HP,strict=True))
SN={'JAMMU & KASHMIR':'Jammu and Kashmir','ANDAMAN & NICOBAR':'Andaman and Nicobar Islands','DADRA,NAGAR HAVELI,DAMAN & DIU':'Dadra and Nagar Haveli and Daman and Diu'}
SH={'ANDAMAN & NICOBAR':'अंडमान और निकोबार','ANDHRA PRADESH':'आंध्र प्रदेश','ARUNACHAL PRADESH':'अरुणाचल प्रदेश','ASSAM':'असम','BIHAR':'बिहार','CHANDIGARH':'चंडीगढ़','CHHATTISGARH':'छत्तीसगढ़','DADRA,NAGAR HAVELI,DAMAN & DIU':'दादरा नगर हवेली और दमन दीव','DELHI':'दिल्ली','GOA':'गोवा','GUJARAT':'गुजरात','HARYANA':'हरियाणा','HIMACHAL PRADESH':'हिमाचल प्रदेश','JAMMU & KASHMIR':'जम्मू और कश्मीर','JHARKHAND':'झारखंड','KARNATAKA':'कर्नाटक','KERALA':'केरल','LADAKH':'लद्दाख','LAKSHADWEEP':'लक्षद्वीप','MADHYA PRADESH':'मध्य प्रदेश','MAHARASHTRA':'महाराष्ट्र','MANIPUR':'मणिपुर','MEGHALAYA':'मेघालय','MIZORAM':'मिज़ोरम','NAGALAND':'नागालैंड','ODISHA':'ओडिशा','PUDUCHERRY':'पुदुचेरी','PUNJAB':'पंजाब','RAJASTHAN':'राजस्थान','SIKKIM':'सिक्किम','TAMIL NADU':'तमिलनाडु','TELANGANA':'तेलंगाना','TRIPURA':'त्रिपुरा','UTTAR PRADESH':'उत्तर प्रदेश','UTTARAKHAND':'उत्तराखंड','WEST BENGAL':'पश्चिम बंगाल'}
# Districts newer than the outline we have. They are found by name and open the district they were carved from. 1: the official list has nothing for them yet.
IN={('MADHYA PRADESH','Rewa'):[['Mauganj','मऊगंज',1]],('MADHYA PRADESH','Satna'):[['Maihar','मैहर',1]],('MADHYA PRADESH','Chhindwara'):[['Pandhurna','पांढुर्ना',1]],('NAGALAND','Phek'):[['Meluri','मेलुरी',1]],('ARUNACHAL PRADESH','West Kameng'):[['Bichom','बिचोम',0]],('ARUNACHAL PRADESH','Lower Subansiri'):[['Keyi Panyor','केई पान्योर',0]]}
# A name too long to write on the drawing. Everywhere else the whole name is used. The address keeps its first form, so links go on working.
SHORT={'Dr. B.R. Ambedkar Konaseema':['Konaseema','कोनसीमा']};KEY={'Dr. B.R. Ambedkar Konaseema':'konaseema'}
DN={'Konaseema':'Dr. B.R. Ambedkar Konaseema','North And Middle Andaman':'North and Middle Andaman','Alluri Sitharama Raju':'Alluri Sitarama Raju','Ntr':'NTR','Spsr Nellore':'Nellore','Visakhapatanam':'Visakhapatnam','Y.S.R.':'YSR Kadapa','Itanagar capital complex':'Itanagar','Kamrup Metro':'Kamrup Metropolitan','Marigaon':'Morigaon','South Salmara Mancachar':'South Salmara-Mankachar','Karimganj':'Sribhumi (Karimganj)','Kaimur (Bhabua)':'Kaimur','Pashchim Champaran':'West Champaran','Purbi Champaran':'East Champaran','Gariyaband':'Gariaband','Korea':'Koriya','Gaurella Pendra Marwahi':'Gaurela-Pendra-Marwahi','Khairgarh Chhuikhadan Gandai':'Khairagarh-Chhuikhadan-Gandai','Manendragarh Chirimiri Bharatpur':'Manendragarh-Chirmiri-Bharatpur','Mohla Manpur Ambagarh Chouki':'Mohla-Manpur-Ambagarh Chowki','Sarangarh Bilaigarh':'Sarangarh-Bilaigarh','Dadra And Nagar Haveli':'Dadra and Nagar Haveli','Ahmadabad':'Ahmedabad','Arvalli':'Aravalli','Banas Kantha':'Banaskantha','Chhotaudepur':'Chhota Udaipur','Dohad':'Dahod','Kachchh':'Kutch','Mahesana':'Mehsana','Panch Mahals':'Panchmahal','Sabar Kantha':'Sabarkantha','Charki Dadri':'Charkhi Dadri','Lahul And Spiti':'Lahaul and Spiti','East Singhbum':'East Singhbhum','Sahebganj':'Sahibganj','Saraikela Kharsawan':'Seraikela Kharsawan','Davangere':'Davanagere','Vijayanagar':'Vijayanagara','Leh Ladakh':'Leh','Lakshadweep District':'Lakshadweep','East Nimar':'Khandwa','Ahmednagar':'Ahilyanagar (Ahmednagar)','Mumbai':'Mumbai City','Osmanabad':'Dharashiv (Osmanabad)','Saiha':'Siaha','Anugul':'Angul','Baleshwar':'Balasore','Balangir':'Bolangir','Jagatsinghapur':'Jagatsinghpur','Jajapur':'Jajpur','Kendujhar':'Keonjhar','Pondicherry':'Puducherry','S.A.S Nagar':'Mohali (SAS Nagar)','Didwana Kuchaman':'Didwana-Kuchaman','Ganganagar':'Sri Ganganagar','Salumbar':'Salumber','Tuticorin':'Thoothukudi','Kanniyakumari':'Kanyakumari','Jagitial':'Jagtial','Jangoan':'Jangaon','Jayashankar Bhupalapally':'Jayashankar Bhupalpally','Kumuram Bheem Asifabad':'Kumuram Bheem Asifabad','Gautam Buddha Nagar':'Gautam Buddh Nagar','Kheri':'Lakhimpur Kheri','Kushi Nagar':'Kushinagar','Sant Kabeer Nagar':'Sant Kabir Nagar','Rudra Prayag':'Rudraprayag','Udam Singh Nagar':'Udham Singh Nagar','Uttar Kashi':'Uttarkashi','24 Paraganas North':'North 24 Parganas','24 Paraganas South':'South 24 Parganas','Coochbehar':'Cooch Behar','Dinajpur Dakshin':'Dakshin Dinajpur','Dinajpur Uttar':'Uttar Dinajpur','Maldah':'Malda','Medinipur East':'Purba Medinipur','Medinipur West':'Paschim Medinipur','Bagalkote':'Bagalkot'}
DEL={'Central','East','North','North East','North West','South','South East','South West','West'}
slug=lambda s:re.sub('[^a-z0-9]+','-',re.sub(r'\(.*?\)','',s).lower().replace('&','and')).strip('-')
def disp(st,d): return d+' Delhi' if st=='DELHI' and d in DEL else 'Chhatrapati Sambhajinagar (Aurangabad)' if st=='MAHARASHTRA' and d=='Aurangabad' else DN.get(d,d)
X0,Y1=2818454,5444474; Q=100
def path(g,minpts=3):
    o=[]
    ps=sorted(getattr(g,'geoms',[g]),key=lambda p:-p.area)
    for p in ps:
        if p.geom_type!='Polygon': continue
        for r in [p.exterior,*p.interiors]:
            c=[];[c.append(q) for q in ((round((x-X0)/Q),round((Y1-y)/Q)) for x,y,*_ in r.coords) if not c or c[-1]!=q]
            if len(c)>1 and c[0]==c[-1]: c.pop()
            if len(c)<3:
                if p is ps[0] or st0 in('LAKSHADWEEP','ANDAMAN & NICOBAR','PUDUCHERRY'): x,y=c[0];o.append(f'M{x-5} {y-5}h10v10h-10z')
                continue
            s=f'M{c[0][0]} {c[0][1]}l';a=c[0];q=[]
            for b in c[1:]: q.append(f'{b[0]-a[0]} {b[1]-a[1]}');a=b
            o.append((s+' '.join(q)+'z').replace(' -','-'))
    return ''.join(o)
def at(g):
    p=max(getattr(g,'geoms',[g]),key=lambda p:p.area)
    try:q=polylabel(p,2000 if p.area>4e8 else 200)
    except Exception:q=p.representative_point()
    return [round((q.x-X0)/Q),round((Y1-q.y)/Q)]
box=lambda g:(lambda b:[round((b[0]-X0)/Q),round((Y1-b[3])/Q),round((b[2]-b[0])/Q),round((b[3]-b[1])/Q)])(g.bounds)
s=gpd.read_file('s1.geojson');d=gpd.read_file('d1.geojson');allLGD=gpd.read_parquet('LGD.parquet')
HD={}
for ln in open('hi_d.txt').read().strip().split('\n'):
    a,b=ln.split(':',1); HD.update({(a,x):y for x,y in zip(sorted(allLGD[allLGD.stname==a].dtname),b.split("|"),strict=True)})
RS={v:k for k,v in {k:{'JAMMU & KASHMIR':'Jammu & Kashmir','ANDAMAN & NICOBAR':'Andaman & Nicobar Islands','DADRA,NAGAR HAVELI,DAMAN & DIU':'Dadra & Nagar Haveli and Daman & Diu'}.get(k,k.title()) for k in SH}.items()}
PR={};GEN={}
for r in R:
    st=RS[r[1]];k=(st,M[r[1]+'|'+r[2]]);e=FIX.get(r[3],r[3]).replace(' ,',',');e=re.sub(r',\s*etc\.?|\s*\(Products etc\)|\(\s*Ex\. ','',e) if 'Ex.' not in e else 'Sugarcane products (jaggery, molasses)'
    x=[e[0].upper()+e[1:],HP[r[3]],r[5]]
    if r[2] in('Bichom','Keyi Panyor'): x.append(r[2])
    if x[:2] not in [q[:2] for q in PR.get(k,[])]: PR.setdefault(k,[]).append(x); GEN[id(x)]=bool(LAST.match(FIX0.get(r[3],r[3])))
for l in PR.values(): l.sort(key=lambda x:GEN[id(x)])
states=[];find=[];tot=0;miss=[]
for _,r in s.sort_values('stname').iterrows():
    st0=r.stname;n=SN.get(st0,st0.title());i=slug(n);D=[]
    for _,q in d[d.stname==st0].sort_values('dtname').iterrows():
        nm=disp(st0,q.dtname);h=HD.get((st0,q.dtname));
        if not h or h=='-': miss.append((st0,q.dtname))
        o=PR.get((st0,q.dtname),[]);D.append(dict(k=KEY.get(nm) or slug(nm),n=nm,h=h,p=path(q.geometry),c=at(q.geometry),b=box(q.geometry),o=o,**({'s':SHORT[nm]} if nm in SHORT else {}),**({'w':IN[(st0,q.dtname)]} if (st0,q.dtname) in IN else {})));tot+=len(o)
        find.append([i,D[-1]['k'],nm,h,[x[:2] for x in o]]+([D[-1]['w']] if 'w' in D[-1] else []))
    assert len({x['k'] for x in D})==len(D),(st0)
    D.sort(key=lambda x:x['n']); json.dump(dict(id=i,n=n,h=SH[st0],b=box(r.geometry),d=D),open(f'{OUT}/d/{i}.json','w'),ensure_ascii=False,separators=(',',':'))
    G={'Handicraft':1,'Handloom':2,'Textile':2,'Agriculture':3,'Food Processing':4,'Dairy':4,'Marine':4};g=[0]*6
    for x in D:
        for k in {G.get(o[2],5) for o in x['o']}: g[k]+=1
    states.append(dict(g=g,id=i,n=n,h=SH[st0],p=path(r.geometry),c=at(r.geometry),b=box(r.geometry),k=len(D),o=sum(len(x['o']) for x in D)))
xs=[x['b'] for x in states];vb=[0,0,max(b[0]+b[2] for b in xs),max(b[1]+b[3] for b in xs)]
json.dump(dict(vb=vb,s=states),open(OUT+'/india.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(find,open(OUT+'/find.json','w'),ensure_ascii=False,separators=(',',':'))
print(vb,len(states),sum(x['k'] for x in states),tot,'miss',miss);print({f:os.path.getsize(OUT+'/'+f) for f in('india.json','find.json')},sum(os.path.getsize(OUT+'/d/'+f) for f in os.listdir(OUT+'/d')),max((os.path.getsize(OUT+'/d/'+f),f) for f in os.listdir(OUT+'/d')))
