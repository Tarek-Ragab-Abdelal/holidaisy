import fs from 'fs';
const P=JSON.parse(fs.readFileSync('final.json'));
export const C={navy:'#112145',sun:'#FCC00E',coral:'#FD606C',mint:'#8EDAC8',peach:'#FCCD9B',lime:'#E1DD86',cream:'#FEF5ED'};
const r=n=>+n.toFixed(1);
// wraps content so that it can scale/move about (cx,cy)
const at=(cx,cy,cls,d,x,a)=>a?`<g transform="translate(${r(cx)} ${r(cy)})"><g class="${cls}" style="animation-delay:${d}ms"><g transform="translate(${r(-cx)} ${r(-cy)})">${x}</g></g></g>`:x;
// tapered capsule
const cap=(x1,y1,r1,x2,y2,r2)=>{const L=Math.hypot(x2-x1,y2-y1),t=Math.atan2(y2-y1,x2-x1),b=Math.acos((r1-r2)/L);const p=(x,y,q,s)=>`${r(x+q*Math.cos(t+s*b))} ${r(y+q*Math.sin(t+s*b))}`;
 return `M${p(x1,y1,r1,1)}A${r1} ${r1} 0 1 1 ${p(x1,y1,r1,-1)}L${p(x2,y2,r2,-1)}A${r2} ${r2} 0 0 1 ${p(x2,y2,r2,1)}Z`};
export const defs=`<linearGradient id="hp" gradientUnits="userSpaceOnUse" x1="400" y1="280" x2="330" y2="770"><stop offset="0" stop-color="#FDD738"/><stop offset=".55" stop-color="#FCC41C"/><stop offset="1" stop-color="#FCA91F"/></linearGradient><linearGradient id="ho" gradientUnits="userSpaceOnUse" x1="200" y1="760" x2="300" y2="920"><stop offset="0" stop-color="#FC971F"/><stop offset="1" stop-color="#FC8319"/></linearGradient><linearGradient id="hh" gradientUnits="userSpaceOnUse" x1="100" y1="1080" x2="900" y2="660"><stop offset="0" stop-color="#FE5568"/><stop offset=".55" stop-color="#FE7A5C"/><stop offset="1" stop-color="#FE7471"/></linearGradient><linearGradient id="hk" gradientUnits="userSpaceOnUse" x1="900" y1="715" x2="620" y2="1090"><stop offset="0" stop-color="#FF5878"/><stop offset="1" stop-color="#F43C61"/></linearGradient><radialGradient id="hb" gradientUnits="userSpaceOnUse" cx="640" cy="440" r="720"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFFCF7"/><stop offset="1" stop-color="#FDEBD8"/></radialGradient><clipPath id="hc"><rect x="5" y="10" width="1066" height="1078" rx="318"/></clipPath>`;
const rays=[[650,209,33,677,278,24],[803,186,35,770,276,25],[914,291,33,845,336,24]];
const hillTop='C60 936 110 943 165 943C330 943 450 850 600 757C740 675 850 657 950 657C1000 657 1040 660 1080 667';
// petals: hub polygons join each petal to the core
const petals=[['o','M258 764L365 735L440 870L258 960Z',258,900,137],['p','M264.4 764.0L247 618L332.6 498.5L371 526L521 730L365 752Z',247,618,147],['p','M353.6 476.8L371 526L355 575L521 740L670 530L637 485L641.9 445.1L494 427Z',494,427,149],['p','M655.8 462.6L637 485L600 560L521 740L842 659L760 550Z',760,550,136]];
export function icon({a=false,bg='hb',shape='sq',tiles=false,flat=false,noRays=false}={}){
 const f=flat?{hp:C.sun,ho:'#FC951D',hh:C.coral,hk:C.coral}:{hp:'url(#hp)',ho:'url(#ho)',hh:'url(#hh)',hk:'url(#hk)'};
 const fl=petals.map((p,i)=>at(521,730,'h-petal',420+[0,60,130,200][i],`<path d="${p[1]}" fill="${p[0]=='o'?f.ho:f.hp}"/><circle cx="${p[2]}" cy="${p[3]}" r="${p[4]}" fill="${p[0]=='o'?f.ho:f.hp}"/>`,a)).join('')+at(521,730,'h-petal',380,`<circle cx="521" cy="730" r="158" fill="#fff"/>`,a);
 const rs=noRays?'':rays.map((q,i)=>at(q[3],q[4],'h-ray',1080+i*80,`<path d="${cap(...q)}" fill="${f.hp==C.sun?C.sun:'#FCC42A'}"/>`,a)).join('');
 const hill=`<path d="M0 895${hillTop.replace(/ ?(\d+) (\d+)/g,(m,x,y)=>` ${x} ${y-27}`).replace(/C /g,'C')}V1100H0Z" fill="#fff"/><path d="M0 922${hillTop}V1100H0Z" fill="${f.hh}"/>${flat?'':`<path d="M400 1090C560 960 640 830 780 765C880 722 980 708 1080 713V1100H400Z" fill="${f.hk}"/>`}`;
 const T=tiles?[[470,C.lime],[655,C.peach],[840,C.mint]].map(([x,c],i)=>at(x+60,900,'h-tile',1400+i*110,`<path d="M${x+58} ${878-i*22}q6 -20 26 -22l92 -10q20 -2 14 18l-32 106q-6 18 -26 20l-92 10q-20 2 -14 -18z" fill="${c}"/>`,a)).join(''):'';
 const inner=`${bg?`<rect x="0" y="0" width="1080" height="1100" fill="${bg=='hb'?'url(#hb)':bg}"/>`:''}${a?`<g class="h-flower">${fl}</g>`:fl}${rs}${a?`<g class="h-hill">${hill}</g>`:hill}${T}`;
 return `<g transform="scale(.9606 .9499) translate(-5 -10)">${shape=='sq'?`<g clip-path="url(#hc)">${inner}</g>`:inner}</g>`;
}
export function iconSmall(){ // 32px and below: no rays, one hill, bigger flower
 return `<g transform="scale(.9606 .9499) translate(-5 -10)"><g clip-path="url(#hc)"><rect width="1080" height="1100" fill="#FFF8EF"/><g transform="translate(545 725) scale(1.13) translate(-521 -730)">${petals.map(p=>`<path d="${p[1]}" fill="${p[0]=='o'?'#FC951D':C.sun}"/><circle cx="${p[2]}" cy="${p[3]}" r="${p[4]}" fill="${p[0]=='o'?'#FC951D':C.sun}"/>`).join('')}<circle cx="521" cy="730" r="158" fill="#fff"/></g><path d="M0 900C60 914 110 921 165 921C330 921 450 828 600 735C740 653 850 625 1080 635" stroke="#fff" stroke-width="60" fill="none"/><path d="M0 922${hillTop}V1100H0Z" fill="#FB5366"/></g></g>`;
}
let mid=0;
export function iconMono(col){const m='hm'+(mid++);
 return `<g transform="scale(.9606 .9499) translate(-5 -10)"><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1100"><rect width="1080" height="1100" fill="#fff"/><circle cx="521" cy="730" r="158" fill="#000"/><path d="M0 890${hillTop.replace(/ ?(\d+) (\d+)/g,(_,x,y)=>` ${x} ${y-32}`).replace(/C /g,'C')}V1100H0Z" fill="#000"/><path d="M0 922${hillTop}V1100H0Z" fill="#fff"/></mask><g clip-path="url(#hc)"><g mask="url(#${m})" fill="${col}">${petals.map(p=>`<path d="${p[1]}"/><circle cx="${p[2]}" cy="${p[3]}" r="${p[4]}"/>`).join('')}${rays.map(q=>`<path d="${cap(...q)}"/>`).join('')}<path d="M0 922${hillTop}V1100H0Z"/></g></g></g>`;}
const pa=(s,c)=>`<path fill="${c}" d="${s.d}"/>`;
const tail=(a,col,t0)=>{const k=c=>col||c;const q=P.coral[0].box;
 return at(q[0],q[3],'w-sw',t0,pa(P.coral[0],k(C.coral)),a)+[['lime',0],['peach',1],['mint',2]].map(([n,i])=>{const b=P[n][0].box;return at(b[0],(b[1]+b[3])/2,'h-tile',t0+330+i*110,pa(P[n][0],k(C[n])),a)}).join('')};
const burst=(a,col,t0)=>P.sun.map((s,i)=>at([1080,1130,1180][i],[150,143,174][i],'h-ray',t0+i*80,pa(s,col||C.sun),a)).join('');
export const WB='0 12 1450 532';
export function word({a=false,ink=C.navy,mono}={}){
 const L=P.navy.map((s,i)=>{const b=s.box,dot=b[3]-b[1]<80;return at((b[0]+b[2])/2,b[3],dot?'w-dot':'w-let',dot?260+i*55:i*55,pa(s,mono||ink),a)}).join('');
 return L+tail(a,mono,780)+burst(a,mono,1350);
}
// Arabic: real outlines, upright, the extension runs right to left
export const AB='0 0 1330 640';
export function arabic({a=false,ink=C.navy,mono}={}){
 const s=.318,W=P.ar.w*s,ox=30,oy=338;const n=P.ar.g.length;
 const L=P.ar.g.map((g,i)=>at(ox+(g.x+g.w/2)*s,oy,'w-let',(n-1-i)*80,`<path transform="translate(${ox} ${oy}) scale(${s})" d="${g.d}" fill="${mono||ink}"/>`,a)).join('');
 return L+`<g transform="translate(1440 72) scale(-1 1)">${tail(a,mono,780)}</g><g transform="translate(1418 -24) scale(-1 1)">${burst(a,mono,1350)}</g>`;
}
export const css=`.h-hill{animation:hHill .55s cubic-bezier(.2,.9,.3,1.15) both}.h-flower{animation:hFl .85s cubic-bezier(.2,1.1,.35,1) .32s both}.h-petal{animation:hPop .6s cubic-bezier(.3,1.6,.5,1) both}.h-ray{animation:hPop .45s cubic-bezier(.3,1.9,.5,1) both}.h-tile{animation:hTile .5s cubic-bezier(.3,1.5,.5,1) both}.w-let{animation:wLet .55s cubic-bezier(.3,1.6,.5,1) both}.w-dot{animation:wDot .6s cubic-bezier(.3,1.5,.5,1) both}.w-sw{animation:wSw .55s cubic-bezier(.3,1.3,.5,1) both}@keyframes hHill{from{transform:translateY(460px)}}@keyframes hFl{from{transform:translateY(330px)}}@keyframes hPop{from{transform:scale(0)}}@keyframes hTile{from{transform:translateX(-90px) scale(.3);opacity:0}}@keyframes wLet{from{transform:translateY(70px) scale(1.1,0)}}@keyframes wDot{from{transform:translateY(-120px) scale(0)}}@keyframes wSw{from{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.h-hill,.h-flower,.h-petal,.h-ray,.h-tile,.w-let,.w-dot,.w-sw{animation:none}}`;
export const svg=(vb,x,{w,h,anim,extra='',title='Holidaisy'}={})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w?` width="${w}"`:''}${h?` height="${h}"`:''} role="img" aria-label="${title}"${extra}>${/url\(#h[a-z]\)/.test(x)&&!extra.includes('data-in')?`<defs>${defs}</defs>`:''}${anim?`<style>${css}</style>`:''}${x}</svg>`;
