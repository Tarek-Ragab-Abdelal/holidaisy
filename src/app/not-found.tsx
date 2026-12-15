import type { Metadata } from 'next';
import { BASE } from '../lib/site.ts';

export const metadata: Metadata = { title: 'Page not found | Holidaisy' };

// The first addresses had the language, and sometimes the year, in them: /en/germany/2028/. Links to those still open the same plan.
const FORWARD = `(function(){
var m=location.pathname.slice(${BASE.length}).match(/^\\/(?:en|ar)(?:\\/([a-z0-9-]+))?(?:\\/(\\d{4}))?\\/?$/);if(!m)return;
var h=location.hash.slice(1);
if(m[2]){var o={};try{o=JSON.parse(atob(h.replace(/-/g,'+').replace(/_/g,'/')))}catch(e){}
if(!o.year){o.year=+m[2];h=btoa(JSON.stringify(o)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')}}
document.documentElement.style.visibility='hidden';
location.replace('${BASE}/'+(m[1]?m[1]+'/':'')+(h?'#'+h:''))})()`;

export default function NotFound() {
  return (
    <main className="lost">
      <script dangerouslySetInnerHTML={{ __html: FORWARD }} />
      <img src={`${BASE}/loading/icon.svg`} alt="" />
      <h1>This page doesn’t exist</h1>
      <p lang="ar" dir="rtl">هذه الصفحة غير موجودة</p>
      <a href={`${BASE}/`}>Open Holidaisy</a>
    </main>
  );
}
