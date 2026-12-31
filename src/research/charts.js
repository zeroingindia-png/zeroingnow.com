// Charts for The Other Details research pages. Each block draws into a #f-* element if present.
const F=id=>document.getElementById(id)||{set innerHTML(v){}};
const P='#24211d',RED='#a92c22',TEAL='#2f7f78',GOLD='#c08a2b',OFF='rgba(36,33,29,.14)',GRID='rgba(36,33,29,.14)';
// the words and numbers in the drawing are also its label, so a screen reader reads out the same facts
const svg=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Chart. ${[...b.replace(/<\/?tspan[^>]*>/g," ").matchAll(/<text[^>]*>([^<]*)/g)].map(m=>m[1].trim()).filter(Boolean).join(", ").replace(/"/g,"&quot;")}">${b}</svg>`;
const T=(x,y,t,c='',a='start')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const C=(x,y,r,f,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const L=(x1,y1,x2,y2,s,w=1,d='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:''} stroke-linecap="round"/>`;
const $=id=>document.getElementById(id);
{let b='',S=30,y0=330;for(let j=0;j<25;j++)b+=C(20+(j%5)*S,y0-Math.floor(j/5)*S,10,P);
 for(let j=0;j<100;j++)b+=C(230+(j%10)*S,y0-Math.floor(j/10)*S,10,RED);
 b+=`<rect x="215" y="${y0-4*S-15}" width="${5*S}" height="${5*S}" fill="none" stroke="${TEAL}" stroke-width="2" rx="4"/>`;
 b+=L(5,y0+22,535,y0+22,TEAL,1.5)+T(80,y0+46,'2020','lab','middle')+T(365,y0+46,'2025','lab','middle')+T(80,y0-4*S-30,'375 MW','val','middle')+T(365,y0-9*S-30,'~1,500 MW','val','middle');
 b+=`<rect x="${290-34}" y="${y0-2*S-12}" width="68" height="24" rx="6" fill="#f6f1e8" stroke="${TEAL}"/>`+T(290,y0-2*S+5,'= 2020','lab','middle');
 F('f-squares').innerHTML=svg(540,390,b)+'<div class="key">One dot = 15 MW</div>'}
{const X=y=>60+(y-2020)*38,Y=g=>300-g*10.5;let b='';[0,10,20].forEach(g=>{b+=L(50,Y(g),520,Y(g),GRID,g?1:1.5)+T(42,Y(g)+4,g+' GW','','end')});
 [2020,2025,2030,2032].forEach(y=>b+=T(X(y),324,y===2032?'FY32':y,'lab','middle'));
 b+=L(X(2020),Y(.375),X(2025),Y(1.5),P,3)+C(X(2020),Y(.375),5,P)+C(X(2025),Y(1.5),7,P)+T(X(2025)+12,Y(1.5)+20,'1.5 GW today');
 b+=L(X(2025),Y(1.5),X(2030),Y(4.5),GOLD,2,'4 6')+L(X(2025),Y(1.5),X(2030),Y(6.5),GOLD,2,'4 6')+`<rect x="${X(2030)-6}" y="${Y(6.5)}" width="12" height="${Y(4.5)-Y(6.5)}" fill="${GOLD}" opacity=".5" rx="4"/>`+T(X(2030)+14,Y(6.5)+14,'4.5–6.5 GW','lab')+T(X(2030)+14,Y(6.5)+32,'CEEW');
 b+=L(X(2025),Y(1.5),X(2032),Y(26.3),RED,2,'4 6')+C(X(2032),Y(26.3),8,RED)+T(X(2032)-14,Y(26.3)-14,'+26.3 GW · power ministry, 2026','lab','end');
 F('f-fan').innerHTML=svg(540,340,b)}
{let b='';for(let j=0;j<150;j++)b+=C(14+(j%15)*36,14+Math.floor(j/15)*36,11,j<148?P:OFF);
 F('f-people').innerHTML=svg(540,366,b)+'<div class="key">20 lakh L ÷ 135 L ≈ 15,000 people · one dot = 100 people</div>'}
{let b='';const w=(x0,on,col)=>{for(let j=0;j<100;j++)b+=C(x0+(j%10)*24,14+Math.floor(j/10)*24,8,j<on?col:OFF)};w(10,18,P);w(290,4,TEAL);
 b+=T(10,292,'18%','val')+T(10,314,'of the world’s people')+T(290,292,'4%','val')+T(290,314,'of its fresh water');
 F('f-waffles').innerHTML=svg(540,322,b)+'<div class="key">Each grid: 100 dots = the world total</div>'}
{let b='';const row=(y,lab,v,col,txt)=>{b+=T(0,y-12,lab,'lab')+`<rect x="0" y="${y}" width="360" height="22" fill="${OFF}" rx="4"/>`+`<rect x="0" y="${y}" width="${3.6*v}" height="22" fill="${col}" rx="4"/>`+T(3.6*Math.max(v,100)+10,y+18,txt,'val')};
 row(40,'Tonnes bought · 2024 = 100',89,P,'89');row(130,'Rupees spent · 2024 = 100',130,GOLD,'130');b+=L(360,20,360,170,TEAL,1.5,'3 5')+T(360,192,'2024 level','','middle');
 F('f-paradox').innerHTML=svg(560,200,b)+'<div class="key">710.9 t vs 802.8 t · ₹7.51 vs ₹5.76 lakh crore</div>'}
{let b='',S=22;for(let j=0;j<223;j++){const s=j<25,f=j>=25&&j<35;b+=C(10+(j%22)*S,10+Math.floor(j/22)*S,7,s||f?GOLD:OFF,f?.45:1)}
 b+=T(0,252,'All gold ever mined ≈ 222,600 t','lab')+T(0,272,'Indian homes: 25,000 t (solid) to 34,600 t (faded) · RBI 880 t, under one dot');
 F('f-stock').innerHTML=svg(500,284,b)+'<div class="key">One dot = 1,000 tonnes</div>'}
{let b='';const Y0=300,K=1.6,bars=[[90,'Bought',162,P],[300,'Sold back',19,RED]];
 b+=L(40,Y0,500,Y0,'rgba(36,33,29,.5)',1.5);
 bars.forEach(([x,l,v,c])=>{b+=`<rect x="${x}" y="${Y0-v*K}" width="150" height="${v*K}" rx="6" fill="${c}"/>`+T(x+75,Y0-v*K-14,v+' t','val','middle')+T(x+75,Y0+26,l,'lab','middle')});
 F('f-missed').innerHTML=svg(540,340,b)+'<div class="key">India, Q3 2026 · tonnes of gold</div>'}
// Study 03 · The 10-metre straw
{let b='';const K=2.5,X0=0;b+=L(X0,26,X0,190,TEAL,1);
 const bar=(y,lab,v,col,txt)=>{b+=T(X0,y-10,lab,'lab')+`<rect x="${X0}" y="${y}" width="400" height="26" fill="${OFF}" rx="4"/>`+`<rect x="${X0}" y="${y}" width="${K*v}" height="26" fill="${col}" rx="4"/>`+T(K*v+10,y+19,txt,'val')};
 bar(50,'India · 2025',60.6,TEAL,'60.6%');bar(140,'Punjab · 2025-26',152,RED,'152%');
 b+=L(K*100,30,K*100,186,P,1.5)+T(K*100,206,'100% = the safe limit','','middle');
 F('f-share').innerHTML=svg(540,216,b)+'<div class="key">Groundwater pumped in a year as a share of what can safely be taken · bars start at zero · CGWB 2025 · Punjab assessment 2025-26</div>'}
{let b='';const g=46,s=15,Y=m=>g+m*s,W=540;
 b+=`<rect x="70" y="${Y(8)}" width="${W-80}" height="${2*s}" fill="${RED}" opacity=".16"/>`+T(78,Y(9)+5,'Surface pump stops lifting · 8 to 10 m','lab');
 for(const m of [0,5,10,15,20]){b+=L(62,Y(m),70,Y(m),TEAL,1)+T(56,Y(m)+4,m+' m','lab','end')}
 b+=L(70,g,W-10,g,P,2)+T(78,g-12,'Ground','lab');
 b+=L(70,Y(8),300,Y(8),GOLD,2.5)+T(78,Y(8)-8,'1999 · water at 8 m','val');
 b+=L(70,Y(15),W-10,Y(15),RED,2.5)+T(78,Y(15)-8,'2014 · water at 15 m','val');
 b+=`<rect x="325" y="${g-18}" width="44" height="18" rx="3" fill="none" stroke="${TEAL}" stroke-width="2"/>`+L(347,g,347,Y(7.6),TEAL,3)+T(347,g-24,'Surface pump','lab','middle');
 b+=`<rect x="447" y="${g}" width="16" height="${Y(17)-g}" fill="none" stroke="${P}" stroke-width="1"/>`+`<rect x="450" y="${Y(15.6)}" width="10" height="${1.2*s}" rx="2" fill="${RED}"/>`+T(455,g-26,'Submersible','lab','middle')+T(455,g-9,'down the bore','lab','middle');
 F('f-depth').innerHTML=svg(W,Y(20)+14,b)+'<div class="key">Punjab average depth to water, metres below ground · Srivastava et al. 2015, citing CGWB</div>'}
{let b='';b+=`<rect x="0" y="52" width="46" height="46" rx="6" fill="${GOLD}"/>`+T(23,80,'1 kg','','middle')+T(23,122,'of paddy','lab','middle');
 b+=T(70,82,'=','val','middle');
 for(let j=0;j<18;j++)b+=C(110+(j%9)*42,50+Math.floor(j/9)*44,15,TEAL);
 b+=T(110,140,'≈ 1,800 litres of groundwater','val');
 F('f-litres').innerHTML=svg(540,152,b)+'<div class="key">One dot = 100 litres · our calculation: 1.2 crore litres per hectare ÷ 6,499 kg per hectare (Srivastava et al. 2015)</div>'}
