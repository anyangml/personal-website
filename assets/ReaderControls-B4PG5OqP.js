import{c as d,r as i,j as t,b as s,a as x,C as p,d as y}from"./index-BUa192Te.js";/**
 * @license lucide-react v0.562.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]],m=d("arrow-left",f);/**
 * @license lucide-react v0.562.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],j=d("arrow-right",C);/**
 * @license lucide-react v0.562.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]],w=d("link-2",k),u=i.createContext(!1);function N({code:e}){const n=i.useContext(u),[a,r]=i.useState("idle");i.useEffect(()=>{if(a==="idle"||a==="manual"&&!e)return;const c=setTimeout(()=>r("idle"),2600);return()=>clearTimeout(c)},[a,e]);async function o(){try{await navigator.clipboard.writeText(e??window.location.href),r("copied")}catch{r("manual")}}if(a==="manual"&&!e)return t.jsx("input",{className:"reader-url","aria-label":n?"复制文章地址":"Copy article address",readOnly:!0,autoFocus:!0,value:window.location.href,onFocus:c=>c.target.select(),onBlur:()=>r("idle")});const h=a==="copied"?p:e?y:w;let l=e?n?"复制代码":"Copy code":n?"复制链接":"Copy link";return a==="copied"&&(l=n?"已复制":"Copied"),a==="manual"&&(l=n?"请手动复制":"Copy manually"),t.jsxs("button",{className:"reader-action",onClick:o,"aria-live":"polite",children:[t.jsx(h,{size:17,"aria-hidden":!0},a),l]})}function g(){const e=i.useContext(u);return t.jsxs("div",{className:"reader-toolbar",children:[t.jsxs("a",{className:"reader-action",href:"#writing",children:[t.jsx(m,{size:18,"aria-hidden":!0}),e?"全部文章":"All writing"]}),t.jsx(N,{})]})}function z({post:e}){const n=i.useContext(u),a=s.findIndex(o=>o.id===e.id),r=s[(a+s.length-1)%s.length];return r.id===e.id?null:t.jsxs("a",{className:"reader-next",href:x(r),children:[t.jsxs("span",{children:[n?"下一篇":"Next article"," ",t.jsx(j,{"aria-hidden":!0,size:20})]}),t.jsx("span",{lang:n?"zh-CN":"en",children:n?r.titleZh:r.title})]})}export{j as A,N as C,z as N,u as R,g as a,m as b};
