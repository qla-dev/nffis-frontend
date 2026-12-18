import{c as y,D as L}from"./App-D4ernIHR.js";import{r as g,j as s}from"./react-vendor-CE7NH2YE.js";import{f as _}from"./fwiRasterBoundary-Dny9l13A.js";/**
 * @license lucide-react v0.463.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=y("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.463.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=y("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]),E=_,I={west:15.5,east:19.85,south:42.35,north:45.5};function F({label:m,map:t=null}){const[o,w]=g.useState();return g.useLayoutEffect(()=>{if(!t)return;const e=t.getContainer(),v=e.inert;t.stop(),e.inert=!0;const{west:i,east:r,south:a,north:c}=I,l=(u,x)=>{const d=(C,P,f)=>Math.min(P-f,Math.max(f,C));w({x:d((u.x+x.x)/2,e.clientWidth,Math.min(90,e.clientWidth/2)),y:d((u.y+x.y)/2,e.clientHeight,Math.min(24,e.clientHeight/2))})},n=()=>{"latLngToContainerPoint"in t?l(t.latLngToContainerPoint([a,i]),t.latLngToContainerPoint([c,r])):l(t.project([i,a]),t.project([r,c]))},h=new ResizeObserver(n);return h.observe(e),"latLngToContainerPoint"in t,t.on("move",n),n(),()=>{h.disconnect(),"latLngToContainerPoint"in t,t.off("move",n),e.inert=v}},[t]),s.jsx("div",{className:"absolute inset-0 z-[1950] touch-none bg-slate-950/40","data-testid":"fwi-map-scrim",children:s.jsxs("div",{role:"status",style:o?{left:o.x,top:o.y}:void 0,className:"absolute left-1/2 top-1/2 flex max-w-[90%] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-lg bg-slate-950/95 px-4 py-2 text-sm text-white shadow-lg",children:[s.jsx(L,{"aria-hidden":"true",size:16,className:"shrink-0 motion-safe:animate-spin"}),m]})})}export{I as B,F,j as P,E as a,p as b};
