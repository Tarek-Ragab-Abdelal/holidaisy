import fs from 'node:fs';
const R='/Users/tragab/work/perosnal/holidaisy/',B=R+'public/data/';
const {names:base}=await import(R+'src/locales/ar-names.ts');const names={...base,'Nyepi':'يوم الصمت (نييبي)','Pancasila Day':'يوم البانتشاسيلا'};const AR=new Intl.DisplayNames('ar',{type:'region'});
const pick=[['EG',0,21],['SA',0,21],['AE',0,30],['QA',0,21],['GB','ENG',25],['DE','NW',30],['FR','',25],['CH','ZH',25],['US','',10],['TR',0,14],['ID',0,12]];
const S='/private/tmp/claude-501/s/301360887485/scratchpad/school/';
const out={},miss=new Set(),IN=d=>d>='2026-12-01'&&d<'2029-01-20';
for(const [c,def,b] of pick){const j=JSON.parse(fs.readFileSync(B+c+'.json'));
 const en=n=>{n=n.replace(' (substitute day)',' (observed)').replace('Laylat al-Miʿraj',"Isra and Mi'raj").replace('Birthday of Muhammad (Mawlid)',"Prophet's Birthday").replace('Commemoration of Atatürk, Youth and Sports Day','Youth and Sports Day').replace("National Sovereignty and Children's Day","Children's Day").replaceAll("'",'’');return c=='US'?n.replace('Labour','Labor'):n};
 const ar=n=>n.split(' / ').map(x=>{const s=x.replace(' (substitute day)','');if(!names[s])miss.add(c+' '+s);return (names[s]??s)+(s!=x?' (بديل)':'')}).join(' و');
 const f=s=>s.slice(2).replace(/-/g,''),row=h=>[f(h.d),en(h.n),h.l??1,h.m??0,h.s?f(h.s):0,ar(h.n)],key=h=>`${h.d}|${h.n}|${h.l??1}`;
 const base=j.holidays.filter(h=>IN(h.d)),idx=new Map(base.map((h,i)=>[key(h),i]));
 const regions=(j.regions??[]).filter(r=>!(c=='FR'&&!['57','67','68'].includes(r.id))).map(r=>({id:r.id,name:r.name.replace(/^(Canton of |Département )/,'').replace(/ \(.*\)$/,''),add:(r.add??[]).filter(h=>IN(h.d)).map(row),drop:(r.drop??[]).map(k=>idx.get(k)).filter(x=>x!=null)}));
 let school=null;
 if(fs.existsSync(S+c+'.json')){school={};for(const h of JSON.parse(fs.readFileSync(S+c+'.json')))for(const s of h.subdivisions??[]){const id=c=='FR'?s.shortName.replace(/^Z/,''):s.shortName;if(c=='FR'&&!/^Z[ABC]$/.test(s.shortName))continue;(school[id]??=[]).push([f(h.startDate),f(h.endDate)])}}
 const l=new Intl.Locale('und-'+c),ws=((l.getWeekInfo?.()??l.weekInfo).firstDay)%7;
 out[c]={name:c=='GB'?'United Kingdom':j.name,ar:AR.of(c),w:j.weekend,ws,b,def,h:base.map(row),regions,school,moving:base.some(h=>h.m||h.s)}}
console.log('no Arabic name:',[...miss]);
const strip=f=>fs.readFileSync(R+'brand/motion/'+f,'utf8').replace(/<style>.*?<\/style>/s,'').replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const body=fs.readFileSync('body.txt','utf8').replace('LOGO_EN',strip('holidaisy-animated.svg')).replace('LOGO_AR',strip('holidaisy-arabic-animated.svg'));
const pair=(n,k)=>['A','B'].map(x=>`@keyframes ${n}${x}{${k}}`).join('');
const PAIRS=pair('hPop','from{transform:scale(.4);opacity:0}')+pair('hBump','from{transform:scale(1.35)}')+pair('hSlideR','from{transform:translateX(44px);opacity:0}')+pair('hSlideL','from{transform:translateX(-44px);opacity:0}')+pair('hBit','0%{transform:translateY(-20px) scale(.4);opacity:1}70%{opacity:1}100%{transform:translateY(-118px) rotate(200deg) scale(.9);opacity:0}');
const js='const FLAGS = '+fs.readFileSync('flags.json','utf8')+';\nconst DATA = '+JSON.stringify(out)+';\n'+fs.readFileSync('logic.js','utf8');
const PH=+process.argv[2]||1240;
const A=[['Main','Holidaisy planner',1440,900,'en'],['MainArabic','هوليديزي',1440,900,'ar'],['Phone','Holidaisy on a phone',390,PH,'en'],['PhoneArabic','هوليديزي على الهاتف',390,PH,'ar']];
for(const [n,t,w,h,lang] of A){const doc=fs.readFileSync('head.txt','utf8').replace('LANG',lang).replace('TITLE',t).replace('PAIRS',PAIRS)+body+`<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>\nconst START = { lang: '${lang}', w: ${w}, h: 900 };\n${js}</script>\n</body>\n</html>\n`;
 fs.writeFileSync(`project/${n}.dc.html`,doc);fs.writeFileSync(`local/${n}.html`,doc)}
const X=[0,0,1540,2010],Y=[0,1020,0,0];
fs.writeFileSync('boards.json',JSON.stringify(Object.fromEntries(A.map(([n,t,w,h],i)=>[n+'.dc.html',{x:X[i],y:Y[i],w,h,title:['Planner','Planner, Arabic','Phone','Phone, Arabic'][i],...(w>800?{expand:'fill'}:{}),is_interactive:true}])),null,1));
