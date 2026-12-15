import {chromium} from 'playwright-core';import fs from 'fs';import {execSync} from 'child_process';import {covers} from './build.mjs';
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const d='file://'+process.cwd()+'/';
let p=await b.newPage({viewport:{width:1600,height:900}});
await p.goto(d+'book.html#print');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.pdf({path:'out/Holidaisy-brand-book.pdf',width:'1600px',height:'900px',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
p=await b.newPage({viewport:{width:1600,height:1200}});await p.goto(d+'covers.html');await p.evaluate(()=>document.fonts.ready);
const N={og:'link-preview-1200x630',xh:'header-1500x500',sq:'post-1080x1080',sqa:'post-arabic-1080x1080'};
for(const c of covers)await p.locator('.'+c.id).first().screenshot({path:`out/covers/${N[c.id]}.png`});
for(const [f,n,s] of [['icon-full-bleed','icon-1024',1024],['icon','icon-512',512],['icon-small','favicon-32',32]]){await p.setViewportSize({width:s,height:s});await p.setContent(`<style>body{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>`+fs.readFileSync(`out/icon/${f}.svg`,'utf8'));await p.screenshot({path:`out/icon/${n}.png`,omitBackground:true})}
if(process.argv[2]){p=await b.newPage({viewport:{width:1600,height:900}});await p.goto(d+'film.html');await p.evaluate(()=>document.fonts.ready);fs.rmSync('fr',{recursive:true,force:true});fs.mkdirSync('fr');
 for(let i=0;i<9*30;i++){await p.evaluate(t=>{document.querySelectorAll('.sc').forEach(s=>{const a=+s.dataset.a,n=s.nextElementSibling?+s.nextElementSibling.dataset.a:1e9;s.style.visibility=t>=a&&t<n?'visible':'hidden';s.getAnimations({subtree:true}).forEach(x=>{x.pause();x.currentTime=Math.max(0,t-a)})})},i*1000/30);await p.screenshot({path:`fr/${String(i).padStart(4,'0')}.png`})}
 execSync('ffmpeg -loglevel error -y -framerate 30 -i fr/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart out/motion/holidaisy-logo-animation.mp4')}
await b.close();
