// Local stand-in for the canvas runtime (viewing only, never published).
import React from 'react';import {createRoot} from 'react-dom/client';
window.__bad=new Set();
window.DCLogic=class extends React.Component{render(){return window.__tpl(this.renderVals())}};
const css=s=>{const o={};for(const p of s.split(/;(?![^(]*\))/)){const i=p.indexOf(':');if(i<0)continue;const k=p.slice(0,i).trim(),v=p.slice(i+1).trim();if(k)o[k.startsWith('--')?k:k.replace(/^-webkit-/,'Webkit-').replace(/-([a-zA-Z])/g,(_,c)=>c.toUpperCase())]=v}return o};
const get=(p,s)=>{p=p.trim();if(p==='true')return true;if(p==='false')return false;const v=p.split('.').reduce((o,k)=>o?.[k],s);if(v===undefined)__bad.add(p);return v};
const one=/^\{\{([^}]+)\}\}$/,all=/\{\{([^}]+)\}\}/g;const val=(t,s)=>{const m=t.trim().match(one);return m?get(m[1],s):t.replace(all,(_,p)=>get(p,s)??'')};
const go=(n,s,key)=>{if(n.nodeType==3)return n.data.trim()||/^ +$/.test(n.data)?n.data.replace(all,(_,p)=>get(p,s)??''):null;if(n.nodeType!=1)return null;
 const t=n.localName,kids=x=>[...n.childNodes].map((k,i)=>go(k,x,i));
 if(t=='sc-for')return React.createElement(React.Fragment,{key},val(n.getAttribute('list'),s).map((it,i)=>React.createElement(React.Fragment,{key:i},...kids({...s,[n.getAttribute('as')]:it,$index:i}))));
 if(t=='sc-if')return val(n.getAttribute('value'),s)?React.createElement(React.Fragment,{key},...kids(s)):null;
 const p={key};for(const a of n.attributes){let k=a.name,v=val(a.value,s);const low=k.toLowerCase();
  if(k=='class')k='className';else if(k=='style'){v=typeof v=='string'?css(v):v}else if(low.startsWith('on'))k={onclick:'onClick',onchange:'onChange',oninput:'onInput',onscroll:'onScroll',ontouchstart:'onTouchStart',onpointerdown:'onPointerDown',onkeydown:'onKeyDown'}[low]??k;
  else if(k=='viewbox')k='viewBox';else if(/-/.test(k)&&!/^(aria|data)-/.test(k))k=k.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());else if(k=='tabindex')k='tabIndex';p[k]=v}
 const c=kids(s).filter(x=>x!==null);return React.createElement(t,p,...(c.length?c:[]))};
addEventListener('DOMContentLoaded',()=>{const x=document.querySelector('x-dc'),h=x.querySelector('helmet');document.head.append(...h.childNodes);h.remove();
 const tpl=document.createElement('template');tpl.innerHTML=x.innerHTML;x.innerHTML='';window.__tpl=s=>React.createElement(React.Fragment,null,...[...tpl.content.childNodes].map((n,i)=>go(n,s,i)));
 const C=new Function('DCLogic',document.querySelector('[data-dc-script]').textContent+';return Component')(DCLogic);createRoot(x).render(React.createElement(C,{ref:c=>window.__c=c}))});
