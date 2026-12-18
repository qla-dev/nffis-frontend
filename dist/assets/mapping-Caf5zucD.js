import{r as K,R as Ui,a as lr,g as cr}from"./react-vendor-CBglirs5.js";function Un(_,d){const u=K.useRef(d);K.useEffect(function(){d!==u.current&&_.attributionControl!=null&&(u.current!=null&&_.attributionControl.removeAttribution(u.current),d!=null&&_.attributionControl.addAttribution(d)),u.current=d},[_,d])}function fr(_,d,u){d.center!==u.center&&_.setLatLng(d.center),d.radius!=null&&d.radius!==u.radius&&_.setRadius(d.radius)}const dr=1;function pr(_){return Object.freeze({__version:dr,map:_})}function be(_,d){return Object.freeze({..._,...d})}const qi=K.createContext(null);function _i(){const _=K.use(qi);if(_==null)throw new Error("No context provided: useLeafletContext() can only be used in a descendant of <MapContainer>");return _}function qn(_){function d(u,m){const{instance:y,context:C}=_(u).current;K.useImperativeHandle(m,()=>y);const{children:b}=u;return b==null?null:Ui.createElement(qi,{value:C},b)}return K.forwardRef(d)}function _r(_){function d(u,m){const[y,C]=K.useState(!1),{instance:b}=_(u,C).current;K.useImperativeHandle(m,()=>b),K.useEffect(function(){y&&b.update()},[b,y,u.children]);const J=b._contentNode;return J?lr.createPortal(u.children,J):null}return K.forwardRef(d)}function mr(_){function d(u,m){const{instance:y}=_(u).current;return K.useImperativeHandle(m,()=>y),null}return K.forwardRef(d)}function Ki(_,d){const u=K.useRef(void 0);K.useEffect(function(){return d!=null&&_.instance.on(d),u.current=d,function(){u.current!=null&&_.instance.off(u.current),u.current=null}},[_,d])}function je(_,d){const u=_.pane??d.pane;return u?{..._,pane:u}:_}function gr(_,d){return function(m,y){const C=_i(),b=_(je(m,C),C);return Un(C.map,m.attribution),Ki(b.current,m.eventHandlers),d(b.current,C,m,y),b}}var He={exports:{}};/* @preserve
 * Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
 * (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
 */var vr=He.exports,Wn;function yr(){return Wn||(Wn=1,(function(_,d){(function(u,m){m(d)})(vr,(function(u){var m="1.9.4";function y(t){var e,i,n,r;for(i=1,n=arguments.length;i<n;i++){r=arguments[i];for(e in r)t[e]=r[e]}return t}var C=Object.create||(function(){function t(){}return function(e){return t.prototype=e,new t}})();function b(t,e){var i=Array.prototype.slice;if(t.bind)return t.bind.apply(t,i.call(arguments,1));var n=i.call(arguments,2);return function(){return t.apply(e,n.length?n.concat(i.call(arguments)):arguments)}}var J=0;function E(t){return"_leaflet_id"in t||(t._leaflet_id=++J),t._leaflet_id}function ut(t,e,i){var n,r,a,l;return l=function(){n=!1,r&&(a.apply(i,r),r=!1)},a=function(){n?r=arguments:(t.apply(i,arguments),setTimeout(l,e),n=!0)},a}function U(t,e,i){var n=e[1],r=e[0],a=n-r;return t===n&&i?t:((t-r)%a+a)%a+r}function j(){return!1}function mt(t,e){if(e===!1)return t;var i=Math.pow(10,e===void 0?6:e);return Math.round(t*i)/i}function lt(t){return t.trim?t.trim():t.replace(/^\s+|\s+$/g,"")}function Tt(t){return lt(t).split(/\s+/)}function G(t,e){Object.prototype.hasOwnProperty.call(t,"options")||(t.options=t.options?C(t.options):{});for(var i in e)t.options[i]=e[i];return t.options}function At(t,e,i){var n=[];for(var r in t)n.push(encodeURIComponent(i?r.toUpperCase():r)+"="+encodeURIComponent(t[r]));return(!e||e.indexOf("?")===-1?"?":"&")+n.join("&")}var Pt=/\{ *([\w_ -]+) *\}/g;function Dt(t,e){return t.replace(Pt,function(i,n){var r=e[n];if(r===void 0)throw new Error("No value provided for variable "+i);return typeof r=="function"&&(r=r(e)),r})}var ot=Array.isArray||function(t){return Object.prototype.toString.call(t)==="[object Array]"};function ne(t,e){for(var i=0;i<t.length;i++)if(t[i]===e)return i;return-1}var Yt="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";function Te(t){return window["webkit"+t]||window["moz"+t]||window["ms"+t]}var Ge=0;function We(t){var e=+new Date,i=Math.max(0,16-(e-Ge));return Ge=e+i,window.setTimeout(t,i)}var $t=window.requestAnimationFrame||Te("RequestAnimationFrame")||We,Ut=window.cancelAnimationFrame||Te("CancelAnimationFrame")||Te("CancelRequestAnimationFrame")||function(t){window.clearTimeout(t)};function pt(t,e,i){if(i&&$t===We)t.call(e);else return $t.call(window,b(t,e))}function Lt(t){t&&Ut.call(window,t)}var vi={__proto__:null,extend:y,create:C,bind:b,get lastId(){return J},stamp:E,throttle:ut,wrapNum:U,falseFn:j,formatNum:mt,trim:lt,splitWords:Tt,setOptions:G,getParamString:At,template:Dt,isArray:ot,indexOf:ne,emptyImageUrl:Yt,requestFn:$t,cancelFn:Ut,requestAnimFrame:pt,cancelAnimFrame:Lt};function Ot(){}Ot.extend=function(t){var e=function(){G(this),this.initialize&&this.initialize.apply(this,arguments),this.callInitHooks()},i=e.__super__=this.prototype,n=C(i);n.constructor=e,e.prototype=n;for(var r in this)Object.prototype.hasOwnProperty.call(this,r)&&r!=="prototype"&&r!=="__super__"&&(e[r]=this[r]);return t.statics&&y(e,t.statics),t.includes&&(Qt(t.includes),y.apply(null,[n].concat(t.includes))),y(n,t),delete n.statics,delete n.includes,n.options&&(n.options=i.options?C(i.options):{},y(n.options,t.options)),n._initHooks=[],n.callInitHooks=function(){if(!this._initHooksCalled){i.callInitHooks&&i.callInitHooks.call(this),this._initHooksCalled=!0;for(var a=0,l=n._initHooks.length;a<l;a++)n._initHooks[a].call(this)}},e},Ot.include=function(t){var e=this.prototype.options;return y(this.prototype,t),t.options&&(this.prototype.options=e,this.mergeOptions(t.options)),this},Ot.mergeOptions=function(t){return y(this.prototype.options,t),this},Ot.addInitHook=function(t){var e=Array.prototype.slice.call(arguments,1),i=typeof t=="function"?t:function(){this[t].apply(this,e)};return this.prototype._initHooks=this.prototype._initHooks||[],this.prototype._initHooks.push(i),this};function Qt(t){if(!(typeof L>"u"||!L||!L.Mixin)){t=ot(t)?t:[t];for(var e=0;e<t.length;e++)t[e]===L.Mixin.Events&&console.warn("Deprecated include of L.Mixin.Events: this property will be removed in future releases, please inherit from L.Evented instead.",new Error().stack)}}var xt={on:function(t,e,i){if(typeof t=="object")for(var n in t)this._on(n,t[n],e);else{t=Tt(t);for(var r=0,a=t.length;r<a;r++)this._on(t[r],e,i)}return this},off:function(t,e,i){if(!arguments.length)delete this._events;else if(typeof t=="object")for(var n in t)this._off(n,t[n],e);else{t=Tt(t);for(var r=arguments.length===1,a=0,l=t.length;a<l;a++)r?this._off(t[a]):this._off(t[a],e,i)}return this},_on:function(t,e,i,n){if(typeof e!="function"){console.warn("wrong listener type: "+typeof e);return}if(this._listens(t,e,i)===!1){i===this&&(i=void 0);var r={fn:e,ctx:i};n&&(r.once=!0),this._events=this._events||{},this._events[t]=this._events[t]||[],this._events[t].push(r)}},_off:function(t,e,i){var n,r,a;if(this._events&&(n=this._events[t],!!n)){if(arguments.length===1){if(this._firingCount)for(r=0,a=n.length;r<a;r++)n[r].fn=j;delete this._events[t];return}if(typeof e!="function"){console.warn("wrong listener type: "+typeof e);return}var l=this._listens(t,e,i);if(l!==!1){var f=n[l];this._firingCount&&(f.fn=j,this._events[t]=n=n.slice()),n.splice(l,1)}}},fire:function(t,e,i){if(!this.listens(t,i))return this;var n=y({},e,{type:t,target:this,sourceTarget:e&&e.sourceTarget||this});if(this._events){var r=this._events[t];if(r){this._firingCount=this._firingCount+1||1;for(var a=0,l=r.length;a<l;a++){var f=r[a],p=f.fn;f.once&&this.off(t,p,f.ctx),p.call(f.ctx||this,n)}this._firingCount--}}return i&&this._propagateEvent(n),this},listens:function(t,e,i,n){typeof t!="string"&&console.warn('"string" type argument expected');var r=e;typeof e!="function"&&(n=!!e,r=void 0,i=void 0);var a=this._events&&this._events[t];if(a&&a.length&&this._listens(t,r,i)!==!1)return!0;if(n){for(var l in this._eventParents)if(this._eventParents[l].listens(t,e,i,n))return!0}return!1},_listens:function(t,e,i){if(!this._events)return!1;var n=this._events[t]||[];if(!e)return!!n.length;i===this&&(i=void 0);for(var r=0,a=n.length;r<a;r++)if(n[r].fn===e&&n[r].ctx===i)return r;return!1},once:function(t,e,i){if(typeof t=="object")for(var n in t)this._on(n,t[n],e,!0);else{t=Tt(t);for(var r=0,a=t.length;r<a;r++)this._on(t[r],e,i,!0)}return this},addEventParent:function(t){return this._eventParents=this._eventParents||{},this._eventParents[E(t)]=t,this},removeEventParent:function(t){return this._eventParents&&delete this._eventParents[E(t)],this},_propagateEvent:function(t){for(var e in this._eventParents)this._eventParents[e].fire(t.type,y({layer:t.target,propagatedFrom:t.target},t),!0)}};xt.addEventListener=xt.on,xt.removeEventListener=xt.clearAllEventListeners=xt.off,xt.addOneTimeEventListener=xt.once,xt.fireEvent=xt.fire,xt.hasEventListeners=xt.listens;var oe=Ot.extend(xt);function B(t,e,i){this.x=i?Math.round(t):t,this.y=i?Math.round(e):e}var Ue=Math.trunc||function(t){return t>0?Math.floor(t):Math.ceil(t)};B.prototype={clone:function(){return new B(this.x,this.y)},add:function(t){return this.clone()._add(O(t))},_add:function(t){return this.x+=t.x,this.y+=t.y,this},subtract:function(t){return this.clone()._subtract(O(t))},_subtract:function(t){return this.x-=t.x,this.y-=t.y,this},divideBy:function(t){return this.clone()._divideBy(t)},_divideBy:function(t){return this.x/=t,this.y/=t,this},multiplyBy:function(t){return this.clone()._multiplyBy(t)},_multiplyBy:function(t){return this.x*=t,this.y*=t,this},scaleBy:function(t){return new B(this.x*t.x,this.y*t.y)},unscaleBy:function(t){return new B(this.x/t.x,this.y/t.y)},round:function(){return this.clone()._round()},_round:function(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},floor:function(){return this.clone()._floor()},_floor:function(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this},ceil:function(){return this.clone()._ceil()},_ceil:function(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this},trunc:function(){return this.clone()._trunc()},_trunc:function(){return this.x=Ue(this.x),this.y=Ue(this.y),this},distanceTo:function(t){t=O(t);var e=t.x-this.x,i=t.y-this.y;return Math.sqrt(e*e+i*i)},equals:function(t){return t=O(t),t.x===this.x&&t.y===this.y},contains:function(t){return t=O(t),Math.abs(t.x)<=Math.abs(this.x)&&Math.abs(t.y)<=Math.abs(this.y)},toString:function(){return"Point("+mt(this.x)+", "+mt(this.y)+")"}};function O(t,e,i){return t instanceof B?t:ot(t)?new B(t[0],t[1]):t==null?t:typeof t=="object"&&"x"in t&&"y"in t?new B(t.x,t.y):new B(t,e,i)}function Y(t,e){if(t)for(var i=e?[t,e]:t,n=0,r=i.length;n<r;n++)this.extend(i[n])}Y.prototype={extend:function(t){var e,i;if(!t)return this;if(t instanceof B||typeof t[0]=="number"||"x"in t)e=i=O(t);else if(t=gt(t),e=t.min,i=t.max,!e||!i)return this;return!this.min&&!this.max?(this.min=e.clone(),this.max=i.clone()):(this.min.x=Math.min(e.x,this.min.x),this.max.x=Math.max(i.x,this.max.x),this.min.y=Math.min(e.y,this.min.y),this.max.y=Math.max(i.y,this.max.y)),this},getCenter:function(t){return O((this.min.x+this.max.x)/2,(this.min.y+this.max.y)/2,t)},getBottomLeft:function(){return O(this.min.x,this.max.y)},getTopRight:function(){return O(this.max.x,this.min.y)},getTopLeft:function(){return this.min},getBottomRight:function(){return this.max},getSize:function(){return this.max.subtract(this.min)},contains:function(t){var e,i;return typeof t[0]=="number"||t instanceof B?t=O(t):t=gt(t),t instanceof Y?(e=t.min,i=t.max):e=i=t,e.x>=this.min.x&&i.x<=this.max.x&&e.y>=this.min.y&&i.y<=this.max.y},intersects:function(t){t=gt(t);var e=this.min,i=this.max,n=t.min,r=t.max,a=r.x>=e.x&&n.x<=i.x,l=r.y>=e.y&&n.y<=i.y;return a&&l},overlaps:function(t){t=gt(t);var e=this.min,i=this.max,n=t.min,r=t.max,a=r.x>e.x&&n.x<i.x,l=r.y>e.y&&n.y<i.y;return a&&l},isValid:function(){return!!(this.min&&this.max)},pad:function(t){var e=this.min,i=this.max,n=Math.abs(e.x-i.x)*t,r=Math.abs(e.y-i.y)*t;return gt(O(e.x-n,e.y-r),O(i.x+n,i.y+r))},equals:function(t){return t?(t=gt(t),this.min.equals(t.getTopLeft())&&this.max.equals(t.getBottomRight())):!1}};function gt(t,e){return!t||t instanceof Y?t:new Y(t,e)}function vt(t,e){if(t)for(var i=e?[t,e]:t,n=0,r=i.length;n<r;n++)this.extend(i[n])}vt.prototype={extend:function(t){var e=this._southWest,i=this._northEast,n,r;if(t instanceof q)n=t,r=t;else if(t instanceof vt){if(n=t._southWest,r=t._northEast,!n||!r)return this}else return t?this.extend(D(t)||it(t)):this;return!e&&!i?(this._southWest=new q(n.lat,n.lng),this._northEast=new q(r.lat,r.lng)):(e.lat=Math.min(n.lat,e.lat),e.lng=Math.min(n.lng,e.lng),i.lat=Math.max(r.lat,i.lat),i.lng=Math.max(r.lng,i.lng)),this},pad:function(t){var e=this._southWest,i=this._northEast,n=Math.abs(e.lat-i.lat)*t,r=Math.abs(e.lng-i.lng)*t;return new vt(new q(e.lat-n,e.lng-r),new q(i.lat+n,i.lng+r))},getCenter:function(){return new q((this._southWest.lat+this._northEast.lat)/2,(this._southWest.lng+this._northEast.lng)/2)},getSouthWest:function(){return this._southWest},getNorthEast:function(){return this._northEast},getNorthWest:function(){return new q(this.getNorth(),this.getWest())},getSouthEast:function(){return new q(this.getSouth(),this.getEast())},getWest:function(){return this._southWest.lng},getSouth:function(){return this._southWest.lat},getEast:function(){return this._northEast.lng},getNorth:function(){return this._northEast.lat},contains:function(t){typeof t[0]=="number"||t instanceof q||"lat"in t?t=D(t):t=it(t);var e=this._southWest,i=this._northEast,n,r;return t instanceof vt?(n=t.getSouthWest(),r=t.getNorthEast()):n=r=t,n.lat>=e.lat&&r.lat<=i.lat&&n.lng>=e.lng&&r.lng<=i.lng},intersects:function(t){t=it(t);var e=this._southWest,i=this._northEast,n=t.getSouthWest(),r=t.getNorthEast(),a=r.lat>=e.lat&&n.lat<=i.lat,l=r.lng>=e.lng&&n.lng<=i.lng;return a&&l},overlaps:function(t){t=it(t);var e=this._southWest,i=this._northEast,n=t.getSouthWest(),r=t.getNorthEast(),a=r.lat>e.lat&&n.lat<i.lat,l=r.lng>e.lng&&n.lng<i.lng;return a&&l},toBBoxString:function(){return[this.getWest(),this.getSouth(),this.getEast(),this.getNorth()].join(",")},equals:function(t,e){return t?(t=it(t),this._southWest.equals(t.getSouthWest(),e)&&this._northEast.equals(t.getNorthEast(),e)):!1},isValid:function(){return!!(this._southWest&&this._northEast)}};function it(t,e){return t instanceof vt?t:new vt(t,e)}function q(t,e,i){if(isNaN(t)||isNaN(e))throw new Error("Invalid LatLng object: ("+t+", "+e+")");this.lat=+t,this.lng=+e,i!==void 0&&(this.alt=+i)}q.prototype={equals:function(t,e){if(!t)return!1;t=D(t);var i=Math.max(Math.abs(this.lat-t.lat),Math.abs(this.lng-t.lng));return i<=(e===void 0?1e-9:e)},toString:function(t){return"LatLng("+mt(this.lat,t)+", "+mt(this.lng,t)+")"},distanceTo:function(t){return Nt.distance(this,D(t))},wrap:function(){return Nt.wrapLatLng(this)},toBounds:function(t){var e=180*t/40075017,i=e/Math.cos(Math.PI/180*this.lat);return it([this.lat-e,this.lng-i],[this.lat+e,this.lng+i])},clone:function(){return new q(this.lat,this.lng,this.alt)}};function D(t,e,i){return t instanceof q?t:ot(t)&&typeof t[0]!="object"?t.length===3?new q(t[0],t[1],t[2]):t.length===2?new q(t[0],t[1]):null:t==null?t:typeof t=="object"&&"lat"in t?new q(t.lat,"lng"in t?t.lng:t.lon,t.alt):e===void 0?null:new q(t,e,i)}var It={latLngToPoint:function(t,e){var i=this.projection.project(t),n=this.scale(e);return this.transformation._transform(i,n)},pointToLatLng:function(t,e){var i=this.scale(e),n=this.transformation.untransform(t,i);return this.projection.unproject(n)},project:function(t){return this.projection.project(t)},unproject:function(t){return this.projection.unproject(t)},scale:function(t){return 256*Math.pow(2,t)},zoom:function(t){return Math.log(t/256)/Math.LN2},getProjectedBounds:function(t){if(this.infinite)return null;var e=this.projection.bounds,i=this.scale(t),n=this.transformation.transform(e.min,i),r=this.transformation.transform(e.max,i);return new Y(n,r)},infinite:!1,wrapLatLng:function(t){var e=this.wrapLng?U(t.lng,this.wrapLng,!0):t.lng,i=this.wrapLat?U(t.lat,this.wrapLat,!0):t.lat,n=t.alt;return new q(i,e,n)},wrapLatLngBounds:function(t){var e=t.getCenter(),i=this.wrapLatLng(e),n=e.lat-i.lat,r=e.lng-i.lng;if(n===0&&r===0)return t;var a=t.getSouthWest(),l=t.getNorthEast(),f=new q(a.lat-n,a.lng-r),p=new q(l.lat-n,l.lng-r);return new vt(f,p)}},Nt=y({},It,{wrapLng:[-180,180],R:6371e3,distance:function(t,e){var i=Math.PI/180,n=t.lat*i,r=e.lat*i,a=Math.sin((e.lat-t.lat)*i/2),l=Math.sin((e.lng-t.lng)*i/2),f=a*a+Math.cos(n)*Math.cos(r)*l*l,p=2*Math.atan2(Math.sqrt(f),Math.sqrt(1-f));return this.R*p}}),qe=6378137,Se={R:qe,MAX_LATITUDE:85.0511287798,project:function(t){var e=Math.PI/180,i=this.MAX_LATITUDE,n=Math.max(Math.min(i,t.lat),-i),r=Math.sin(n*e);return new B(this.R*t.lng*e,this.R*Math.log((1+r)/(1-r))/2)},unproject:function(t){var e=180/Math.PI;return new q((2*Math.atan(Math.exp(t.y/this.R))-Math.PI/2)*e,t.x*e/this.R)},bounds:(function(){var t=qe*Math.PI;return new Y([-t,-t],[t,t])})()};function ke(t,e,i,n){if(ot(t)){this._a=t[0],this._b=t[1],this._c=t[2],this._d=t[3];return}this._a=t,this._b=e,this._c=i,this._d=n}ke.prototype={transform:function(t,e){return this._transform(t.clone(),e)},_transform:function(t,e){return e=e||1,t.x=e*(this._a*t.x+this._b),t.y=e*(this._c*t.y+this._d),t},untransform:function(t,e){return e=e||1,new B((t.x/e-this._b)/this._a,(t.y/e-this._d)/this._c)}};function re(t,e,i,n){return new ke(t,e,i,n)}var kt=y({},Nt,{code:"EPSG:3857",projection:Se,transformation:(function(){var t=.5/(Math.PI*Se.R);return re(t,.5,-t,.5)})()}),Ke=y({},kt,{code:"EPSG:900913"});function de(t){return document.createElementNS("http://www.w3.org/2000/svg",t)}function Je(t,e){var i="",n,r,a,l,f,p;for(n=0,a=t.length;n<a;n++){for(f=t[n],r=0,l=f.length;r<l;r++)p=f[r],i+=(r?"L":"M")+p.x+" "+p.y;i+=e?z.svg?"z":"x":""}return i||"M0 0"}var Me=document.documentElement.style,pe="ActiveXObject"in window,o=pe&&!document.addEventListener,s="msLaunchUri"in navigator&&!("documentMode"in document),h=Vt("webkit"),c=Vt("android"),g=Vt("android 2")||Vt("android 3"),w=parseInt(/WebKit\/([0-9]+)|$/.exec(navigator.userAgent)[1],10),x=c&&Vt("Google")&&w<537&&!("AudioNode"in window),M=!!window.opera,T=!s&&Vt("chrome"),N=Vt("gecko")&&!h&&!M&&!pe,H=!T&&Vt("safari"),$=Vt("phantom"),ct="OTransition"in Me,nt=navigator.platform.indexOf("Win")===0,ft=pe&&"transition"in Me,Q="WebKitCSSMatrix"in window&&"m11"in new window.WebKitCSSMatrix&&!g,Zt="MozPerspective"in Me,te=!window.L_DISABLE_3D&&(ft||Q||Zt)&&!ct&&!$,yt=typeof orientation<"u"||Vt("mobile"),Ce=yt&&h,yi=yt&&Q,Mt=!window.PointerEvent&&window.MSPointerEvent,Xe=!!(window.PointerEvent||Mt),v="ontouchstart"in window||!!window.TouchEvent,S=!window.L_NO_TOUCH&&(v||Xe),F=yt&&M,ht=yt&&N,St=(window.devicePixelRatio||window.screen.deviceXDPI/window.screen.logicalXDPI)>1,tt=(function(){var t=!1;try{var e=Object.defineProperty({},"passive",{get:function(){t=!0}});window.addEventListener("testPassiveEventSupport",j,e),window.removeEventListener("testPassiveEventSupport",j,e)}catch{}return t})(),se=(function(){return!!document.createElement("canvas").getContext})(),ae=!!(document.createElementNS&&de("svg").createSVGRect),to=!!ae&&(function(){var t=document.createElement("div");return t.innerHTML="<svg/>",(t.firstChild&&t.firstChild.namespaceURI)==="http://www.w3.org/2000/svg"})(),eo=!ae&&(function(){try{var t=document.createElement("div");t.innerHTML='<v:shape adj="1"/>';var e=t.firstChild;return e.style.behavior="url(#default#VML)",e&&typeof e.adj=="object"}catch{return!1}})(),io=navigator.platform.indexOf("Mac")===0,no=navigator.platform.indexOf("Linux")===0;function Vt(t){return navigator.userAgent.toLowerCase().indexOf(t)>=0}var z={ie:pe,ielt9:o,edge:s,webkit:h,android:c,android23:g,androidStock:x,opera:M,chrome:T,gecko:N,safari:H,phantom:$,opera12:ct,win:nt,ie3d:ft,webkit3d:Q,gecko3d:Zt,any3d:te,mobile:yt,mobileWebkit:Ce,mobileWebkit3d:yi,msPointer:Mt,pointer:Xe,touch:S,touchNative:v,mobileOpera:F,mobileGecko:ht,retina:St,passiveEvents:tt,canvas:se,svg:ae,vml:eo,inlineSvg:to,mac:io,linux:no},Ji=z.msPointer?"MSPointerDown":"pointerdown",Xi=z.msPointer?"MSPointerMove":"pointermove",Yi=z.msPointer?"MSPointerUp":"pointerup",$i=z.msPointer?"MSPointerCancel":"pointercancel",xi={touchstart:Ji,touchmove:Xi,touchend:Yi,touchcancel:$i},Qi={touchstart:uo,touchmove:Ye,touchend:Ye,touchcancel:Ye},_e={},tn=!1;function oo(t,e,i){return e==="touchstart"&&ho(),Qi[e]?(i=Qi[e].bind(this,i),t.addEventListener(xi[e],i,!1),i):(console.warn("wrong event specified:",e),j)}function ro(t,e,i){if(!xi[e]){console.warn("wrong event specified:",e);return}t.removeEventListener(xi[e],i,!1)}function so(t){_e[t.pointerId]=t}function ao(t){_e[t.pointerId]&&(_e[t.pointerId]=t)}function en(t){delete _e[t.pointerId]}function ho(){tn||(document.addEventListener(Ji,so,!0),document.addEventListener(Xi,ao,!0),document.addEventListener(Yi,en,!0),document.addEventListener($i,en,!0),tn=!0)}function Ye(t,e){if(e.pointerType!==(e.MSPOINTER_TYPE_MOUSE||"mouse")){e.touches=[];for(var i in _e)e.touches.push(_e[i]);e.changedTouches=[e],t(e)}}function uo(t,e){e.MSPOINTER_TYPE_TOUCH&&e.pointerType===e.MSPOINTER_TYPE_TOUCH&&_t(e),Ye(t,e)}function lo(t){var e={},i,n;for(n in t)i=t[n],e[n]=i&&i.bind?i.bind(t):i;return t=e,e.type="dblclick",e.detail=2,e.isTrusted=!1,e._simulated=!0,e}var co=200;function fo(t,e){t.addEventListener("dblclick",e);var i=0,n;function r(a){if(a.detail!==1){n=a.detail;return}if(!(a.pointerType==="mouse"||a.sourceCapabilities&&!a.sourceCapabilities.firesTouchEvents)){var l=an(a);if(!(l.some(function(p){return p instanceof HTMLLabelElement&&p.attributes.for})&&!l.some(function(p){return p instanceof HTMLInputElement||p instanceof HTMLSelectElement}))){var f=Date.now();f-i<=co?(n++,n===2&&e(lo(a))):n=1,i=f}}}return t.addEventListener("click",r),{dblclick:e,simDblclick:r}}function po(t,e){t.removeEventListener("dblclick",e.dblclick),t.removeEventListener("click",e.simDblclick)}var wi=ti(["transform","webkitTransform","OTransform","MozTransform","msTransform"]),ze=ti(["webkitTransition","transition","OTransition","MozTransition","msTransition"]),nn=ze==="webkitTransition"||ze==="OTransition"?ze+"End":"transitionend";function on(t){return typeof t=="string"?document.getElementById(t):t}function Ee(t,e){var i=t.style[e]||t.currentStyle&&t.currentStyle[e];if((!i||i==="auto")&&document.defaultView){var n=document.defaultView.getComputedStyle(t,null);i=n?n[e]:null}return i==="auto"?null:i}function W(t,e,i){var n=document.createElement(t);return n.className=e||"",i&&i.appendChild(n),n}function et(t){var e=t.parentNode;e&&e.removeChild(t)}function $e(t){for(;t.firstChild;)t.removeChild(t.firstChild)}function me(t){var e=t.parentNode;e&&e.lastChild!==t&&e.appendChild(t)}function ge(t){var e=t.parentNode;e&&e.firstChild!==t&&e.insertBefore(t,e.firstChild)}function Pi(t,e){if(t.classList!==void 0)return t.classList.contains(e);var i=Qe(t);return i.length>0&&new RegExp("(^|\\s)"+e+"(\\s|$)").test(i)}function Z(t,e){if(t.classList!==void 0)for(var i=Tt(e),n=0,r=i.length;n<r;n++)t.classList.add(i[n]);else if(!Pi(t,e)){var a=Qe(t);Li(t,(a?a+" ":"")+e)}}function rt(t,e){t.classList!==void 0?t.classList.remove(e):Li(t,lt((" "+Qe(t)+" ").replace(" "+e+" "," ")))}function Li(t,e){t.className.baseVal===void 0?t.className=e:t.className.baseVal=e}function Qe(t){return t.correspondingElement&&(t=t.correspondingElement),t.className.baseVal===void 0?t.className:t.className.baseVal}function Ct(t,e){"opacity"in t.style?t.style.opacity=e:"filter"in t.style&&_o(t,e)}function _o(t,e){var i=!1,n="DXImageTransform.Microsoft.Alpha";try{i=t.filters.item(n)}catch{if(e===1)return}e=Math.round(e*100),i?(i.Enabled=e!==100,i.Opacity=e):t.style.filter+=" progid:"+n+"(opacity="+e+")"}function ti(t){for(var e=document.documentElement.style,i=0;i<t.length;i++)if(t[i]in e)return t[i];return!1}function he(t,e,i){var n=e||new B(0,0);t.style[wi]=(z.ie3d?"translate("+n.x+"px,"+n.y+"px)":"translate3d("+n.x+"px,"+n.y+"px,0)")+(i?" scale("+i+")":"")}function st(t,e){t._leaflet_pos=e,z.any3d?he(t,e):(t.style.left=e.x+"px",t.style.top=e.y+"px")}function ue(t){return t._leaflet_pos||new B(0,0)}var Be,Ae,bi;if("onselectstart"in document)Be=function(){I(window,"selectstart",_t)},Ae=function(){X(window,"selectstart",_t)};else{var Oe=ti(["userSelect","WebkitUserSelect","OUserSelect","MozUserSelect","msUserSelect"]);Be=function(){if(Oe){var t=document.documentElement.style;bi=t[Oe],t[Oe]="none"}},Ae=function(){Oe&&(document.documentElement.style[Oe]=bi,bi=void 0)}}function Ti(){I(window,"dragstart",_t)}function Si(){X(window,"dragstart",_t)}var ei,ki;function Mi(t){for(;t.tabIndex===-1;)t=t.parentNode;t.style&&(ii(),ei=t,ki=t.style.outlineStyle,t.style.outlineStyle="none",I(window,"keydown",ii))}function ii(){ei&&(ei.style.outlineStyle=ki,ei=void 0,ki=void 0,X(window,"keydown",ii))}function rn(t){do t=t.parentNode;while((!t.offsetWidth||!t.offsetHeight)&&t!==document.body);return t}function Ci(t){var e=t.getBoundingClientRect();return{x:e.width/t.offsetWidth||1,y:e.height/t.offsetHeight||1,boundingClientRect:e}}var mo={__proto__:null,TRANSFORM:wi,TRANSITION:ze,TRANSITION_END:nn,get:on,getStyle:Ee,create:W,remove:et,empty:$e,toFront:me,toBack:ge,hasClass:Pi,addClass:Z,removeClass:rt,setClass:Li,getClass:Qe,setOpacity:Ct,testProp:ti,setTransform:he,setPosition:st,getPosition:ue,get disableTextSelection(){return Be},get enableTextSelection(){return Ae},disableImageDrag:Ti,enableImageDrag:Si,preventOutline:Mi,restoreOutline:ii,getSizedParentNode:rn,getScale:Ci};function I(t,e,i,n){if(e&&typeof e=="object")for(var r in e)Ei(t,r,e[r],i);else{e=Tt(e);for(var a=0,l=e.length;a<l;a++)Ei(t,e[a],i,n)}return this}var Ht="_leaflet_events";function X(t,e,i,n){if(arguments.length===1)sn(t),delete t[Ht];else if(e&&typeof e=="object")for(var r in e)Bi(t,r,e[r],i);else if(e=Tt(e),arguments.length===2)sn(t,function(f){return ne(e,f)!==-1});else for(var a=0,l=e.length;a<l;a++)Bi(t,e[a],i,n);return this}function sn(t,e){for(var i in t[Ht]){var n=i.split(/\d/)[0];(!e||e(n))&&Bi(t,n,null,null,i)}}var zi={mouseenter:"mouseover",mouseleave:"mouseout",wheel:!("onwheel"in window)&&"mousewheel"};function Ei(t,e,i,n){var r=e+E(i)+(n?"_"+E(n):"");if(t[Ht]&&t[Ht][r])return this;var a=function(f){return i.call(n||t,f||window.event)},l=a;!z.touchNative&&z.pointer&&e.indexOf("touch")===0?a=oo(t,e,a):z.touch&&e==="dblclick"?a=fo(t,a):"addEventListener"in t?e==="touchstart"||e==="touchmove"||e==="wheel"||e==="mousewheel"?t.addEventListener(zi[e]||e,a,z.passiveEvents?{passive:!1}:!1):e==="mouseenter"||e==="mouseleave"?(a=function(f){f=f||window.event,Oi(t,f)&&l(f)},t.addEventListener(zi[e],a,!1)):t.addEventListener(e,l,!1):t.attachEvent("on"+e,a),t[Ht]=t[Ht]||{},t[Ht][r]=a}function Bi(t,e,i,n,r){r=r||e+E(i)+(n?"_"+E(n):"");var a=t[Ht]&&t[Ht][r];if(!a)return this;!z.touchNative&&z.pointer&&e.indexOf("touch")===0?ro(t,e,a):z.touch&&e==="dblclick"?po(t,a):"removeEventListener"in t?t.removeEventListener(zi[e]||e,a,!1):t.detachEvent("on"+e,a),t[Ht][r]=null}function le(t){return t.stopPropagation?t.stopPropagation():t.originalEvent?t.originalEvent._stopped=!0:t.cancelBubble=!0,this}function Ai(t){return Ei(t,"wheel",le),this}function Ie(t){return I(t,"mousedown touchstart dblclick contextmenu",le),t._leaflet_disable_click=!0,this}function _t(t){return t.preventDefault?t.preventDefault():t.returnValue=!1,this}function ce(t){return _t(t),le(t),this}function an(t){if(t.composedPath)return t.composedPath();for(var e=[],i=t.target;i;)e.push(i),i=i.parentNode;return e}function hn(t,e){if(!e)return new B(t.clientX,t.clientY);var i=Ci(e),n=i.boundingClientRect;return new B((t.clientX-n.left)/i.x-e.clientLeft,(t.clientY-n.top)/i.y-e.clientTop)}var go=z.linux&&z.chrome?window.devicePixelRatio:z.mac?window.devicePixelRatio*3:window.devicePixelRatio>0?2*window.devicePixelRatio:1;function un(t){return z.edge?t.wheelDeltaY/2:t.deltaY&&t.deltaMode===0?-t.deltaY/go:t.deltaY&&t.deltaMode===1?-t.deltaY*20:t.deltaY&&t.deltaMode===2?-t.deltaY*60:t.deltaX||t.deltaZ?0:t.wheelDelta?(t.wheelDeltaY||t.wheelDelta)/2:t.detail&&Math.abs(t.detail)<32765?-t.detail*20:t.detail?t.detail/-32765*60:0}function Oi(t,e){var i=e.relatedTarget;if(!i)return!0;try{for(;i&&i!==t;)i=i.parentNode}catch{return!1}return i!==t}var vo={__proto__:null,on:I,off:X,stopPropagation:le,disableScrollPropagation:Ai,disableClickPropagation:Ie,preventDefault:_t,stop:ce,getPropagationPath:an,getMousePosition:hn,getWheelDelta:un,isExternalTarget:Oi,addListener:I,removeListener:X},ln=oe.extend({run:function(t,e,i,n){this.stop(),this._el=t,this._inProgress=!0,this._duration=i||.25,this._easeOutPower=1/Math.max(n||.5,.2),this._startPos=ue(t),this._offset=e.subtract(this._startPos),this._startTime=+new Date,this.fire("start"),this._animate()},stop:function(){this._inProgress&&(this._step(!0),this._complete())},_animate:function(){this._animId=pt(this._animate,this),this._step()},_step:function(t){var e=+new Date-this._startTime,i=this._duration*1e3;e<i?this._runFrame(this._easeOut(e/i),t):(this._runFrame(1),this._complete())},_runFrame:function(t,e){var i=this._startPos.add(this._offset.multiplyBy(t));e&&i._round(),st(this._el,i),this.fire("step")},_complete:function(){Lt(this._animId),this._inProgress=!1,this.fire("end")},_easeOut:function(t){return 1-Math.pow(1-t,this._easeOutPower)}}),V=oe.extend({options:{crs:kt,center:void 0,zoom:void 0,minZoom:void 0,maxZoom:void 0,layers:[],maxBounds:void 0,renderer:void 0,zoomAnimation:!0,zoomAnimationThreshold:4,fadeAnimation:!0,markerZoomAnimation:!0,transform3DLimit:8388608,zoomSnap:1,zoomDelta:1,trackResize:!0},initialize:function(t,e){e=G(this,e),this._handlers=[],this._layers={},this._zoomBoundLayers={},this._sizeChanged=!0,this._initContainer(t),this._initLayout(),this._onResize=b(this._onResize,this),this._initEvents(),e.maxBounds&&this.setMaxBounds(e.maxBounds),e.zoom!==void 0&&(this._zoom=this._limitZoom(e.zoom)),e.center&&e.zoom!==void 0&&this.setView(D(e.center),e.zoom,{reset:!0}),this.callInitHooks(),this._zoomAnimated=ze&&z.any3d&&!z.mobileOpera&&this.options.zoomAnimation,this._zoomAnimated&&(this._createAnimProxy(),I(this._proxy,nn,this._catchTransitionEnd,this)),this._addLayers(this.options.layers)},setView:function(t,e,i){if(e=e===void 0?this._zoom:this._limitZoom(e),t=this._limitCenter(D(t),e,this.options.maxBounds),i=i||{},this._stop(),this._loaded&&!i.reset&&i!==!0){i.animate!==void 0&&(i.zoom=y({animate:i.animate},i.zoom),i.pan=y({animate:i.animate,duration:i.duration},i.pan));var n=this._zoom!==e?this._tryAnimatedZoom&&this._tryAnimatedZoom(t,e,i.zoom):this._tryAnimatedPan(t,i.pan);if(n)return clearTimeout(this._sizeTimer),this}return this._resetView(t,e,i.pan&&i.pan.noMoveStart),this},setZoom:function(t,e){return this._loaded?this.setView(this.getCenter(),t,{zoom:e}):(this._zoom=t,this)},zoomIn:function(t,e){return t=t||(z.any3d?this.options.zoomDelta:1),this.setZoom(this._zoom+t,e)},zoomOut:function(t,e){return t=t||(z.any3d?this.options.zoomDelta:1),this.setZoom(this._zoom-t,e)},setZoomAround:function(t,e,i){var n=this.getZoomScale(e),r=this.getSize().divideBy(2),a=t instanceof B?t:this.latLngToContainerPoint(t),l=a.subtract(r).multiplyBy(1-1/n),f=this.containerPointToLatLng(r.add(l));return this.setView(f,e,{zoom:i})},_getBoundsCenterZoom:function(t,e){e=e||{},t=t.getBounds?t.getBounds():it(t);var i=O(e.paddingTopLeft||e.padding||[0,0]),n=O(e.paddingBottomRight||e.padding||[0,0]),r=this.getBoundsZoom(t,!1,i.add(n));if(r=typeof e.maxZoom=="number"?Math.min(e.maxZoom,r):r,r===1/0)return{center:t.getCenter(),zoom:r};var a=n.subtract(i).divideBy(2),l=this.project(t.getSouthWest(),r),f=this.project(t.getNorthEast(),r),p=this.unproject(l.add(f).divideBy(2).add(a),r);return{center:p,zoom:r}},fitBounds:function(t,e){if(t=it(t),!t.isValid())throw new Error("Bounds are not valid.");var i=this._getBoundsCenterZoom(t,e);return this.setView(i.center,i.zoom,e)},fitWorld:function(t){return this.fitBounds([[-90,-180],[90,180]],t)},panTo:function(t,e){return this.setView(t,this._zoom,{pan:e})},panBy:function(t,e){if(t=O(t).round(),e=e||{},!t.x&&!t.y)return this.fire("moveend");if(e.animate!==!0&&!this.getSize().contains(t))return this._resetView(this.unproject(this.project(this.getCenter()).add(t)),this.getZoom()),this;if(this._panAnim||(this._panAnim=new ln,this._panAnim.on({step:this._onPanTransitionStep,end:this._onPanTransitionEnd},this)),e.noMoveStart||this.fire("movestart"),e.animate!==!1){Z(this._mapPane,"leaflet-pan-anim");var i=this._getMapPanePos().subtract(t).round();this._panAnim.run(this._mapPane,i,e.duration||.25,e.easeLinearity)}else this._rawPanBy(t),this.fire("move").fire("moveend");return this},flyTo:function(t,e,i){if(i=i||{},i.animate===!1||!z.any3d)return this.setView(t,e,i);this._stop();var n=this.project(this.getCenter()),r=this.project(t),a=this.getSize(),l=this._zoom;t=D(t),e=e===void 0?l:e;var f=Math.max(a.x,a.y),p=f*this.getZoomScale(l,e),P=r.distanceTo(n)||1,k=1.42,A=k*k;function R(at){var pi=at?-1:1,sr=at?p:f,ar=p*p-f*f+pi*A*A*P*P,hr=2*sr*A*P,Wi=ar/hr,Gn=Math.sqrt(Wi*Wi+1)-Wi,ur=Gn<1e-9?-18:Math.log(Gn);return ur}function wt(at){return(Math.exp(at)-Math.exp(-at))/2}function dt(at){return(Math.exp(at)+Math.exp(-at))/2}function Et(at){return wt(at)/dt(at)}var bt=R(0);function Le(at){return f*(dt(bt)/dt(bt+k*at))}function ir(at){return f*(dt(bt)*Et(bt+k*at)-wt(bt))/A}function nr(at){return 1-Math.pow(1-at,1.5)}var or=Date.now(),Hn=(R(1)-bt)/k,rr=i.duration?1e3*i.duration:1e3*Hn*.8;function jn(){var at=(Date.now()-or)/rr,pi=nr(at)*Hn;at<=1?(this._flyToFrame=pt(jn,this),this._move(this.unproject(n.add(r.subtract(n).multiplyBy(ir(pi)/P)),l),this.getScaleZoom(f/Le(pi),l),{flyTo:!0})):this._move(t,e)._moveEnd(!0)}return this._moveStart(!0,i.noMoveStart),jn.call(this),this},flyToBounds:function(t,e){var i=this._getBoundsCenterZoom(t,e);return this.flyTo(i.center,i.zoom,e)},setMaxBounds:function(t){return t=it(t),this.listens("moveend",this._panInsideMaxBounds)&&this.off("moveend",this._panInsideMaxBounds),t.isValid()?(this.options.maxBounds=t,this._loaded&&this._panInsideMaxBounds(),this.on("moveend",this._panInsideMaxBounds)):(this.options.maxBounds=null,this)},setMinZoom:function(t){var e=this.options.minZoom;return this.options.minZoom=t,this._loaded&&e!==t&&(this.fire("zoomlevelschange"),this.getZoom()<this.options.minZoom)?this.setZoom(t):this},setMaxZoom:function(t){var e=this.options.maxZoom;return this.options.maxZoom=t,this._loaded&&e!==t&&(this.fire("zoomlevelschange"),this.getZoom()>this.options.maxZoom)?this.setZoom(t):this},panInsideBounds:function(t,e){this._enforcingBounds=!0;var i=this.getCenter(),n=this._limitCenter(i,this._zoom,it(t));return i.equals(n)||this.panTo(n,e),this._enforcingBounds=!1,this},panInside:function(t,e){e=e||{};var i=O(e.paddingTopLeft||e.padding||[0,0]),n=O(e.paddingBottomRight||e.padding||[0,0]),r=this.project(this.getCenter()),a=this.project(t),l=this.getPixelBounds(),f=gt([l.min.add(i),l.max.subtract(n)]),p=f.getSize();if(!f.contains(a)){this._enforcingBounds=!0;var P=a.subtract(f.getCenter()),k=f.extend(a).getSize().subtract(p);r.x+=P.x<0?-k.x:k.x,r.y+=P.y<0?-k.y:k.y,this.panTo(this.unproject(r),e),this._enforcingBounds=!1}return this},invalidateSize:function(t){if(!this._loaded)return this;t=y({animate:!1,pan:!0},t===!0?{animate:!0}:t);var e=this.getSize();this._sizeChanged=!0,this._lastCenter=null;var i=this.getSize(),n=e.divideBy(2).round(),r=i.divideBy(2).round(),a=n.subtract(r);return!a.x&&!a.y?this:(t.animate&&t.pan?this.panBy(a):(t.pan&&this._rawPanBy(a),this.fire("move"),t.debounceMoveend?(clearTimeout(this._sizeTimer),this._sizeTimer=setTimeout(b(this.fire,this,"moveend"),200)):this.fire("moveend")),this.fire("resize",{oldSize:e,newSize:i}))},stop:function(){return this.setZoom(this._limitZoom(this._zoom)),this.options.zoomSnap||this.fire("viewreset"),this._stop()},locate:function(t){if(t=this._locateOptions=y({timeout:1e4,watch:!1},t),!("geolocation"in navigator))return this._handleGeolocationError({code:0,message:"Geolocation not supported."}),this;var e=b(this._handleGeolocationResponse,this),i=b(this._handleGeolocationError,this);return t.watch?this._locationWatchId=navigator.geolocation.watchPosition(e,i,t):navigator.geolocation.getCurrentPosition(e,i,t),this},stopLocate:function(){return navigator.geolocation&&navigator.geolocation.clearWatch&&navigator.geolocation.clearWatch(this._locationWatchId),this._locateOptions&&(this._locateOptions.setView=!1),this},_handleGeolocationError:function(t){if(this._container._leaflet_id){var e=t.code,i=t.message||(e===1?"permission denied":e===2?"position unavailable":"timeout");this._locateOptions.setView&&!this._loaded&&this.fitWorld(),this.fire("locationerror",{code:e,message:"Geolocation error: "+i+"."})}},_handleGeolocationResponse:function(t){if(this._container._leaflet_id){var e=t.coords.latitude,i=t.coords.longitude,n=new q(e,i),r=n.toBounds(t.coords.accuracy*2),a=this._locateOptions;if(a.setView){var l=this.getBoundsZoom(r);this.setView(n,a.maxZoom?Math.min(l,a.maxZoom):l)}var f={latlng:n,bounds:r,timestamp:t.timestamp};for(var p in t.coords)typeof t.coords[p]=="number"&&(f[p]=t.coords[p]);this.fire("locationfound",f)}},addHandler:function(t,e){if(!e)return this;var i=this[t]=new e(this);return this._handlers.push(i),this.options[t]&&i.enable(),this},remove:function(){if(this._initEvents(!0),this.options.maxBounds&&this.off("moveend",this._panInsideMaxBounds),this._containerId!==this._container._leaflet_id)throw new Error("Map container is being reused by another instance");try{delete this._container._leaflet_id,delete this._containerId}catch{this._container._leaflet_id=void 0,this._containerId=void 0}this._locationWatchId!==void 0&&this.stopLocate(),this._stop(),et(this._mapPane),this._clearControlPos&&this._clearControlPos(),this._resizeRequest&&(Lt(this._resizeRequest),this._resizeRequest=null),this._clearHandlers(),this._loaded&&this.fire("unload");var t;for(t in this._layers)this._layers[t].remove();for(t in this._panes)et(this._panes[t]);return this._layers=[],this._panes=[],delete this._mapPane,delete this._renderer,this},createPane:function(t,e){var i="leaflet-pane"+(t?" leaflet-"+t.replace("Pane","")+"-pane":""),n=W("div",i,e||this._mapPane);return t&&(this._panes[t]=n),n},getCenter:function(){return this._checkIfLoaded(),this._lastCenter&&!this._moved()?this._lastCenter.clone():this.layerPointToLatLng(this._getCenterLayerPoint())},getZoom:function(){return this._zoom},getBounds:function(){var t=this.getPixelBounds(),e=this.unproject(t.getBottomLeft()),i=this.unproject(t.getTopRight());return new vt(e,i)},getMinZoom:function(){return this.options.minZoom===void 0?this._layersMinZoom||0:this.options.minZoom},getMaxZoom:function(){return this.options.maxZoom===void 0?this._layersMaxZoom===void 0?1/0:this._layersMaxZoom:this.options.maxZoom},getBoundsZoom:function(t,e,i){t=it(t),i=O(i||[0,0]);var n=this.getZoom()||0,r=this.getMinZoom(),a=this.getMaxZoom(),l=t.getNorthWest(),f=t.getSouthEast(),p=this.getSize().subtract(i),P=gt(this.project(f,n),this.project(l,n)).getSize(),k=z.any3d?this.options.zoomSnap:1,A=p.x/P.x,R=p.y/P.y,wt=e?Math.max(A,R):Math.min(A,R);return n=this.getScaleZoom(wt,n),k&&(n=Math.round(n/(k/100))*(k/100),n=e?Math.ceil(n/k)*k:Math.floor(n/k)*k),Math.max(r,Math.min(a,n))},getSize:function(){return(!this._size||this._sizeChanged)&&(this._size=new B(this._container.clientWidth||0,this._container.clientHeight||0),this._sizeChanged=!1),this._size.clone()},getPixelBounds:function(t,e){var i=this._getTopLeftPoint(t,e);return new Y(i,i.add(this.getSize()))},getPixelOrigin:function(){return this._checkIfLoaded(),this._pixelOrigin},getPixelWorldBounds:function(t){return this.options.crs.getProjectedBounds(t===void 0?this.getZoom():t)},getPane:function(t){return typeof t=="string"?this._panes[t]:t},getPanes:function(){return this._panes},getContainer:function(){return this._container},getZoomScale:function(t,e){var i=this.options.crs;return e=e===void 0?this._zoom:e,i.scale(t)/i.scale(e)},getScaleZoom:function(t,e){var i=this.options.crs;e=e===void 0?this._zoom:e;var n=i.zoom(t*i.scale(e));return isNaN(n)?1/0:n},project:function(t,e){return e=e===void 0?this._zoom:e,this.options.crs.latLngToPoint(D(t),e)},unproject:function(t,e){return e=e===void 0?this._zoom:e,this.options.crs.pointToLatLng(O(t),e)},layerPointToLatLng:function(t){var e=O(t).add(this.getPixelOrigin());return this.unproject(e)},latLngToLayerPoint:function(t){var e=this.project(D(t))._round();return e._subtract(this.getPixelOrigin())},wrapLatLng:function(t){return this.options.crs.wrapLatLng(D(t))},wrapLatLngBounds:function(t){return this.options.crs.wrapLatLngBounds(it(t))},distance:function(t,e){return this.options.crs.distance(D(t),D(e))},containerPointToLayerPoint:function(t){return O(t).subtract(this._getMapPanePos())},layerPointToContainerPoint:function(t){return O(t).add(this._getMapPanePos())},containerPointToLatLng:function(t){var e=this.containerPointToLayerPoint(O(t));return this.layerPointToLatLng(e)},latLngToContainerPoint:function(t){return this.layerPointToContainerPoint(this.latLngToLayerPoint(D(t)))},mouseEventToContainerPoint:function(t){return hn(t,this._container)},mouseEventToLayerPoint:function(t){return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(t))},mouseEventToLatLng:function(t){return this.layerPointToLatLng(this.mouseEventToLayerPoint(t))},_initContainer:function(t){var e=this._container=on(t);if(e){if(e._leaflet_id)throw new Error("Map container is already initialized.")}else throw new Error("Map container not found.");I(e,"scroll",this._onScroll,this),this._containerId=E(e)},_initLayout:function(){var t=this._container;this._fadeAnimated=this.options.fadeAnimation&&z.any3d,Z(t,"leaflet-container"+(z.touch?" leaflet-touch":"")+(z.retina?" leaflet-retina":"")+(z.ielt9?" leaflet-oldie":"")+(z.safari?" leaflet-safari":"")+(this._fadeAnimated?" leaflet-fade-anim":""));var e=Ee(t,"position");e!=="absolute"&&e!=="relative"&&e!=="fixed"&&e!=="sticky"&&(t.style.position="relative"),this._initPanes(),this._initControlPos&&this._initControlPos()},_initPanes:function(){var t=this._panes={};this._paneRenderers={},this._mapPane=this.createPane("mapPane",this._container),st(this._mapPane,new B(0,0)),this.createPane("tilePane"),this.createPane("overlayPane"),this.createPane("shadowPane"),this.createPane("markerPane"),this.createPane("tooltipPane"),this.createPane("popupPane"),this.options.markerZoomAnimation||(Z(t.markerPane,"leaflet-zoom-hide"),Z(t.shadowPane,"leaflet-zoom-hide"))},_resetView:function(t,e,i){st(this._mapPane,new B(0,0));var n=!this._loaded;this._loaded=!0,e=this._limitZoom(e),this.fire("viewprereset");var r=this._zoom!==e;this._moveStart(r,i)._move(t,e)._moveEnd(r),this.fire("viewreset"),n&&this.fire("load")},_moveStart:function(t,e){return t&&this.fire("zoomstart"),e||this.fire("movestart"),this},_move:function(t,e,i,n){e===void 0&&(e=this._zoom);var r=this._zoom!==e;return this._zoom=e,this._lastCenter=t,this._pixelOrigin=this._getNewPixelOrigin(t),n?i&&i.pinch&&this.fire("zoom",i):((r||i&&i.pinch)&&this.fire("zoom",i),this.fire("move",i)),this},_moveEnd:function(t){return t&&this.fire("zoomend"),this.fire("moveend")},_stop:function(){return Lt(this._flyToFrame),this._panAnim&&this._panAnim.stop(),this},_rawPanBy:function(t){st(this._mapPane,this._getMapPanePos().subtract(t))},_getZoomSpan:function(){return this.getMaxZoom()-this.getMinZoom()},_panInsideMaxBounds:function(){this._enforcingBounds||this.panInsideBounds(this.options.maxBounds)},_checkIfLoaded:function(){if(!this._loaded)throw new Error("Set map center and zoom first.")},_initEvents:function(t){this._targets={},this._targets[E(this._container)]=this;var e=t?X:I;e(this._container,"click dblclick mousedown mouseup mouseover mouseout mousemove contextmenu keypress keydown keyup",this._handleDOMEvent,this),this.options.trackResize&&e(window,"resize",this._onResize,this),z.any3d&&this.options.transform3DLimit&&(t?this.off:this.on).call(this,"moveend",this._onMoveEnd)},_onResize:function(){Lt(this._resizeRequest),this._resizeRequest=pt(function(){this.invalidateSize({debounceMoveend:!0})},this)},_onScroll:function(){this._container.scrollTop=0,this._container.scrollLeft=0},_onMoveEnd:function(){var t=this._getMapPanePos();Math.max(Math.abs(t.x),Math.abs(t.y))>=this.options.transform3DLimit&&this._resetView(this.getCenter(),this.getZoom())},_findEventTargets:function(t,e){for(var i=[],n,r=e==="mouseout"||e==="mouseover",a=t.target||t.srcElement,l=!1;a;){if(n=this._targets[E(a)],n&&(e==="click"||e==="preclick")&&this._draggableMoved(n)){l=!0;break}if(n&&n.listens(e,!0)&&(r&&!Oi(a,t)||(i.push(n),r))||a===this._container)break;a=a.parentNode}return!i.length&&!l&&!r&&this.listens(e,!0)&&(i=[this]),i},_isClickDisabled:function(t){for(;t&&t!==this._container;){if(t._leaflet_disable_click)return!0;t=t.parentNode}},_handleDOMEvent:function(t){var e=t.target||t.srcElement;if(!(!this._loaded||e._leaflet_disable_events||t.type==="click"&&this._isClickDisabled(e))){var i=t.type;i==="mousedown"&&Mi(e),this._fireDOMEvent(t,i)}},_mouseEvents:["click","dblclick","mouseover","mouseout","contextmenu"],_fireDOMEvent:function(t,e,i){if(t.type==="click"){var n=y({},t);n.type="preclick",this._fireDOMEvent(n,n.type,i)}var r=this._findEventTargets(t,e);if(i){for(var a=[],l=0;l<i.length;l++)i[l].listens(e,!0)&&a.push(i[l]);r=a.concat(r)}if(r.length){e==="contextmenu"&&_t(t);var f=r[0],p={originalEvent:t};if(t.type!=="keypress"&&t.type!=="keydown"&&t.type!=="keyup"){var P=f.getLatLng&&(!f._radius||f._radius<=10);p.containerPoint=P?this.latLngToContainerPoint(f.getLatLng()):this.mouseEventToContainerPoint(t),p.layerPoint=this.containerPointToLayerPoint(p.containerPoint),p.latlng=P?f.getLatLng():this.layerPointToLatLng(p.layerPoint)}for(l=0;l<r.length;l++)if(r[l].fire(e,p,!0),p.originalEvent._stopped||r[l].options.bubblingMouseEvents===!1&&ne(this._mouseEvents,e)!==-1)return}},_draggableMoved:function(t){return t=t.dragging&&t.dragging.enabled()?t:this,t.dragging&&t.dragging.moved()||this.boxZoom&&this.boxZoom.moved()},_clearHandlers:function(){for(var t=0,e=this._handlers.length;t<e;t++)this._handlers[t].disable()},whenReady:function(t,e){return this._loaded?t.call(e||this,{target:this}):this.on("load",t,e),this},_getMapPanePos:function(){return ue(this._mapPane)||new B(0,0)},_moved:function(){var t=this._getMapPanePos();return t&&!t.equals([0,0])},_getTopLeftPoint:function(t,e){var i=t&&e!==void 0?this._getNewPixelOrigin(t,e):this.getPixelOrigin();return i.subtract(this._getMapPanePos())},_getNewPixelOrigin:function(t,e){var i=this.getSize()._divideBy(2);return this.project(t,e)._subtract(i)._add(this._getMapPanePos())._round()},_latLngToNewLayerPoint:function(t,e,i){var n=this._getNewPixelOrigin(i,e);return this.project(t,e)._subtract(n)},_latLngBoundsToNewLayerBounds:function(t,e,i){var n=this._getNewPixelOrigin(i,e);return gt([this.project(t.getSouthWest(),e)._subtract(n),this.project(t.getNorthWest(),e)._subtract(n),this.project(t.getSouthEast(),e)._subtract(n),this.project(t.getNorthEast(),e)._subtract(n)])},_getCenterLayerPoint:function(){return this.containerPointToLayerPoint(this.getSize()._divideBy(2))},_getCenterOffset:function(t){return this.latLngToLayerPoint(t).subtract(this._getCenterLayerPoint())},_limitCenter:function(t,e,i){if(!i)return t;var n=this.project(t,e),r=this.getSize().divideBy(2),a=new Y(n.subtract(r),n.add(r)),l=this._getBoundsOffset(a,i,e);return Math.abs(l.x)<=1&&Math.abs(l.y)<=1?t:this.unproject(n.add(l),e)},_limitOffset:function(t,e){if(!e)return t;var i=this.getPixelBounds(),n=new Y(i.min.add(t),i.max.add(t));return t.add(this._getBoundsOffset(n,e))},_getBoundsOffset:function(t,e,i){var n=gt(this.project(e.getNorthEast(),i),this.project(e.getSouthWest(),i)),r=n.min.subtract(t.min),a=n.max.subtract(t.max),l=this._rebound(r.x,-a.x),f=this._rebound(r.y,-a.y);return new B(l,f)},_rebound:function(t,e){return t+e>0?Math.round(t-e)/2:Math.max(0,Math.ceil(t))-Math.max(0,Math.floor(e))},_limitZoom:function(t){var e=this.getMinZoom(),i=this.getMaxZoom(),n=z.any3d?this.options.zoomSnap:1;return n&&(t=Math.round(t/n)*n),Math.max(e,Math.min(i,t))},_onPanTransitionStep:function(){this.fire("move")},_onPanTransitionEnd:function(){rt(this._mapPane,"leaflet-pan-anim"),this.fire("moveend")},_tryAnimatedPan:function(t,e){var i=this._getCenterOffset(t)._trunc();return(e&&e.animate)!==!0&&!this.getSize().contains(i)?!1:(this.panBy(i,e),!0)},_createAnimProxy:function(){var t=this._proxy=W("div","leaflet-proxy leaflet-zoom-animated");this._panes.mapPane.appendChild(t),this.on("zoomanim",function(e){var i=wi,n=this._proxy.style[i];he(this._proxy,this.project(e.center,e.zoom),this.getZoomScale(e.zoom,1)),n===this._proxy.style[i]&&this._animatingZoom&&this._onZoomTransitionEnd()},this),this.on("load moveend",this._animMoveEnd,this),this._on("unload",this._destroyAnimProxy,this)},_destroyAnimProxy:function(){et(this._proxy),this.off("load moveend",this._animMoveEnd,this),delete this._proxy},_animMoveEnd:function(){var t=this.getCenter(),e=this.getZoom();he(this._proxy,this.project(t,e),this.getZoomScale(e,1))},_catchTransitionEnd:function(t){this._animatingZoom&&t.propertyName.indexOf("transform")>=0&&this._onZoomTransitionEnd()},_nothingToAnimate:function(){return!this._container.getElementsByClassName("leaflet-zoom-animated").length},_tryAnimatedZoom:function(t,e,i){if(this._animatingZoom)return!0;if(i=i||{},!this._zoomAnimated||i.animate===!1||this._nothingToAnimate()||Math.abs(e-this._zoom)>this.options.zoomAnimationThreshold)return!1;var n=this.getZoomScale(e),r=this._getCenterOffset(t)._divideBy(1-1/n);return i.animate!==!0&&!this.getSize().contains(r)?!1:(pt(function(){this._moveStart(!0,i.noMoveStart||!1)._animateZoom(t,e,!0)},this),!0)},_animateZoom:function(t,e,i,n){this._mapPane&&(i&&(this._animatingZoom=!0,this._animateToCenter=t,this._animateToZoom=e,Z(this._mapPane,"leaflet-zoom-anim")),this.fire("zoomanim",{center:t,zoom:e,noUpdate:n}),this._tempFireZoomEvent||(this._tempFireZoomEvent=this._zoom!==this._animateToZoom),this._move(this._animateToCenter,this._animateToZoom,void 0,!0),setTimeout(b(this._onZoomTransitionEnd,this),250))},_onZoomTransitionEnd:function(){this._animatingZoom&&(this._mapPane&&rt(this._mapPane,"leaflet-zoom-anim"),this._animatingZoom=!1,this._move(this._animateToCenter,this._animateToZoom,void 0,!0),this._tempFireZoomEvent&&this.fire("zoom"),delete this._tempFireZoomEvent,this.fire("move"),this._moveEnd(!0))}});function yo(t,e){return new V(t,e)}var Ft=Ot.extend({options:{position:"topright"},initialize:function(t){G(this,t)},getPosition:function(){return this.options.position},setPosition:function(t){var e=this._map;return e&&e.removeControl(this),this.options.position=t,e&&e.addControl(this),this},getContainer:function(){return this._container},addTo:function(t){this.remove(),this._map=t;var e=this._container=this.onAdd(t),i=this.getPosition(),n=t._controlCorners[i];return Z(e,"leaflet-control"),i.indexOf("bottom")!==-1?n.insertBefore(e,n.firstChild):n.appendChild(e),this._map.on("unload",this.remove,this),this},remove:function(){return this._map?(et(this._container),this.onRemove&&this.onRemove(this._map),this._map.off("unload",this.remove,this),this._map=null,this):this},_refocusOnMap:function(t){this._map&&t&&t.screenX>0&&t.screenY>0&&this._map.getContainer().focus()}}),Ze=function(t){return new Ft(t)};V.include({addControl:function(t){return t.addTo(this),this},removeControl:function(t){return t.remove(),this},_initControlPos:function(){var t=this._controlCorners={},e="leaflet-",i=this._controlContainer=W("div",e+"control-container",this._container);function n(r,a){var l=e+r+" "+e+a;t[r+a]=W("div",l,i)}n("top","left"),n("top","right"),n("bottom","left"),n("bottom","right")},_clearControlPos:function(){for(var t in this._controlCorners)et(this._controlCorners[t]);et(this._controlContainer),delete this._controlCorners,delete this._controlContainer}});var cn=Ft.extend({options:{collapsed:!0,position:"topright",autoZIndex:!0,hideSingleBase:!1,sortLayers:!1,sortFunction:function(t,e,i,n){return i<n?-1:n<i?1:0}},initialize:function(t,e,i){G(this,i),this._layerControlInputs=[],this._layers=[],this._lastZIndex=0,this._handlingClick=!1,this._preventClick=!1;for(var n in t)this._addLayer(t[n],n);for(n in e)this._addLayer(e[n],n,!0)},onAdd:function(t){this._initLayout(),this._update(),this._map=t,t.on("zoomend",this._checkDisabledLayers,this);for(var e=0;e<this._layers.length;e++)this._layers[e].layer.on("add remove",this._onLayerChange,this);return this._container},addTo:function(t){return Ft.prototype.addTo.call(this,t),this._expandIfNotCollapsed()},onRemove:function(){this._map.off("zoomend",this._checkDisabledLayers,this);for(var t=0;t<this._layers.length;t++)this._layers[t].layer.off("add remove",this._onLayerChange,this)},addBaseLayer:function(t,e){return this._addLayer(t,e),this._map?this._update():this},addOverlay:function(t,e){return this._addLayer(t,e,!0),this._map?this._update():this},removeLayer:function(t){t.off("add remove",this._onLayerChange,this);var e=this._getLayer(E(t));return e&&this._layers.splice(this._layers.indexOf(e),1),this._map?this._update():this},expand:function(){Z(this._container,"leaflet-control-layers-expanded"),this._section.style.height=null;var t=this._map.getSize().y-(this._container.offsetTop+50);return t<this._section.clientHeight?(Z(this._section,"leaflet-control-layers-scrollbar"),this._section.style.height=t+"px"):rt(this._section,"leaflet-control-layers-scrollbar"),this._checkDisabledLayers(),this},collapse:function(){return rt(this._container,"leaflet-control-layers-expanded"),this},_initLayout:function(){var t="leaflet-control-layers",e=this._container=W("div",t),i=this.options.collapsed;e.setAttribute("aria-haspopup",!0),Ie(e),Ai(e);var n=this._section=W("section",t+"-list");i&&(this._map.on("click",this.collapse,this),I(e,{mouseenter:this._expandSafely,mouseleave:this.collapse},this));var r=this._layersLink=W("a",t+"-toggle",e);r.href="#",r.title="Layers",r.setAttribute("role","button"),I(r,{keydown:function(a){a.keyCode===13&&this._expandSafely()},click:function(a){_t(a),this._expandSafely()}},this),i||this.expand(),this._baseLayersList=W("div",t+"-base",n),this._separator=W("div",t+"-separator",n),this._overlaysList=W("div",t+"-overlays",n),e.appendChild(n)},_getLayer:function(t){for(var e=0;e<this._layers.length;e++)if(this._layers[e]&&E(this._layers[e].layer)===t)return this._layers[e]},_addLayer:function(t,e,i){this._map&&t.on("add remove",this._onLayerChange,this),this._layers.push({layer:t,name:e,overlay:i}),this.options.sortLayers&&this._layers.sort(b(function(n,r){return this.options.sortFunction(n.layer,r.layer,n.name,r.name)},this)),this.options.autoZIndex&&t.setZIndex&&(this._lastZIndex++,t.setZIndex(this._lastZIndex)),this._expandIfNotCollapsed()},_update:function(){if(!this._container)return this;$e(this._baseLayersList),$e(this._overlaysList),this._layerControlInputs=[];var t,e,i,n,r=0;for(i=0;i<this._layers.length;i++)n=this._layers[i],this._addItem(n),e=e||n.overlay,t=t||!n.overlay,r+=n.overlay?0:1;return this.options.hideSingleBase&&(t=t&&r>1,this._baseLayersList.style.display=t?"":"none"),this._separator.style.display=e&&t?"":"none",this},_onLayerChange:function(t){this._handlingClick||this._update();var e=this._getLayer(E(t.target)),i=e.overlay?t.type==="add"?"overlayadd":"overlayremove":t.type==="add"?"baselayerchange":null;i&&this._map.fire(i,e)},_createRadioElement:function(t,e){var i='<input type="radio" class="leaflet-control-layers-selector" name="'+t+'"'+(e?' checked="checked"':"")+"/>",n=document.createElement("div");return n.innerHTML=i,n.firstChild},_addItem:function(t){var e=document.createElement("label"),i=this._map.hasLayer(t.layer),n;t.overlay?(n=document.createElement("input"),n.type="checkbox",n.className="leaflet-control-layers-selector",n.defaultChecked=i):n=this._createRadioElement("leaflet-base-layers_"+E(this),i),this._layerControlInputs.push(n),n.layerId=E(t.layer),I(n,"click",this._onInputClick,this);var r=document.createElement("span");r.innerHTML=" "+t.name;var a=document.createElement("span");e.appendChild(a),a.appendChild(n),a.appendChild(r);var l=t.overlay?this._overlaysList:this._baseLayersList;return l.appendChild(e),this._checkDisabledLayers(),e},_onInputClick:function(){if(!this._preventClick){var t=this._layerControlInputs,e,i,n=[],r=[];this._handlingClick=!0;for(var a=t.length-1;a>=0;a--)e=t[a],i=this._getLayer(e.layerId).layer,e.checked?n.push(i):e.checked||r.push(i);for(a=0;a<r.length;a++)this._map.hasLayer(r[a])&&this._map.removeLayer(r[a]);for(a=0;a<n.length;a++)this._map.hasLayer(n[a])||this._map.addLayer(n[a]);this._handlingClick=!1,this._refocusOnMap()}},_checkDisabledLayers:function(){for(var t=this._layerControlInputs,e,i,n=this._map.getZoom(),r=t.length-1;r>=0;r--)e=t[r],i=this._getLayer(e.layerId).layer,e.disabled=i.options.minZoom!==void 0&&n<i.options.minZoom||i.options.maxZoom!==void 0&&n>i.options.maxZoom},_expandIfNotCollapsed:function(){return this._map&&!this.options.collapsed&&this.expand(),this},_expandSafely:function(){var t=this._section;this._preventClick=!0,I(t,"click",_t),this.expand();var e=this;setTimeout(function(){X(t,"click",_t),e._preventClick=!1})}}),xo=function(t,e,i){return new cn(t,e,i)},Ii=Ft.extend({options:{position:"topleft",zoomInText:'<span aria-hidden="true">+</span>',zoomInTitle:"Zoom in",zoomOutText:'<span aria-hidden="true">&#x2212;</span>',zoomOutTitle:"Zoom out"},onAdd:function(t){var e="leaflet-control-zoom",i=W("div",e+" leaflet-bar"),n=this.options;return this._zoomInButton=this._createButton(n.zoomInText,n.zoomInTitle,e+"-in",i,this._zoomIn),this._zoomOutButton=this._createButton(n.zoomOutText,n.zoomOutTitle,e+"-out",i,this._zoomOut),this._updateDisabled(),t.on("zoomend zoomlevelschange",this._updateDisabled,this),i},onRemove:function(t){t.off("zoomend zoomlevelschange",this._updateDisabled,this)},disable:function(){return this._disabled=!0,this._updateDisabled(),this},enable:function(){return this._disabled=!1,this._updateDisabled(),this},_zoomIn:function(t){!this._disabled&&this._map._zoom<this._map.getMaxZoom()&&this._map.zoomIn(this._map.options.zoomDelta*(t.shiftKey?3:1))},_zoomOut:function(t){!this._disabled&&this._map._zoom>this._map.getMinZoom()&&this._map.zoomOut(this._map.options.zoomDelta*(t.shiftKey?3:1))},_createButton:function(t,e,i,n,r){var a=W("a",i,n);return a.innerHTML=t,a.href="#",a.title=e,a.setAttribute("role","button"),a.setAttribute("aria-label",e),Ie(a),I(a,"click",ce),I(a,"click",r,this),I(a,"click",this._refocusOnMap,this),a},_updateDisabled:function(){var t=this._map,e="leaflet-disabled";rt(this._zoomInButton,e),rt(this._zoomOutButton,e),this._zoomInButton.setAttribute("aria-disabled","false"),this._zoomOutButton.setAttribute("aria-disabled","false"),(this._disabled||t._zoom===t.getMinZoom())&&(Z(this._zoomOutButton,e),this._zoomOutButton.setAttribute("aria-disabled","true")),(this._disabled||t._zoom===t.getMaxZoom())&&(Z(this._zoomInButton,e),this._zoomInButton.setAttribute("aria-disabled","true"))}});V.mergeOptions({zoomControl:!0}),V.addInitHook(function(){this.options.zoomControl&&(this.zoomControl=new Ii,this.addControl(this.zoomControl))});var wo=function(t){return new Ii(t)},fn=Ft.extend({options:{position:"bottomleft",maxWidth:100,metric:!0,imperial:!0},onAdd:function(t){var e="leaflet-control-scale",i=W("div",e),n=this.options;return this._addScales(n,e+"-line",i),t.on(n.updateWhenIdle?"moveend":"move",this._update,this),t.whenReady(this._update,this),i},onRemove:function(t){t.off(this.options.updateWhenIdle?"moveend":"move",this._update,this)},_addScales:function(t,e,i){t.metric&&(this._mScale=W("div",e,i)),t.imperial&&(this._iScale=W("div",e,i))},_update:function(){var t=this._map,e=t.getSize().y/2,i=t.distance(t.containerPointToLatLng([0,e]),t.containerPointToLatLng([this.options.maxWidth,e]));this._updateScales(i)},_updateScales:function(t){this.options.metric&&t&&this._updateMetric(t),this.options.imperial&&t&&this._updateImperial(t)},_updateMetric:function(t){var e=this._getRoundNum(t),i=e<1e3?e+" m":e/1e3+" km";this._updateScale(this._mScale,i,e/t)},_updateImperial:function(t){var e=t*3.2808399,i,n,r;e>5280?(i=e/5280,n=this._getRoundNum(i),this._updateScale(this._iScale,n+" mi",n/i)):(r=this._getRoundNum(e),this._updateScale(this._iScale,r+" ft",r/e))},_updateScale:function(t,e,i){t.style.width=Math.round(this.options.maxWidth*i)+"px",t.innerHTML=e},_getRoundNum:function(t){var e=Math.pow(10,(Math.floor(t)+"").length-1),i=t/e;return i=i>=10?10:i>=5?5:i>=3?3:i>=2?2:1,e*i}}),Po=function(t){return new fn(t)},Lo='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8" class="leaflet-attribution-flag"><path fill="#4C7BE1" d="M0 0h12v4H0z"/><path fill="#FFD500" d="M0 4h12v3H0z"/><path fill="#E0BC00" d="M0 7h12v1H0z"/></svg>',Zi=Ft.extend({options:{position:"bottomright",prefix:'<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">'+(z.inlineSvg?Lo+" ":"")+"Leaflet</a>"},initialize:function(t){G(this,t),this._attributions={}},onAdd:function(t){t.attributionControl=this,this._container=W("div","leaflet-control-attribution"),Ie(this._container);for(var e in t._layers)t._layers[e].getAttribution&&this.addAttribution(t._layers[e].getAttribution());return this._update(),t.on("layeradd",this._addAttribution,this),this._container},onRemove:function(t){t.off("layeradd",this._addAttribution,this)},_addAttribution:function(t){t.layer.getAttribution&&(this.addAttribution(t.layer.getAttribution()),t.layer.once("remove",function(){this.removeAttribution(t.layer.getAttribution())},this))},setPrefix:function(t){return this.options.prefix=t,this._update(),this},addAttribution:function(t){return t?(this._attributions[t]||(this._attributions[t]=0),this._attributions[t]++,this._update(),this):this},removeAttribution:function(t){return t?(this._attributions[t]&&(this._attributions[t]--,this._update()),this):this},_update:function(){if(this._map){var t=[];for(var e in this._attributions)this._attributions[e]&&t.push(e);var i=[];this.options.prefix&&i.push(this.options.prefix),t.length&&i.push(t.join(", ")),this._container.innerHTML=i.join(' <span aria-hidden="true">|</span> ')}}});V.mergeOptions({attributionControl:!0}),V.addInitHook(function(){this.options.attributionControl&&new Zi().addTo(this)});var bo=function(t){return new Zi(t)};Ft.Layers=cn,Ft.Zoom=Ii,Ft.Scale=fn,Ft.Attribution=Zi,Ze.layers=xo,Ze.zoom=wo,Ze.scale=Po,Ze.attribution=bo;var jt=Ot.extend({initialize:function(t){this._map=t},enable:function(){return this._enabled?this:(this._enabled=!0,this.addHooks(),this)},disable:function(){return this._enabled?(this._enabled=!1,this.removeHooks(),this):this},enabled:function(){return!!this._enabled}});jt.addTo=function(t,e){return t.addHandler(e,this),this};var To={Events:xt},dn=z.touch?"touchstart mousedown":"mousedown",ee=oe.extend({options:{clickTolerance:3},initialize:function(t,e,i,n){G(this,n),this._element=t,this._dragStartTarget=e||t,this._preventOutline=i},enable:function(){this._enabled||(I(this._dragStartTarget,dn,this._onDown,this),this._enabled=!0)},disable:function(){this._enabled&&(ee._dragging===this&&this.finishDrag(!0),X(this._dragStartTarget,dn,this._onDown,this),this._enabled=!1,this._moved=!1)},_onDown:function(t){if(this._enabled&&(this._moved=!1,!Pi(this._element,"leaflet-zoom-anim"))){if(t.touches&&t.touches.length!==1){ee._dragging===this&&this.finishDrag();return}if(!(ee._dragging||t.shiftKey||t.which!==1&&t.button!==1&&!t.touches)&&(ee._dragging=this,this._preventOutline&&Mi(this._element),Ti(),Be(),!this._moving)){this.fire("down");var e=t.touches?t.touches[0]:t,i=rn(this._element);this._startPoint=new B(e.clientX,e.clientY),this._startPos=ue(this._element),this._parentScale=Ci(i);var n=t.type==="mousedown";I(document,n?"mousemove":"touchmove",this._onMove,this),I(document,n?"mouseup":"touchend touchcancel",this._onUp,this)}}},_onMove:function(t){if(this._enabled){if(t.touches&&t.touches.length>1){this._moved=!0;return}var e=t.touches&&t.touches.length===1?t.touches[0]:t,i=new B(e.clientX,e.clientY)._subtract(this._startPoint);!i.x&&!i.y||Math.abs(i.x)+Math.abs(i.y)<this.options.clickTolerance||(i.x/=this._parentScale.x,i.y/=this._parentScale.y,_t(t),this._moved||(this.fire("dragstart"),this._moved=!0,Z(document.body,"leaflet-dragging"),this._lastTarget=t.target||t.srcElement,window.SVGElementInstance&&this._lastTarget instanceof window.SVGElementInstance&&(this._lastTarget=this._lastTarget.correspondingUseElement),Z(this._lastTarget,"leaflet-drag-target")),this._newPos=this._startPos.add(i),this._moving=!0,this._lastEvent=t,this._updatePosition())}},_updatePosition:function(){var t={originalEvent:this._lastEvent};this.fire("predrag",t),st(this._element,this._newPos),this.fire("drag",t)},_onUp:function(){this._enabled&&this.finishDrag()},finishDrag:function(t){rt(document.body,"leaflet-dragging"),this._lastTarget&&(rt(this._lastTarget,"leaflet-drag-target"),this._lastTarget=null),X(document,"mousemove touchmove",this._onMove,this),X(document,"mouseup touchend touchcancel",this._onUp,this),Si(),Ae();var e=this._moved&&this._moving;this._moving=!1,ee._dragging=!1,e&&this.fire("dragend",{noInertia:t,distance:this._newPos.distanceTo(this._startPos)})}});function pn(t,e,i){var n,r=[1,4,2,8],a,l,f,p,P,k,A,R;for(a=0,k=t.length;a<k;a++)t[a]._code=fe(t[a],e);for(f=0;f<4;f++){for(A=r[f],n=[],a=0,k=t.length,l=k-1;a<k;l=a++)p=t[a],P=t[l],p._code&A?P._code&A||(R=ni(P,p,A,e,i),R._code=fe(R,e),n.push(R)):(P._code&A&&(R=ni(P,p,A,e,i),R._code=fe(R,e),n.push(R)),n.push(p));t=n}return t}function _n(t,e){var i,n,r,a,l,f,p,P,k;if(!t||t.length===0)throw new Error("latlngs not passed");zt(t)||(console.warn("latlngs are not flat! Only the first ring will be used"),t=t[0]);var A=D([0,0]),R=it(t),wt=R.getNorthWest().distanceTo(R.getSouthWest())*R.getNorthEast().distanceTo(R.getNorthWest());wt<1700&&(A=Fi(t));var dt=t.length,Et=[];for(i=0;i<dt;i++){var bt=D(t[i]);Et.push(e.project(D([bt.lat-A.lat,bt.lng-A.lng])))}for(f=p=P=0,i=0,n=dt-1;i<dt;n=i++)r=Et[i],a=Et[n],l=r.y*a.x-a.y*r.x,p+=(r.x+a.x)*l,P+=(r.y+a.y)*l,f+=l*3;f===0?k=Et[0]:k=[p/f,P/f];var Le=e.unproject(O(k));return D([Le.lat+A.lat,Le.lng+A.lng])}function Fi(t){for(var e=0,i=0,n=0,r=0;r<t.length;r++){var a=D(t[r]);e+=a.lat,i+=a.lng,n++}return D([e/n,i/n])}var So={__proto__:null,clipPolygon:pn,polygonCenter:_n,centroid:Fi};function mn(t,e){if(!e||!t.length)return t.slice();var i=e*e;return t=Co(t,i),t=Mo(t,i),t}function gn(t,e,i){return Math.sqrt(Fe(t,e,i,!0))}function ko(t,e,i){return Fe(t,e,i)}function Mo(t,e){var i=t.length,n=typeof Uint8Array<"u"?Uint8Array:Array,r=new n(i);r[0]=r[i-1]=1,Ri(t,r,e,0,i-1);var a,l=[];for(a=0;a<i;a++)r[a]&&l.push(t[a]);return l}function Ri(t,e,i,n,r){var a=0,l,f,p;for(f=n+1;f<=r-1;f++)p=Fe(t[f],t[n],t[r],!0),p>a&&(l=f,a=p);a>i&&(e[l]=1,Ri(t,e,i,n,l),Ri(t,e,i,l,r))}function Co(t,e){for(var i=[t[0]],n=1,r=0,a=t.length;n<a;n++)zo(t[n],t[r])>e&&(i.push(t[n]),r=n);return r<a-1&&i.push(t[a-1]),i}var vn;function yn(t,e,i,n,r){var a=n?vn:fe(t,i),l=fe(e,i),f,p,P;for(vn=l;;){if(!(a|l))return[t,e];if(a&l)return!1;f=a||l,p=ni(t,e,f,i,r),P=fe(p,i),f===a?(t=p,a=P):(e=p,l=P)}}function ni(t,e,i,n,r){var a=e.x-t.x,l=e.y-t.y,f=n.min,p=n.max,P,k;return i&8?(P=t.x+a*(p.y-t.y)/l,k=p.y):i&4?(P=t.x+a*(f.y-t.y)/l,k=f.y):i&2?(P=p.x,k=t.y+l*(p.x-t.x)/a):i&1&&(P=f.x,k=t.y+l*(f.x-t.x)/a),new B(P,k,r)}function fe(t,e){var i=0;return t.x<e.min.x?i|=1:t.x>e.max.x&&(i|=2),t.y<e.min.y?i|=4:t.y>e.max.y&&(i|=8),i}function zo(t,e){var i=e.x-t.x,n=e.y-t.y;return i*i+n*n}function Fe(t,e,i,n){var r=e.x,a=e.y,l=i.x-r,f=i.y-a,p=l*l+f*f,P;return p>0&&(P=((t.x-r)*l+(t.y-a)*f)/p,P>1?(r=i.x,a=i.y):P>0&&(r+=l*P,a+=f*P)),l=t.x-r,f=t.y-a,n?l*l+f*f:new B(r,a)}function zt(t){return!ot(t[0])||typeof t[0][0]!="object"&&typeof t[0][0]<"u"}function xn(t){return console.warn("Deprecated use of _flat, please use L.LineUtil.isFlat instead."),zt(t)}function wn(t,e){var i,n,r,a,l,f,p,P;if(!t||t.length===0)throw new Error("latlngs not passed");zt(t)||(console.warn("latlngs are not flat! Only the first ring will be used"),t=t[0]);var k=D([0,0]),A=it(t),R=A.getNorthWest().distanceTo(A.getSouthWest())*A.getNorthEast().distanceTo(A.getNorthWest());R<1700&&(k=Fi(t));var wt=t.length,dt=[];for(i=0;i<wt;i++){var Et=D(t[i]);dt.push(e.project(D([Et.lat-k.lat,Et.lng-k.lng])))}for(i=0,n=0;i<wt-1;i++)n+=dt[i].distanceTo(dt[i+1])/2;if(n===0)P=dt[0];else for(i=0,a=0;i<wt-1;i++)if(l=dt[i],f=dt[i+1],r=l.distanceTo(f),a+=r,a>n){p=(a-n)/r,P=[f.x-p*(f.x-l.x),f.y-p*(f.y-l.y)];break}var bt=e.unproject(O(P));return D([bt.lat+k.lat,bt.lng+k.lng])}var Eo={__proto__:null,simplify:mn,pointToSegmentDistance:gn,closestPointOnSegment:ko,clipSegment:yn,_getEdgeIntersection:ni,_getBitCode:fe,_sqClosestPointOnSegment:Fe,isFlat:zt,_flat:xn,polylineCenter:wn},Di={project:function(t){return new B(t.lng,t.lat)},unproject:function(t){return new q(t.y,t.x)},bounds:new Y([-180,-90],[180,90])},Ni={R:6378137,R_MINOR:6356752314245179e-9,bounds:new Y([-2003750834279e-5,-1549657073972e-5],[2003750834279e-5,1876465623138e-5]),project:function(t){var e=Math.PI/180,i=this.R,n=t.lat*e,r=this.R_MINOR/i,a=Math.sqrt(1-r*r),l=a*Math.sin(n),f=Math.tan(Math.PI/4-n/2)/Math.pow((1-l)/(1+l),a/2);return n=-i*Math.log(Math.max(f,1e-10)),new B(t.lng*e*i,n)},unproject:function(t){for(var e=180/Math.PI,i=this.R,n=this.R_MINOR/i,r=Math.sqrt(1-n*n),a=Math.exp(-t.y/i),l=Math.PI/2-2*Math.atan(a),f=0,p=.1,P;f<15&&Math.abs(p)>1e-7;f++)P=r*Math.sin(l),P=Math.pow((1-P)/(1+P),r/2),p=Math.PI/2-2*Math.atan(a*P)-l,l+=p;return new q(l*e,t.x*e/i)}},Bo={__proto__:null,LonLat:Di,Mercator:Ni,SphericalMercator:Se},Ao=y({},Nt,{code:"EPSG:3395",projection:Ni,transformation:(function(){var t=.5/(Math.PI*Ni.R);return re(t,.5,-t,.5)})()}),Pn=y({},Nt,{code:"EPSG:4326",projection:Di,transformation:re(1/180,1,-1/180,.5)}),Oo=y({},It,{projection:Di,transformation:re(1,0,-1,0),scale:function(t){return Math.pow(2,t)},zoom:function(t){return Math.log(t)/Math.LN2},distance:function(t,e){var i=e.lng-t.lng,n=e.lat-t.lat;return Math.sqrt(i*i+n*n)},infinite:!0});It.Earth=Nt,It.EPSG3395=Ao,It.EPSG3857=kt,It.EPSG900913=Ke,It.EPSG4326=Pn,It.Simple=Oo;var Rt=oe.extend({options:{pane:"overlayPane",attribution:null,bubblingMouseEvents:!0},addTo:function(t){return t.addLayer(this),this},remove:function(){return this.removeFrom(this._map||this._mapToAdd)},removeFrom:function(t){return t&&t.removeLayer(this),this},getPane:function(t){return this._map.getPane(t?this.options[t]||t:this.options.pane)},addInteractiveTarget:function(t){return this._map._targets[E(t)]=this,this},removeInteractiveTarget:function(t){return delete this._map._targets[E(t)],this},getAttribution:function(){return this.options.attribution},_layerAdd:function(t){var e=t.target;if(e.hasLayer(this)){if(this._map=e,this._zoomAnimated=e._zoomAnimated,this.getEvents){var i=this.getEvents();e.on(i,this),this.once("remove",function(){e.off(i,this)},this)}this.onAdd(e),this.fire("add"),e.fire("layeradd",{layer:this})}}});V.include({addLayer:function(t){if(!t._layerAdd)throw new Error("The provided object is not a Layer.");var e=E(t);return this._layers[e]?this:(this._layers[e]=t,t._mapToAdd=this,t.beforeAdd&&t.beforeAdd(this),this.whenReady(t._layerAdd,t),this)},removeLayer:function(t){var e=E(t);return this._layers[e]?(this._loaded&&t.onRemove(this),delete this._layers[e],this._loaded&&(this.fire("layerremove",{layer:t}),t.fire("remove")),t._map=t._mapToAdd=null,this):this},hasLayer:function(t){return E(t)in this._layers},eachLayer:function(t,e){for(var i in this._layers)t.call(e,this._layers[i]);return this},_addLayers:function(t){t=t?ot(t)?t:[t]:[];for(var e=0,i=t.length;e<i;e++)this.addLayer(t[e])},_addZoomLimit:function(t){(!isNaN(t.options.maxZoom)||!isNaN(t.options.minZoom))&&(this._zoomBoundLayers[E(t)]=t,this._updateZoomLevels())},_removeZoomLimit:function(t){var e=E(t);this._zoomBoundLayers[e]&&(delete this._zoomBoundLayers[e],this._updateZoomLevels())},_updateZoomLevels:function(){var t=1/0,e=-1/0,i=this._getZoomSpan();for(var n in this._zoomBoundLayers){var r=this._zoomBoundLayers[n].options;t=r.minZoom===void 0?t:Math.min(t,r.minZoom),e=r.maxZoom===void 0?e:Math.max(e,r.maxZoom)}this._layersMaxZoom=e===-1/0?void 0:e,this._layersMinZoom=t===1/0?void 0:t,i!==this._getZoomSpan()&&this.fire("zoomlevelschange"),this.options.maxZoom===void 0&&this._layersMaxZoom&&this.getZoom()>this._layersMaxZoom&&this.setZoom(this._layersMaxZoom),this.options.minZoom===void 0&&this._layersMinZoom&&this.getZoom()<this._layersMinZoom&&this.setZoom(this._layersMinZoom)}});var ve=Rt.extend({initialize:function(t,e){G(this,e),this._layers={};var i,n;if(t)for(i=0,n=t.length;i<n;i++)this.addLayer(t[i])},addLayer:function(t){var e=this.getLayerId(t);return this._layers[e]=t,this._map&&this._map.addLayer(t),this},removeLayer:function(t){var e=t in this._layers?t:this.getLayerId(t);return this._map&&this._layers[e]&&this._map.removeLayer(this._layers[e]),delete this._layers[e],this},hasLayer:function(t){var e=typeof t=="number"?t:this.getLayerId(t);return e in this._layers},clearLayers:function(){return this.eachLayer(this.removeLayer,this)},invoke:function(t){var e=Array.prototype.slice.call(arguments,1),i,n;for(i in this._layers)n=this._layers[i],n[t]&&n[t].apply(n,e);return this},onAdd:function(t){this.eachLayer(t.addLayer,t)},onRemove:function(t){this.eachLayer(t.removeLayer,t)},eachLayer:function(t,e){for(var i in this._layers)t.call(e,this._layers[i]);return this},getLayer:function(t){return this._layers[t]},getLayers:function(){var t=[];return this.eachLayer(t.push,t),t},setZIndex:function(t){return this.invoke("setZIndex",t)},getLayerId:function(t){return E(t)}}),Io=function(t,e){return new ve(t,e)},qt=ve.extend({addLayer:function(t){return this.hasLayer(t)?this:(t.addEventParent(this),ve.prototype.addLayer.call(this,t),this.fire("layeradd",{layer:t}))},removeLayer:function(t){return this.hasLayer(t)?(t in this._layers&&(t=this._layers[t]),t.removeEventParent(this),ve.prototype.removeLayer.call(this,t),this.fire("layerremove",{layer:t})):this},setStyle:function(t){return this.invoke("setStyle",t)},bringToFront:function(){return this.invoke("bringToFront")},bringToBack:function(){return this.invoke("bringToBack")},getBounds:function(){var t=new vt;for(var e in this._layers){var i=this._layers[e];t.extend(i.getBounds?i.getBounds():i.getLatLng())}return t}}),Zo=function(t,e){return new qt(t,e)},ye=Ot.extend({options:{popupAnchor:[0,0],tooltipAnchor:[0,0],crossOrigin:!1},initialize:function(t){G(this,t)},createIcon:function(t){return this._createIcon("icon",t)},createShadow:function(t){return this._createIcon("shadow",t)},_createIcon:function(t,e){var i=this._getIconUrl(t);if(!i){if(t==="icon")throw new Error("iconUrl not set in Icon options (see the docs).");return null}var n=this._createImg(i,e&&e.tagName==="IMG"?e:null);return this._setIconStyles(n,t),(this.options.crossOrigin||this.options.crossOrigin==="")&&(n.crossOrigin=this.options.crossOrigin===!0?"":this.options.crossOrigin),n},_setIconStyles:function(t,e){var i=this.options,n=i[e+"Size"];typeof n=="number"&&(n=[n,n]);var r=O(n),a=O(e==="shadow"&&i.shadowAnchor||i.iconAnchor||r&&r.divideBy(2,!0));t.className="leaflet-marker-"+e+" "+(i.className||""),a&&(t.style.marginLeft=-a.x+"px",t.style.marginTop=-a.y+"px"),r&&(t.style.width=r.x+"px",t.style.height=r.y+"px")},_createImg:function(t,e){return e=e||document.createElement("img"),e.src=t,e},_getIconUrl:function(t){return z.retina&&this.options[t+"RetinaUrl"]||this.options[t+"Url"]}});function Fo(t){return new ye(t)}var Re=ye.extend({options:{iconUrl:"marker-icon.png",iconRetinaUrl:"marker-icon-2x.png",shadowUrl:"marker-shadow.png",iconSize:[25,41],iconAnchor:[12,41],popupAnchor:[1,-34],tooltipAnchor:[16,-28],shadowSize:[41,41]},_getIconUrl:function(t){return typeof Re.imagePath!="string"&&(Re.imagePath=this._detectIconPath()),(this.options.imagePath||Re.imagePath)+ye.prototype._getIconUrl.call(this,t)},_stripUrl:function(t){var e=function(i,n,r){var a=n.exec(i);return a&&a[r]};return t=e(t,/^url\((['"])?(.+)\1\)$/,2),t&&e(t,/^(.*)marker-icon\.png$/,1)},_detectIconPath:function(){var t=W("div","leaflet-default-icon-path",document.body),e=Ee(t,"background-image")||Ee(t,"backgroundImage");if(document.body.removeChild(t),e=this._stripUrl(e),e)return e;var i=document.querySelector('link[href$="leaflet.css"]');return i?i.href.substring(0,i.href.length-11-1):""}}),Ln=jt.extend({initialize:function(t){this._marker=t},addHooks:function(){var t=this._marker._icon;this._draggable||(this._draggable=new ee(t,t,!0)),this._draggable.on({dragstart:this._onDragStart,predrag:this._onPreDrag,drag:this._onDrag,dragend:this._onDragEnd},this).enable(),Z(t,"leaflet-marker-draggable")},removeHooks:function(){this._draggable.off({dragstart:this._onDragStart,predrag:this._onPreDrag,drag:this._onDrag,dragend:this._onDragEnd},this).disable(),this._marker._icon&&rt(this._marker._icon,"leaflet-marker-draggable")},moved:function(){return this._draggable&&this._draggable._moved},_adjustPan:function(t){var e=this._marker,i=e._map,n=this._marker.options.autoPanSpeed,r=this._marker.options.autoPanPadding,a=ue(e._icon),l=i.getPixelBounds(),f=i.getPixelOrigin(),p=gt(l.min._subtract(f).add(r),l.max._subtract(f).subtract(r));if(!p.contains(a)){var P=O((Math.max(p.max.x,a.x)-p.max.x)/(l.max.x-p.max.x)-(Math.min(p.min.x,a.x)-p.min.x)/(l.min.x-p.min.x),(Math.max(p.max.y,a.y)-p.max.y)/(l.max.y-p.max.y)-(Math.min(p.min.y,a.y)-p.min.y)/(l.min.y-p.min.y)).multiplyBy(n);i.panBy(P,{animate:!1}),this._draggable._newPos._add(P),this._draggable._startPos._add(P),st(e._icon,this._draggable._newPos),this._onDrag(t),this._panRequest=pt(this._adjustPan.bind(this,t))}},_onDragStart:function(){this._oldLatLng=this._marker.getLatLng(),this._marker.closePopup&&this._marker.closePopup(),this._marker.fire("movestart").fire("dragstart")},_onPreDrag:function(t){this._marker.options.autoPan&&(Lt(this._panRequest),this._panRequest=pt(this._adjustPan.bind(this,t)))},_onDrag:function(t){var e=this._marker,i=e._shadow,n=ue(e._icon),r=e._map.layerPointToLatLng(n);i&&st(i,n),e._latlng=r,t.latlng=r,t.oldLatLng=this._oldLatLng,e.fire("move",t).fire("drag",t)},_onDragEnd:function(t){Lt(this._panRequest),delete this._oldLatLng,this._marker.fire("moveend").fire("dragend",t)}}),oi=Rt.extend({options:{icon:new Re,interactive:!0,keyboard:!0,title:"",alt:"Marker",zIndexOffset:0,opacity:1,riseOnHover:!1,riseOffset:250,pane:"markerPane",shadowPane:"shadowPane",bubblingMouseEvents:!1,autoPanOnFocus:!0,draggable:!1,autoPan:!1,autoPanPadding:[50,50],autoPanSpeed:10},initialize:function(t,e){G(this,e),this._latlng=D(t)},onAdd:function(t){this._zoomAnimated=this._zoomAnimated&&t.options.markerZoomAnimation,this._zoomAnimated&&t.on("zoomanim",this._animateZoom,this),this._initIcon(),this.update()},onRemove:function(t){this.dragging&&this.dragging.enabled()&&(this.options.draggable=!0,this.dragging.removeHooks()),delete this.dragging,this._zoomAnimated&&t.off("zoomanim",this._animateZoom,this),this._removeIcon(),this._removeShadow()},getEvents:function(){return{zoom:this.update,viewreset:this.update}},getLatLng:function(){return this._latlng},setLatLng:function(t){var e=this._latlng;return this._latlng=D(t),this.update(),this.fire("move",{oldLatLng:e,latlng:this._latlng})},setZIndexOffset:function(t){return this.options.zIndexOffset=t,this.update()},getIcon:function(){return this.options.icon},setIcon:function(t){return this.options.icon=t,this._map&&(this._initIcon(),this.update()),this._popup&&this.bindPopup(this._popup,this._popup.options),this},getElement:function(){return this._icon},update:function(){if(this._icon&&this._map){var t=this._map.latLngToLayerPoint(this._latlng).round();this._setPos(t)}return this},_initIcon:function(){var t=this.options,e="leaflet-zoom-"+(this._zoomAnimated?"animated":"hide"),i=t.icon.createIcon(this._icon),n=!1;i!==this._icon&&(this._icon&&this._removeIcon(),n=!0,t.title&&(i.title=t.title),i.tagName==="IMG"&&(i.alt=t.alt||"")),Z(i,e),t.keyboard&&(i.tabIndex="0",i.setAttribute("role","button")),this._icon=i,t.riseOnHover&&this.on({mouseover:this._bringToFront,mouseout:this._resetZIndex}),this.options.autoPanOnFocus&&I(i,"focus",this._panOnFocus,this);var r=t.icon.createShadow(this._shadow),a=!1;r!==this._shadow&&(this._removeShadow(),a=!0),r&&(Z(r,e),r.alt=""),this._shadow=r,t.opacity<1&&this._updateOpacity(),n&&this.getPane().appendChild(this._icon),this._initInteraction(),r&&a&&this.getPane(t.shadowPane).appendChild(this._shadow)},_removeIcon:function(){this.options.riseOnHover&&this.off({mouseover:this._bringToFront,mouseout:this._resetZIndex}),this.options.autoPanOnFocus&&X(this._icon,"focus",this._panOnFocus,this),et(this._icon),this.removeInteractiveTarget(this._icon),this._icon=null},_removeShadow:function(){this._shadow&&et(this._shadow),this._shadow=null},_setPos:function(t){this._icon&&st(this._icon,t),this._shadow&&st(this._shadow,t),this._zIndex=t.y+this.options.zIndexOffset,this._resetZIndex()},_updateZIndex:function(t){this._icon&&(this._icon.style.zIndex=this._zIndex+t)},_animateZoom:function(t){var e=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center).round();this._setPos(e)},_initInteraction:function(){if(this.options.interactive&&(Z(this._icon,"leaflet-interactive"),this.addInteractiveTarget(this._icon),Ln)){var t=this.options.draggable;this.dragging&&(t=this.dragging.enabled(),this.dragging.disable()),this.dragging=new Ln(this),t&&this.dragging.enable()}},setOpacity:function(t){return this.options.opacity=t,this._map&&this._updateOpacity(),this},_updateOpacity:function(){var t=this.options.opacity;this._icon&&Ct(this._icon,t),this._shadow&&Ct(this._shadow,t)},_bringToFront:function(){this._updateZIndex(this.options.riseOffset)},_resetZIndex:function(){this._updateZIndex(0)},_panOnFocus:function(){var t=this._map;if(t){var e=this.options.icon.options,i=e.iconSize?O(e.iconSize):O(0,0),n=e.iconAnchor?O(e.iconAnchor):O(0,0);t.panInside(this._latlng,{paddingTopLeft:n,paddingBottomRight:i.subtract(n)})}},_getPopupAnchor:function(){return this.options.icon.options.popupAnchor},_getTooltipAnchor:function(){return this.options.icon.options.tooltipAnchor}});function Ro(t,e){return new oi(t,e)}var ie=Rt.extend({options:{stroke:!0,color:"#3388ff",weight:3,opacity:1,lineCap:"round",lineJoin:"round",dashArray:null,dashOffset:null,fill:!1,fillColor:null,fillOpacity:.2,fillRule:"evenodd",interactive:!0,bubblingMouseEvents:!0},beforeAdd:function(t){this._renderer=t.getRenderer(this)},onAdd:function(){this._renderer._initPath(this),this._reset(),this._renderer._addPath(this)},onRemove:function(){this._renderer._removePath(this)},redraw:function(){return this._map&&this._renderer._updatePath(this),this},setStyle:function(t){return G(this,t),this._renderer&&(this._renderer._updateStyle(this),this.options.stroke&&t&&Object.prototype.hasOwnProperty.call(t,"weight")&&this._updateBounds()),this},bringToFront:function(){return this._renderer&&this._renderer._bringToFront(this),this},bringToBack:function(){return this._renderer&&this._renderer._bringToBack(this),this},getElement:function(){return this._path},_reset:function(){this._project(),this._update()},_clickTolerance:function(){return(this.options.stroke?this.options.weight/2:0)+(this._renderer.options.tolerance||0)}}),ri=ie.extend({options:{fill:!0,radius:10},initialize:function(t,e){G(this,e),this._latlng=D(t),this._radius=this.options.radius},setLatLng:function(t){var e=this._latlng;return this._latlng=D(t),this.redraw(),this.fire("move",{oldLatLng:e,latlng:this._latlng})},getLatLng:function(){return this._latlng},setRadius:function(t){return this.options.radius=this._radius=t,this.redraw()},getRadius:function(){return this._radius},setStyle:function(t){var e=t&&t.radius||this._radius;return ie.prototype.setStyle.call(this,t),this.setRadius(e),this},_project:function(){this._point=this._map.latLngToLayerPoint(this._latlng),this._updateBounds()},_updateBounds:function(){var t=this._radius,e=this._radiusY||t,i=this._clickTolerance(),n=[t+i,e+i];this._pxBounds=new Y(this._point.subtract(n),this._point.add(n))},_update:function(){this._map&&this._updatePath()},_updatePath:function(){this._renderer._updateCircle(this)},_empty:function(){return this._radius&&!this._renderer._bounds.intersects(this._pxBounds)},_containsPoint:function(t){return t.distanceTo(this._point)<=this._radius+this._clickTolerance()}});function Do(t,e){return new ri(t,e)}var Vi=ri.extend({initialize:function(t,e,i){if(typeof e=="number"&&(e=y({},i,{radius:e})),G(this,e),this._latlng=D(t),isNaN(this.options.radius))throw new Error("Circle radius cannot be NaN");this._mRadius=this.options.radius},setRadius:function(t){return this._mRadius=t,this.redraw()},getRadius:function(){return this._mRadius},getBounds:function(){var t=[this._radius,this._radiusY||this._radius];return new vt(this._map.layerPointToLatLng(this._point.subtract(t)),this._map.layerPointToLatLng(this._point.add(t)))},setStyle:ie.prototype.setStyle,_project:function(){var t=this._latlng.lng,e=this._latlng.lat,i=this._map,n=i.options.crs;if(n.distance===Nt.distance){var r=Math.PI/180,a=this._mRadius/Nt.R/r,l=i.project([e+a,t]),f=i.project([e-a,t]),p=l.add(f).divideBy(2),P=i.unproject(p).lat,k=Math.acos((Math.cos(a*r)-Math.sin(e*r)*Math.sin(P*r))/(Math.cos(e*r)*Math.cos(P*r)))/r;(isNaN(k)||k===0)&&(k=a/Math.cos(Math.PI/180*e)),this._point=p.subtract(i.getPixelOrigin()),this._radius=isNaN(k)?0:p.x-i.project([P,t-k]).x,this._radiusY=p.y-l.y}else{var A=n.unproject(n.project(this._latlng).subtract([this._mRadius,0]));this._point=i.latLngToLayerPoint(this._latlng),this._radius=this._point.x-i.latLngToLayerPoint(A).x}this._updateBounds()}});function No(t,e,i){return new Vi(t,e,i)}var Kt=ie.extend({options:{smoothFactor:1,noClip:!1},initialize:function(t,e){G(this,e),this._setLatLngs(t)},getLatLngs:function(){return this._latlngs},setLatLngs:function(t){return this._setLatLngs(t),this.redraw()},isEmpty:function(){return!this._latlngs.length},closestLayerPoint:function(t){for(var e=1/0,i=null,n=Fe,r,a,l=0,f=this._parts.length;l<f;l++)for(var p=this._parts[l],P=1,k=p.length;P<k;P++){r=p[P-1],a=p[P];var A=n(t,r,a,!0);A<e&&(e=A,i=n(t,r,a))}return i&&(i.distance=Math.sqrt(e)),i},getCenter:function(){if(!this._map)throw new Error("Must add layer to map before using getCenter()");return wn(this._defaultShape(),this._map.options.crs)},getBounds:function(){return this._bounds},addLatLng:function(t,e){return e=e||this._defaultShape(),t=D(t),e.push(t),this._bounds.extend(t),this.redraw()},_setLatLngs:function(t){this._bounds=new vt,this._latlngs=this._convertLatLngs(t)},_defaultShape:function(){return zt(this._latlngs)?this._latlngs:this._latlngs[0]},_convertLatLngs:function(t){for(var e=[],i=zt(t),n=0,r=t.length;n<r;n++)i?(e[n]=D(t[n]),this._bounds.extend(e[n])):e[n]=this._convertLatLngs(t[n]);return e},_project:function(){var t=new Y;this._rings=[],this._projectLatlngs(this._latlngs,this._rings,t),this._bounds.isValid()&&t.isValid()&&(this._rawPxBounds=t,this._updateBounds())},_updateBounds:function(){var t=this._clickTolerance(),e=new B(t,t);this._rawPxBounds&&(this._pxBounds=new Y([this._rawPxBounds.min.subtract(e),this._rawPxBounds.max.add(e)]))},_projectLatlngs:function(t,e,i){var n=t[0]instanceof q,r=t.length,a,l;if(n){for(l=[],a=0;a<r;a++)l[a]=this._map.latLngToLayerPoint(t[a]),i.extend(l[a]);e.push(l)}else for(a=0;a<r;a++)this._projectLatlngs(t[a],e,i)},_clipPoints:function(){var t=this._renderer._bounds;if(this._parts=[],!(!this._pxBounds||!this._pxBounds.intersects(t))){if(this.options.noClip){this._parts=this._rings;return}var e=this._parts,i,n,r,a,l,f,p;for(i=0,r=0,a=this._rings.length;i<a;i++)for(p=this._rings[i],n=0,l=p.length;n<l-1;n++)f=yn(p[n],p[n+1],t,n,!0),f&&(e[r]=e[r]||[],e[r].push(f[0]),(f[1]!==p[n+1]||n===l-2)&&(e[r].push(f[1]),r++))}},_simplifyPoints:function(){for(var t=this._parts,e=this.options.smoothFactor,i=0,n=t.length;i<n;i++)t[i]=mn(t[i],e)},_update:function(){this._map&&(this._clipPoints(),this._simplifyPoints(),this._updatePath())},_updatePath:function(){this._renderer._updatePoly(this)},_containsPoint:function(t,e){var i,n,r,a,l,f,p=this._clickTolerance();if(!this._pxBounds||!this._pxBounds.contains(t))return!1;for(i=0,a=this._parts.length;i<a;i++)for(f=this._parts[i],n=0,l=f.length,r=l-1;n<l;r=n++)if(!(!e&&n===0)&&gn(t,f[r],f[n])<=p)return!0;return!1}});function Vo(t,e){return new Kt(t,e)}Kt._flat=xn;var xe=Kt.extend({options:{fill:!0},isEmpty:function(){return!this._latlngs.length||!this._latlngs[0].length},getCenter:function(){if(!this._map)throw new Error("Must add layer to map before using getCenter()");return _n(this._defaultShape(),this._map.options.crs)},_convertLatLngs:function(t){var e=Kt.prototype._convertLatLngs.call(this,t),i=e.length;return i>=2&&e[0]instanceof q&&e[0].equals(e[i-1])&&e.pop(),e},_setLatLngs:function(t){Kt.prototype._setLatLngs.call(this,t),zt(this._latlngs)&&(this._latlngs=[this._latlngs])},_defaultShape:function(){return zt(this._latlngs[0])?this._latlngs[0]:this._latlngs[0][0]},_clipPoints:function(){var t=this._renderer._bounds,e=this.options.weight,i=new B(e,e);if(t=new Y(t.min.subtract(i),t.max.add(i)),this._parts=[],!(!this._pxBounds||!this._pxBounds.intersects(t))){if(this.options.noClip){this._parts=this._rings;return}for(var n=0,r=this._rings.length,a;n<r;n++)a=pn(this._rings[n],t,!0),a.length&&this._parts.push(a)}},_updatePath:function(){this._renderer._updatePoly(this,!0)},_containsPoint:function(t){var e=!1,i,n,r,a,l,f,p,P;if(!this._pxBounds||!this._pxBounds.contains(t))return!1;for(a=0,p=this._parts.length;a<p;a++)for(i=this._parts[a],l=0,P=i.length,f=P-1;l<P;f=l++)n=i[l],r=i[f],n.y>t.y!=r.y>t.y&&t.x<(r.x-n.x)*(t.y-n.y)/(r.y-n.y)+n.x&&(e=!e);return e||Kt.prototype._containsPoint.call(this,t,!0)}});function Ho(t,e){return new xe(t,e)}var Jt=qt.extend({initialize:function(t,e){G(this,e),this._layers={},t&&this.addData(t)},addData:function(t){var e=ot(t)?t:t.features,i,n,r;if(e){for(i=0,n=e.length;i<n;i++)r=e[i],(r.geometries||r.geometry||r.features||r.coordinates)&&this.addData(r);return this}var a=this.options;if(a.filter&&!a.filter(t))return this;var l=si(t,a);return l?(l.feature=ui(t),l.defaultOptions=l.options,this.resetStyle(l),a.onEachFeature&&a.onEachFeature(t,l),this.addLayer(l)):this},resetStyle:function(t){return t===void 0?this.eachLayer(this.resetStyle,this):(t.options=y({},t.defaultOptions),this._setLayerStyle(t,this.options.style),this)},setStyle:function(t){return this.eachLayer(function(e){this._setLayerStyle(e,t)},this)},_setLayerStyle:function(t,e){t.setStyle&&(typeof e=="function"&&(e=e(t.feature)),t.setStyle(e))}});function si(t,e){var i=t.type==="Feature"?t.geometry:t,n=i?i.coordinates:null,r=[],a=e&&e.pointToLayer,l=e&&e.coordsToLatLng||Hi,f,p,P,k;if(!n&&!i)return null;switch(i.type){case"Point":return f=l(n),bn(a,t,f,e);case"MultiPoint":for(P=0,k=n.length;P<k;P++)f=l(n[P]),r.push(bn(a,t,f,e));return new qt(r);case"LineString":case"MultiLineString":return p=ai(n,i.type==="LineString"?0:1,l),new Kt(p,e);case"Polygon":case"MultiPolygon":return p=ai(n,i.type==="Polygon"?1:2,l),new xe(p,e);case"GeometryCollection":for(P=0,k=i.geometries.length;P<k;P++){var A=si({geometry:i.geometries[P],type:"Feature",properties:t.properties},e);A&&r.push(A)}return new qt(r);case"FeatureCollection":for(P=0,k=i.features.length;P<k;P++){var R=si(i.features[P],e);R&&r.push(R)}return new qt(r);default:throw new Error("Invalid GeoJSON object.")}}function bn(t,e,i,n){return t?t(e,i):new oi(i,n&&n.markersInheritOptions&&n)}function Hi(t){return new q(t[1],t[0],t[2])}function ai(t,e,i){for(var n=[],r=0,a=t.length,l;r<a;r++)l=e?ai(t[r],e-1,i):(i||Hi)(t[r]),n.push(l);return n}function ji(t,e){return t=D(t),t.alt!==void 0?[mt(t.lng,e),mt(t.lat,e),mt(t.alt,e)]:[mt(t.lng,e),mt(t.lat,e)]}function hi(t,e,i,n){for(var r=[],a=0,l=t.length;a<l;a++)r.push(e?hi(t[a],zt(t[a])?0:e-1,i,n):ji(t[a],n));return!e&&i&&r.length>0&&r.push(r[0].slice()),r}function we(t,e){return t.feature?y({},t.feature,{geometry:e}):ui(e)}function ui(t){return t.type==="Feature"||t.type==="FeatureCollection"?t:{type:"Feature",properties:{},geometry:t}}var Gi={toGeoJSON:function(t){return we(this,{type:"Point",coordinates:ji(this.getLatLng(),t)})}};oi.include(Gi),Vi.include(Gi),ri.include(Gi),Kt.include({toGeoJSON:function(t){var e=!zt(this._latlngs),i=hi(this._latlngs,e?1:0,!1,t);return we(this,{type:(e?"Multi":"")+"LineString",coordinates:i})}}),xe.include({toGeoJSON:function(t){var e=!zt(this._latlngs),i=e&&!zt(this._latlngs[0]),n=hi(this._latlngs,i?2:e?1:0,!0,t);return e||(n=[n]),we(this,{type:(i?"Multi":"")+"Polygon",coordinates:n})}}),ve.include({toMultiPoint:function(t){var e=[];return this.eachLayer(function(i){e.push(i.toGeoJSON(t).geometry.coordinates)}),we(this,{type:"MultiPoint",coordinates:e})},toGeoJSON:function(t){var e=this.feature&&this.feature.geometry&&this.feature.geometry.type;if(e==="MultiPoint")return this.toMultiPoint(t);var i=e==="GeometryCollection",n=[];return this.eachLayer(function(r){if(r.toGeoJSON){var a=r.toGeoJSON(t);if(i)n.push(a.geometry);else{var l=ui(a);l.type==="FeatureCollection"?n.push.apply(n,l.features):n.push(l)}}}),i?we(this,{geometries:n,type:"GeometryCollection"}):{type:"FeatureCollection",features:n}}});function Tn(t,e){return new Jt(t,e)}var jo=Tn,li=Rt.extend({options:{opacity:1,alt:"",interactive:!1,crossOrigin:!1,errorOverlayUrl:"",zIndex:1,className:""},initialize:function(t,e,i){this._url=t,this._bounds=it(e),G(this,i)},onAdd:function(){this._image||(this._initImage(),this.options.opacity<1&&this._updateOpacity()),this.options.interactive&&(Z(this._image,"leaflet-interactive"),this.addInteractiveTarget(this._image)),this.getPane().appendChild(this._image),this._reset()},onRemove:function(){et(this._image),this.options.interactive&&this.removeInteractiveTarget(this._image)},setOpacity:function(t){return this.options.opacity=t,this._image&&this._updateOpacity(),this},setStyle:function(t){return t.opacity&&this.setOpacity(t.opacity),this},bringToFront:function(){return this._map&&me(this._image),this},bringToBack:function(){return this._map&&ge(this._image),this},setUrl:function(t){return this._url=t,this._image&&(this._image.src=t),this},setBounds:function(t){return this._bounds=it(t),this._map&&this._reset(),this},getEvents:function(){var t={zoom:this._reset,viewreset:this._reset};return this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},setZIndex:function(t){return this.options.zIndex=t,this._updateZIndex(),this},getBounds:function(){return this._bounds},getElement:function(){return this._image},_initImage:function(){var t=this._url.tagName==="IMG",e=this._image=t?this._url:W("img");if(Z(e,"leaflet-image-layer"),this._zoomAnimated&&Z(e,"leaflet-zoom-animated"),this.options.className&&Z(e,this.options.className),e.onselectstart=j,e.onmousemove=j,e.onload=b(this.fire,this,"load"),e.onerror=b(this._overlayOnError,this,"error"),(this.options.crossOrigin||this.options.crossOrigin==="")&&(e.crossOrigin=this.options.crossOrigin===!0?"":this.options.crossOrigin),this.options.zIndex&&this._updateZIndex(),t){this._url=e.src;return}e.src=this._url,e.alt=this.options.alt},_animateZoom:function(t){var e=this._map.getZoomScale(t.zoom),i=this._map._latLngBoundsToNewLayerBounds(this._bounds,t.zoom,t.center).min;he(this._image,i,e)},_reset:function(){var t=this._image,e=new Y(this._map.latLngToLayerPoint(this._bounds.getNorthWest()),this._map.latLngToLayerPoint(this._bounds.getSouthEast())),i=e.getSize();st(t,e.min),t.style.width=i.x+"px",t.style.height=i.y+"px"},_updateOpacity:function(){Ct(this._image,this.options.opacity)},_updateZIndex:function(){this._image&&this.options.zIndex!==void 0&&this.options.zIndex!==null&&(this._image.style.zIndex=this.options.zIndex)},_overlayOnError:function(){this.fire("error");var t=this.options.errorOverlayUrl;t&&this._url!==t&&(this._url=t,this._image.src=t)},getCenter:function(){return this._bounds.getCenter()}}),Go=function(t,e,i){return new li(t,e,i)},Sn=li.extend({options:{autoplay:!0,loop:!0,keepAspectRatio:!0,muted:!1,playsInline:!0},_initImage:function(){var t=this._url.tagName==="VIDEO",e=this._image=t?this._url:W("video");if(Z(e,"leaflet-image-layer"),this._zoomAnimated&&Z(e,"leaflet-zoom-animated"),this.options.className&&Z(e,this.options.className),e.onselectstart=j,e.onmousemove=j,e.onloadeddata=b(this.fire,this,"load"),t){for(var i=e.getElementsByTagName("source"),n=[],r=0;r<i.length;r++)n.push(i[r].src);this._url=i.length>0?n:[e.src];return}ot(this._url)||(this._url=[this._url]),!this.options.keepAspectRatio&&Object.prototype.hasOwnProperty.call(e.style,"objectFit")&&(e.style.objectFit="fill"),e.autoplay=!!this.options.autoplay,e.loop=!!this.options.loop,e.muted=!!this.options.muted,e.playsInline=!!this.options.playsInline;for(var a=0;a<this._url.length;a++){var l=W("source");l.src=this._url[a],e.appendChild(l)}}});function Wo(t,e,i){return new Sn(t,e,i)}var kn=li.extend({_initImage:function(){var t=this._image=this._url;Z(t,"leaflet-image-layer"),this._zoomAnimated&&Z(t,"leaflet-zoom-animated"),this.options.className&&Z(t,this.options.className),t.onselectstart=j,t.onmousemove=j}});function Uo(t,e,i){return new kn(t,e,i)}var Gt=Rt.extend({options:{interactive:!1,offset:[0,0],className:"",pane:void 0,content:""},initialize:function(t,e){t&&(t instanceof q||ot(t))?(this._latlng=D(t),G(this,e)):(G(this,t),this._source=e),this.options.content&&(this._content=this.options.content)},openOn:function(t){return t=arguments.length?t:this._source._map,t.hasLayer(this)||t.addLayer(this),this},close:function(){return this._map&&this._map.removeLayer(this),this},toggle:function(t){return this._map?this.close():(arguments.length?this._source=t:t=this._source,this._prepareOpen(),this.openOn(t._map)),this},onAdd:function(t){this._zoomAnimated=t._zoomAnimated,this._container||this._initLayout(),t._fadeAnimated&&Ct(this._container,0),clearTimeout(this._removeTimeout),this.getPane().appendChild(this._container),this.update(),t._fadeAnimated&&Ct(this._container,1),this.bringToFront(),this.options.interactive&&(Z(this._container,"leaflet-interactive"),this.addInteractiveTarget(this._container))},onRemove:function(t){t._fadeAnimated?(Ct(this._container,0),this._removeTimeout=setTimeout(b(et,void 0,this._container),200)):et(this._container),this.options.interactive&&(rt(this._container,"leaflet-interactive"),this.removeInteractiveTarget(this._container))},getLatLng:function(){return this._latlng},setLatLng:function(t){return this._latlng=D(t),this._map&&(this._updatePosition(),this._adjustPan()),this},getContent:function(){return this._content},setContent:function(t){return this._content=t,this.update(),this},getElement:function(){return this._container},update:function(){this._map&&(this._container.style.visibility="hidden",this._updateContent(),this._updateLayout(),this._updatePosition(),this._container.style.visibility="",this._adjustPan())},getEvents:function(){var t={zoom:this._updatePosition,viewreset:this._updatePosition};return this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},isOpen:function(){return!!this._map&&this._map.hasLayer(this)},bringToFront:function(){return this._map&&me(this._container),this},bringToBack:function(){return this._map&&ge(this._container),this},_prepareOpen:function(t){var e=this._source;if(!e._map)return!1;if(e instanceof qt){e=null;var i=this._source._layers;for(var n in i)if(i[n]._map){e=i[n];break}if(!e)return!1;this._source=e}if(!t)if(e.getCenter)t=e.getCenter();else if(e.getLatLng)t=e.getLatLng();else if(e.getBounds)t=e.getBounds().getCenter();else throw new Error("Unable to get source layer LatLng.");return this.setLatLng(t),this._map&&this.update(),!0},_updateContent:function(){if(this._content){var t=this._contentNode,e=typeof this._content=="function"?this._content(this._source||this):this._content;if(typeof e=="string")t.innerHTML=e;else{for(;t.hasChildNodes();)t.removeChild(t.firstChild);t.appendChild(e)}this.fire("contentupdate")}},_updatePosition:function(){if(this._map){var t=this._map.latLngToLayerPoint(this._latlng),e=O(this.options.offset),i=this._getAnchor();this._zoomAnimated?st(this._container,t.add(i)):e=e.add(t).add(i);var n=this._containerBottom=-e.y,r=this._containerLeft=-Math.round(this._containerWidth/2)+e.x;this._container.style.bottom=n+"px",this._container.style.left=r+"px"}},_getAnchor:function(){return[0,0]}});V.include({_initOverlay:function(t,e,i,n){var r=e;return r instanceof t||(r=new t(n).setContent(e)),i&&r.setLatLng(i),r}}),Rt.include({_initOverlay:function(t,e,i,n){var r=i;return r instanceof t?(G(r,n),r._source=this):(r=e&&!n?e:new t(n,this),r.setContent(i)),r}});var ci=Gt.extend({options:{pane:"popupPane",offset:[0,7],maxWidth:300,minWidth:50,maxHeight:null,autoPan:!0,autoPanPaddingTopLeft:null,autoPanPaddingBottomRight:null,autoPanPadding:[5,5],keepInView:!1,closeButton:!0,autoClose:!0,closeOnEscapeKey:!0,className:""},openOn:function(t){return t=arguments.length?t:this._source._map,!t.hasLayer(this)&&t._popup&&t._popup.options.autoClose&&t.removeLayer(t._popup),t._popup=this,Gt.prototype.openOn.call(this,t)},onAdd:function(t){Gt.prototype.onAdd.call(this,t),t.fire("popupopen",{popup:this}),this._source&&(this._source.fire("popupopen",{popup:this},!0),this._source instanceof ie||this._source.on("preclick",le))},onRemove:function(t){Gt.prototype.onRemove.call(this,t),t.fire("popupclose",{popup:this}),this._source&&(this._source.fire("popupclose",{popup:this},!0),this._source instanceof ie||this._source.off("preclick",le))},getEvents:function(){var t=Gt.prototype.getEvents.call(this);return(this.options.closeOnClick!==void 0?this.options.closeOnClick:this._map.options.closePopupOnClick)&&(t.preclick=this.close),this.options.keepInView&&(t.moveend=this._adjustPan),t},_initLayout:function(){var t="leaflet-popup",e=this._container=W("div",t+" "+(this.options.className||"")+" leaflet-zoom-animated"),i=this._wrapper=W("div",t+"-content-wrapper",e);if(this._contentNode=W("div",t+"-content",i),Ie(e),Ai(this._contentNode),I(e,"contextmenu",le),this._tipContainer=W("div",t+"-tip-container",e),this._tip=W("div",t+"-tip",this._tipContainer),this.options.closeButton){var n=this._closeButton=W("a",t+"-close-button",e);n.setAttribute("role","button"),n.setAttribute("aria-label","Close popup"),n.href="#close",n.innerHTML='<span aria-hidden="true">&#215;</span>',I(n,"click",function(r){_t(r),this.close()},this)}},_updateLayout:function(){var t=this._contentNode,e=t.style;e.width="",e.whiteSpace="nowrap";var i=t.offsetWidth;i=Math.min(i,this.options.maxWidth),i=Math.max(i,this.options.minWidth),e.width=i+1+"px",e.whiteSpace="",e.height="";var n=t.offsetHeight,r=this.options.maxHeight,a="leaflet-popup-scrolled";r&&n>r?(e.height=r+"px",Z(t,a)):rt(t,a),this._containerWidth=this._container.offsetWidth},_animateZoom:function(t){var e=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center),i=this._getAnchor();st(this._container,e.add(i))},_adjustPan:function(){if(this.options.autoPan){if(this._map._panAnim&&this._map._panAnim.stop(),this._autopanning){this._autopanning=!1;return}var t=this._map,e=parseInt(Ee(this._container,"marginBottom"),10)||0,i=this._container.offsetHeight+e,n=this._containerWidth,r=new B(this._containerLeft,-i-this._containerBottom);r._add(ue(this._container));var a=t.layerPointToContainerPoint(r),l=O(this.options.autoPanPadding),f=O(this.options.autoPanPaddingTopLeft||l),p=O(this.options.autoPanPaddingBottomRight||l),P=t.getSize(),k=0,A=0;a.x+n+p.x>P.x&&(k=a.x+n-P.x+p.x),a.x-k-f.x<0&&(k=a.x-f.x),a.y+i+p.y>P.y&&(A=a.y+i-P.y+p.y),a.y-A-f.y<0&&(A=a.y-f.y),(k||A)&&(this.options.keepInView&&(this._autopanning=!0),t.fire("autopanstart").panBy([k,A]))}},_getAnchor:function(){return O(this._source&&this._source._getPopupAnchor?this._source._getPopupAnchor():[0,0])}}),qo=function(t,e){return new ci(t,e)};V.mergeOptions({closePopupOnClick:!0}),V.include({openPopup:function(t,e,i){return this._initOverlay(ci,t,e,i).openOn(this),this},closePopup:function(t){return t=arguments.length?t:this._popup,t&&t.close(),this}}),Rt.include({bindPopup:function(t,e){return this._popup=this._initOverlay(ci,this._popup,t,e),this._popupHandlersAdded||(this.on({click:this._openPopup,keypress:this._onKeyPress,remove:this.closePopup,move:this._movePopup}),this._popupHandlersAdded=!0),this},unbindPopup:function(){return this._popup&&(this.off({click:this._openPopup,keypress:this._onKeyPress,remove:this.closePopup,move:this._movePopup}),this._popupHandlersAdded=!1,this._popup=null),this},openPopup:function(t){return this._popup&&(this instanceof qt||(this._popup._source=this),this._popup._prepareOpen(t||this._latlng)&&this._popup.openOn(this._map)),this},closePopup:function(){return this._popup&&this._popup.close(),this},togglePopup:function(){return this._popup&&this._popup.toggle(this),this},isPopupOpen:function(){return this._popup?this._popup.isOpen():!1},setPopupContent:function(t){return this._popup&&this._popup.setContent(t),this},getPopup:function(){return this._popup},_openPopup:function(t){if(!(!this._popup||!this._map)){ce(t);var e=t.layer||t.target;if(this._popup._source===e&&!(e instanceof ie)){this._map.hasLayer(this._popup)?this.closePopup():this.openPopup(t.latlng);return}this._popup._source=e,this.openPopup(t.latlng)}},_movePopup:function(t){this._popup.setLatLng(t.latlng)},_onKeyPress:function(t){t.originalEvent.keyCode===13&&this._openPopup(t)}});var fi=Gt.extend({options:{pane:"tooltipPane",offset:[0,0],direction:"auto",permanent:!1,sticky:!1,opacity:.9},onAdd:function(t){Gt.prototype.onAdd.call(this,t),this.setOpacity(this.options.opacity),t.fire("tooltipopen",{tooltip:this}),this._source&&(this.addEventParent(this._source),this._source.fire("tooltipopen",{tooltip:this},!0))},onRemove:function(t){Gt.prototype.onRemove.call(this,t),t.fire("tooltipclose",{tooltip:this}),this._source&&(this.removeEventParent(this._source),this._source.fire("tooltipclose",{tooltip:this},!0))},getEvents:function(){var t=Gt.prototype.getEvents.call(this);return this.options.permanent||(t.preclick=this.close),t},_initLayout:function(){var t="leaflet-tooltip",e=t+" "+(this.options.className||"")+" leaflet-zoom-"+(this._zoomAnimated?"animated":"hide");this._contentNode=this._container=W("div",e),this._container.setAttribute("role","tooltip"),this._container.setAttribute("id","leaflet-tooltip-"+E(this))},_updateLayout:function(){},_adjustPan:function(){},_setPosition:function(t){var e,i,n=this._map,r=this._container,a=n.latLngToContainerPoint(n.getCenter()),l=n.layerPointToContainerPoint(t),f=this.options.direction,p=r.offsetWidth,P=r.offsetHeight,k=O(this.options.offset),A=this._getAnchor();f==="top"?(e=p/2,i=P):f==="bottom"?(e=p/2,i=0):f==="center"?(e=p/2,i=P/2):f==="right"?(e=0,i=P/2):f==="left"?(e=p,i=P/2):l.x<a.x?(f="right",e=0,i=P/2):(f="left",e=p+(k.x+A.x)*2,i=P/2),t=t.subtract(O(e,i,!0)).add(k).add(A),rt(r,"leaflet-tooltip-right"),rt(r,"leaflet-tooltip-left"),rt(r,"leaflet-tooltip-top"),rt(r,"leaflet-tooltip-bottom"),Z(r,"leaflet-tooltip-"+f),st(r,t)},_updatePosition:function(){var t=this._map.latLngToLayerPoint(this._latlng);this._setPosition(t)},setOpacity:function(t){this.options.opacity=t,this._container&&Ct(this._container,t)},_animateZoom:function(t){var e=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center);this._setPosition(e)},_getAnchor:function(){return O(this._source&&this._source._getTooltipAnchor&&!this.options.sticky?this._source._getTooltipAnchor():[0,0])}}),Ko=function(t,e){return new fi(t,e)};V.include({openTooltip:function(t,e,i){return this._initOverlay(fi,t,e,i).openOn(this),this},closeTooltip:function(t){return t.close(),this}}),Rt.include({bindTooltip:function(t,e){return this._tooltip&&this.isTooltipOpen()&&this.unbindTooltip(),this._tooltip=this._initOverlay(fi,this._tooltip,t,e),this._initTooltipInteractions(),this._tooltip.options.permanent&&this._map&&this._map.hasLayer(this)&&this.openTooltip(),this},unbindTooltip:function(){return this._tooltip&&(this._initTooltipInteractions(!0),this.closeTooltip(),this._tooltip=null),this},_initTooltipInteractions:function(t){if(!(!t&&this._tooltipHandlersAdded)){var e=t?"off":"on",i={remove:this.closeTooltip,move:this._moveTooltip};this._tooltip.options.permanent?i.add=this._openTooltip:(i.mouseover=this._openTooltip,i.mouseout=this.closeTooltip,i.click=this._openTooltip,this._map?this._addFocusListeners():i.add=this._addFocusListeners),this._tooltip.options.sticky&&(i.mousemove=this._moveTooltip),this[e](i),this._tooltipHandlersAdded=!t}},openTooltip:function(t){return this._tooltip&&(this instanceof qt||(this._tooltip._source=this),this._tooltip._prepareOpen(t)&&(this._tooltip.openOn(this._map),this.getElement?this._setAriaDescribedByOnLayer(this):this.eachLayer&&this.eachLayer(this._setAriaDescribedByOnLayer,this))),this},closeTooltip:function(){if(this._tooltip)return this._tooltip.close()},toggleTooltip:function(){return this._tooltip&&this._tooltip.toggle(this),this},isTooltipOpen:function(){return this._tooltip.isOpen()},setTooltipContent:function(t){return this._tooltip&&this._tooltip.setContent(t),this},getTooltip:function(){return this._tooltip},_addFocusListeners:function(){this.getElement?this._addFocusListenersOnLayer(this):this.eachLayer&&this.eachLayer(this._addFocusListenersOnLayer,this)},_addFocusListenersOnLayer:function(t){var e=typeof t.getElement=="function"&&t.getElement();e&&(I(e,"focus",function(){this._tooltip._source=t,this.openTooltip()},this),I(e,"blur",this.closeTooltip,this))},_setAriaDescribedByOnLayer:function(t){var e=typeof t.getElement=="function"&&t.getElement();e&&e.setAttribute("aria-describedby",this._tooltip._container.id)},_openTooltip:function(t){if(!(!this._tooltip||!this._map)){if(this._map.dragging&&this._map.dragging.moving()&&!this._openOnceFlag){this._openOnceFlag=!0;var e=this;this._map.once("moveend",function(){e._openOnceFlag=!1,e._openTooltip(t)});return}this._tooltip._source=t.layer||t.target,this.openTooltip(this._tooltip.options.sticky?t.latlng:void 0)}},_moveTooltip:function(t){var e=t.latlng,i,n;this._tooltip.options.sticky&&t.originalEvent&&(i=this._map.mouseEventToContainerPoint(t.originalEvent),n=this._map.containerPointToLayerPoint(i),e=this._map.layerPointToLatLng(n)),this._tooltip.setLatLng(e)}});var Mn=ye.extend({options:{iconSize:[12,12],html:!1,bgPos:null,className:"leaflet-div-icon"},createIcon:function(t){var e=t&&t.tagName==="DIV"?t:document.createElement("div"),i=this.options;if(i.html instanceof Element?($e(e),e.appendChild(i.html)):e.innerHTML=i.html!==!1?i.html:"",i.bgPos){var n=O(i.bgPos);e.style.backgroundPosition=-n.x+"px "+-n.y+"px"}return this._setIconStyles(e,"icon"),e},createShadow:function(){return null}});function Jo(t){return new Mn(t)}ye.Default=Re;var De=Rt.extend({options:{tileSize:256,opacity:1,updateWhenIdle:z.mobile,updateWhenZooming:!0,updateInterval:200,zIndex:1,bounds:null,minZoom:0,maxZoom:void 0,maxNativeZoom:void 0,minNativeZoom:void 0,noWrap:!1,pane:"tilePane",className:"",keepBuffer:2},initialize:function(t){G(this,t)},onAdd:function(){this._initContainer(),this._levels={},this._tiles={},this._resetView()},beforeAdd:function(t){t._addZoomLimit(this)},onRemove:function(t){this._removeAllTiles(),et(this._container),t._removeZoomLimit(this),this._container=null,this._tileZoom=void 0},bringToFront:function(){return this._map&&(me(this._container),this._setAutoZIndex(Math.max)),this},bringToBack:function(){return this._map&&(ge(this._container),this._setAutoZIndex(Math.min)),this},getContainer:function(){return this._container},setOpacity:function(t){return this.options.opacity=t,this._updateOpacity(),this},setZIndex:function(t){return this.options.zIndex=t,this._updateZIndex(),this},isLoading:function(){return this._loading},redraw:function(){if(this._map){this._removeAllTiles();var t=this._clampZoom(this._map.getZoom());t!==this._tileZoom&&(this._tileZoom=t,this._updateLevels()),this._update()}return this},getEvents:function(){var t={viewprereset:this._invalidateAll,viewreset:this._resetView,zoom:this._resetView,moveend:this._onMoveEnd};return this.options.updateWhenIdle||(this._onMove||(this._onMove=ut(this._onMoveEnd,this.options.updateInterval,this)),t.move=this._onMove),this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},createTile:function(){return document.createElement("div")},getTileSize:function(){var t=this.options.tileSize;return t instanceof B?t:new B(t,t)},_updateZIndex:function(){this._container&&this.options.zIndex!==void 0&&this.options.zIndex!==null&&(this._container.style.zIndex=this.options.zIndex)},_setAutoZIndex:function(t){for(var e=this.getPane().children,i=-t(-1/0,1/0),n=0,r=e.length,a;n<r;n++)a=e[n].style.zIndex,e[n]!==this._container&&a&&(i=t(i,+a));isFinite(i)&&(this.options.zIndex=i+t(-1,1),this._updateZIndex())},_updateOpacity:function(){if(this._map&&!z.ielt9){Ct(this._container,this.options.opacity);var t=+new Date,e=!1,i=!1;for(var n in this._tiles){var r=this._tiles[n];if(!(!r.current||!r.loaded)){var a=Math.min(1,(t-r.loaded)/200);Ct(r.el,a),a<1?e=!0:(r.active?i=!0:this._onOpaqueTile(r),r.active=!0)}}i&&!this._noPrune&&this._pruneTiles(),e&&(Lt(this._fadeFrame),this._fadeFrame=pt(this._updateOpacity,this))}},_onOpaqueTile:j,_initContainer:function(){this._container||(this._container=W("div","leaflet-layer "+(this.options.className||"")),this._updateZIndex(),this.options.opacity<1&&this._updateOpacity(),this.getPane().appendChild(this._container))},_updateLevels:function(){var t=this._tileZoom,e=this.options.maxZoom;if(t!==void 0){for(var i in this._levels)i=Number(i),this._levels[i].el.children.length||i===t?(this._levels[i].el.style.zIndex=e-Math.abs(t-i),this._onUpdateLevel(i)):(et(this._levels[i].el),this._removeTilesAtZoom(i),this._onRemoveLevel(i),delete this._levels[i]);var n=this._levels[t],r=this._map;return n||(n=this._levels[t]={},n.el=W("div","leaflet-tile-container leaflet-zoom-animated",this._container),n.el.style.zIndex=e,n.origin=r.project(r.unproject(r.getPixelOrigin()),t).round(),n.zoom=t,this._setZoomTransform(n,r.getCenter(),r.getZoom()),j(n.el.offsetWidth),this._onCreateLevel(n)),this._level=n,n}},_onUpdateLevel:j,_onRemoveLevel:j,_onCreateLevel:j,_pruneTiles:function(){if(this._map){var t,e,i=this._map.getZoom();if(i>this.options.maxZoom||i<this.options.minZoom){this._removeAllTiles();return}for(t in this._tiles)e=this._tiles[t],e.retain=e.current;for(t in this._tiles)if(e=this._tiles[t],e.current&&!e.active){var n=e.coords;this._retainParent(n.x,n.y,n.z,n.z-5)||this._retainChildren(n.x,n.y,n.z,n.z+2)}for(t in this._tiles)this._tiles[t].retain||this._removeTile(t)}},_removeTilesAtZoom:function(t){for(var e in this._tiles)this._tiles[e].coords.z===t&&this._removeTile(e)},_removeAllTiles:function(){for(var t in this._tiles)this._removeTile(t)},_invalidateAll:function(){for(var t in this._levels)et(this._levels[t].el),this._onRemoveLevel(Number(t)),delete this._levels[t];this._removeAllTiles(),this._tileZoom=void 0},_retainParent:function(t,e,i,n){var r=Math.floor(t/2),a=Math.floor(e/2),l=i-1,f=new B(+r,+a);f.z=+l;var p=this._tileCoordsToKey(f),P=this._tiles[p];return P&&P.active?(P.retain=!0,!0):(P&&P.loaded&&(P.retain=!0),l>n?this._retainParent(r,a,l,n):!1)},_retainChildren:function(t,e,i,n){for(var r=2*t;r<2*t+2;r++)for(var a=2*e;a<2*e+2;a++){var l=new B(r,a);l.z=i+1;var f=this._tileCoordsToKey(l),p=this._tiles[f];if(p&&p.active){p.retain=!0;continue}else p&&p.loaded&&(p.retain=!0);i+1<n&&this._retainChildren(r,a,i+1,n)}},_resetView:function(t){var e=t&&(t.pinch||t.flyTo);this._setView(this._map.getCenter(),this._map.getZoom(),e,e)},_animateZoom:function(t){this._setView(t.center,t.zoom,!0,t.noUpdate)},_clampZoom:function(t){var e=this.options;return e.minNativeZoom!==void 0&&t<e.minNativeZoom?e.minNativeZoom:e.maxNativeZoom!==void 0&&e.maxNativeZoom<t?e.maxNativeZoom:t},_setView:function(t,e,i,n){var r=Math.round(e);this.options.maxZoom!==void 0&&r>this.options.maxZoom||this.options.minZoom!==void 0&&r<this.options.minZoom?r=void 0:r=this._clampZoom(r);var a=this.options.updateWhenZooming&&r!==this._tileZoom;(!n||a)&&(this._tileZoom=r,this._abortLoading&&this._abortLoading(),this._updateLevels(),this._resetGrid(),r!==void 0&&this._update(t),i||this._pruneTiles(),this._noPrune=!!i),this._setZoomTransforms(t,e)},_setZoomTransforms:function(t,e){for(var i in this._levels)this._setZoomTransform(this._levels[i],t,e)},_setZoomTransform:function(t,e,i){var n=this._map.getZoomScale(i,t.zoom),r=t.origin.multiplyBy(n).subtract(this._map._getNewPixelOrigin(e,i)).round();z.any3d?he(t.el,r,n):st(t.el,r)},_resetGrid:function(){var t=this._map,e=t.options.crs,i=this._tileSize=this.getTileSize(),n=this._tileZoom,r=this._map.getPixelWorldBounds(this._tileZoom);r&&(this._globalTileRange=this._pxBoundsToTileRange(r)),this._wrapX=e.wrapLng&&!this.options.noWrap&&[Math.floor(t.project([0,e.wrapLng[0]],n).x/i.x),Math.ceil(t.project([0,e.wrapLng[1]],n).x/i.y)],this._wrapY=e.wrapLat&&!this.options.noWrap&&[Math.floor(t.project([e.wrapLat[0],0],n).y/i.x),Math.ceil(t.project([e.wrapLat[1],0],n).y/i.y)]},_onMoveEnd:function(){!this._map||this._map._animatingZoom||this._update()},_getTiledPixelBounds:function(t){var e=this._map,i=e._animatingZoom?Math.max(e._animateToZoom,e.getZoom()):e.getZoom(),n=e.getZoomScale(i,this._tileZoom),r=e.project(t,this._tileZoom).floor(),a=e.getSize().divideBy(n*2);return new Y(r.subtract(a),r.add(a))},_update:function(t){var e=this._map;if(e){var i=this._clampZoom(e.getZoom());if(t===void 0&&(t=e.getCenter()),this._tileZoom!==void 0){var n=this._getTiledPixelBounds(t),r=this._pxBoundsToTileRange(n),a=r.getCenter(),l=[],f=this.options.keepBuffer,p=new Y(r.getBottomLeft().subtract([f,-f]),r.getTopRight().add([f,-f]));if(!(isFinite(r.min.x)&&isFinite(r.min.y)&&isFinite(r.max.x)&&isFinite(r.max.y)))throw new Error("Attempted to load an infinite number of tiles");for(var P in this._tiles){var k=this._tiles[P].coords;(k.z!==this._tileZoom||!p.contains(new B(k.x,k.y)))&&(this._tiles[P].current=!1)}if(Math.abs(i-this._tileZoom)>1){this._setView(t,i);return}for(var A=r.min.y;A<=r.max.y;A++)for(var R=r.min.x;R<=r.max.x;R++){var wt=new B(R,A);if(wt.z=this._tileZoom,!!this._isValidTile(wt)){var dt=this._tiles[this._tileCoordsToKey(wt)];dt?dt.current=!0:l.push(wt)}}if(l.sort(function(bt,Le){return bt.distanceTo(a)-Le.distanceTo(a)}),l.length!==0){this._loading||(this._loading=!0,this.fire("loading"));var Et=document.createDocumentFragment();for(R=0;R<l.length;R++)this._addTile(l[R],Et);this._level.el.appendChild(Et)}}}},_isValidTile:function(t){var e=this._map.options.crs;if(!e.infinite){var i=this._globalTileRange;if(!e.wrapLng&&(t.x<i.min.x||t.x>i.max.x)||!e.wrapLat&&(t.y<i.min.y||t.y>i.max.y))return!1}if(!this.options.bounds)return!0;var n=this._tileCoordsToBounds(t);return it(this.options.bounds).overlaps(n)},_keyToBounds:function(t){return this._tileCoordsToBounds(this._keyToTileCoords(t))},_tileCoordsToNwSe:function(t){var e=this._map,i=this.getTileSize(),n=t.scaleBy(i),r=n.add(i),a=e.unproject(n,t.z),l=e.unproject(r,t.z);return[a,l]},_tileCoordsToBounds:function(t){var e=this._tileCoordsToNwSe(t),i=new vt(e[0],e[1]);return this.options.noWrap||(i=this._map.wrapLatLngBounds(i)),i},_tileCoordsToKey:function(t){return t.x+":"+t.y+":"+t.z},_keyToTileCoords:function(t){var e=t.split(":"),i=new B(+e[0],+e[1]);return i.z=+e[2],i},_removeTile:function(t){var e=this._tiles[t];e&&(et(e.el),delete this._tiles[t],this.fire("tileunload",{tile:e.el,coords:this._keyToTileCoords(t)}))},_initTile:function(t){Z(t,"leaflet-tile");var e=this.getTileSize();t.style.width=e.x+"px",t.style.height=e.y+"px",t.onselectstart=j,t.onmousemove=j,z.ielt9&&this.options.opacity<1&&Ct(t,this.options.opacity)},_addTile:function(t,e){var i=this._getTilePos(t),n=this._tileCoordsToKey(t),r=this.createTile(this._wrapCoords(t),b(this._tileReady,this,t));this._initTile(r),this.createTile.length<2&&pt(b(this._tileReady,this,t,null,r)),st(r,i),this._tiles[n]={el:r,coords:t,current:!0},e.appendChild(r),this.fire("tileloadstart",{tile:r,coords:t})},_tileReady:function(t,e,i){e&&this.fire("tileerror",{error:e,tile:i,coords:t});var n=this._tileCoordsToKey(t);i=this._tiles[n],i&&(i.loaded=+new Date,this._map._fadeAnimated?(Ct(i.el,0),Lt(this._fadeFrame),this._fadeFrame=pt(this._updateOpacity,this)):(i.active=!0,this._pruneTiles()),e||(Z(i.el,"leaflet-tile-loaded"),this.fire("tileload",{tile:i.el,coords:t})),this._noTilesToLoad()&&(this._loading=!1,this.fire("load"),z.ielt9||!this._map._fadeAnimated?pt(this._pruneTiles,this):setTimeout(b(this._pruneTiles,this),250)))},_getTilePos:function(t){return t.scaleBy(this.getTileSize()).subtract(this._level.origin)},_wrapCoords:function(t){var e=new B(this._wrapX?U(t.x,this._wrapX):t.x,this._wrapY?U(t.y,this._wrapY):t.y);return e.z=t.z,e},_pxBoundsToTileRange:function(t){var e=this.getTileSize();return new Y(t.min.unscaleBy(e).floor(),t.max.unscaleBy(e).ceil().subtract([1,1]))},_noTilesToLoad:function(){for(var t in this._tiles)if(!this._tiles[t].loaded)return!1;return!0}});function Xo(t){return new De(t)}var Pe=De.extend({options:{minZoom:0,maxZoom:18,subdomains:"abc",errorTileUrl:"",zoomOffset:0,tms:!1,zoomReverse:!1,detectRetina:!1,crossOrigin:!1,referrerPolicy:!1},initialize:function(t,e){this._url=t,e=G(this,e),e.detectRetina&&z.retina&&e.maxZoom>0?(e.tileSize=Math.floor(e.tileSize/2),e.zoomReverse?(e.zoomOffset--,e.minZoom=Math.min(e.maxZoom,e.minZoom+1)):(e.zoomOffset++,e.maxZoom=Math.max(e.minZoom,e.maxZoom-1)),e.minZoom=Math.max(0,e.minZoom)):e.zoomReverse?e.minZoom=Math.min(e.maxZoom,e.minZoom):e.maxZoom=Math.max(e.minZoom,e.maxZoom),typeof e.subdomains=="string"&&(e.subdomains=e.subdomains.split("")),this.on("tileunload",this._onTileRemove)},setUrl:function(t,e){return this._url===t&&e===void 0&&(e=!0),this._url=t,e||this.redraw(),this},createTile:function(t,e){var i=document.createElement("img");return I(i,"load",b(this._tileOnLoad,this,e,i)),I(i,"error",b(this._tileOnError,this,e,i)),(this.options.crossOrigin||this.options.crossOrigin==="")&&(i.crossOrigin=this.options.crossOrigin===!0?"":this.options.crossOrigin),typeof this.options.referrerPolicy=="string"&&(i.referrerPolicy=this.options.referrerPolicy),i.alt="",i.src=this.getTileUrl(t),i},getTileUrl:function(t){var e={r:z.retina?"@2x":"",s:this._getSubdomain(t),x:t.x,y:t.y,z:this._getZoomForUrl()};if(this._map&&!this._map.options.crs.infinite){var i=this._globalTileRange.max.y-t.y;this.options.tms&&(e.y=i),e["-y"]=i}return Dt(this._url,y(e,this.options))},_tileOnLoad:function(t,e){z.ielt9?setTimeout(b(t,this,null,e),0):t(null,e)},_tileOnError:function(t,e,i){var n=this.options.errorTileUrl;n&&e.getAttribute("src")!==n&&(e.src=n),t(i,e)},_onTileRemove:function(t){t.tile.onload=null},_getZoomForUrl:function(){var t=this._tileZoom,e=this.options.maxZoom,i=this.options.zoomReverse,n=this.options.zoomOffset;return i&&(t=e-t),t+n},_getSubdomain:function(t){var e=Math.abs(t.x+t.y)%this.options.subdomains.length;return this.options.subdomains[e]},_abortLoading:function(){var t,e;for(t in this._tiles)if(this._tiles[t].coords.z!==this._tileZoom&&(e=this._tiles[t].el,e.onload=j,e.onerror=j,!e.complete)){e.src=Yt;var i=this._tiles[t].coords;et(e),delete this._tiles[t],this.fire("tileabort",{tile:e,coords:i})}},_removeTile:function(t){var e=this._tiles[t];if(e)return e.el.setAttribute("src",Yt),De.prototype._removeTile.call(this,t)},_tileReady:function(t,e,i){if(!(!this._map||i&&i.getAttribute("src")===Yt))return De.prototype._tileReady.call(this,t,e,i)}});function Cn(t,e){return new Pe(t,e)}var zn=Pe.extend({defaultWmsParams:{service:"WMS",request:"GetMap",layers:"",styles:"",format:"image/jpeg",transparent:!1,version:"1.1.1"},options:{crs:null,uppercase:!1},initialize:function(t,e){this._url=t;var i=y({},this.defaultWmsParams);for(var n in e)n in this.options||(i[n]=e[n]);e=G(this,e);var r=e.detectRetina&&z.retina?2:1,a=this.getTileSize();i.width=a.x*r,i.height=a.y*r,this.wmsParams=i},onAdd:function(t){this._crs=this.options.crs||t.options.crs,this._wmsVersion=parseFloat(this.wmsParams.version);var e=this._wmsVersion>=1.3?"crs":"srs";this.wmsParams[e]=this._crs.code,Pe.prototype.onAdd.call(this,t)},getTileUrl:function(t){var e=this._tileCoordsToNwSe(t),i=this._crs,n=gt(i.project(e[0]),i.project(e[1])),r=n.min,a=n.max,l=(this._wmsVersion>=1.3&&this._crs===Pn?[r.y,r.x,a.y,a.x]:[r.x,r.y,a.x,a.y]).join(","),f=Pe.prototype.getTileUrl.call(this,t);return f+At(this.wmsParams,f,this.options.uppercase)+(this.options.uppercase?"&BBOX=":"&bbox=")+l},setParams:function(t,e){return y(this.wmsParams,t),e||this.redraw(),this}});function Yo(t,e){return new zn(t,e)}Pe.WMS=zn,Cn.wms=Yo;var Xt=Rt.extend({options:{padding:.1},initialize:function(t){G(this,t),E(this),this._layers=this._layers||{}},onAdd:function(){this._container||(this._initContainer(),Z(this._container,"leaflet-zoom-animated")),this.getPane().appendChild(this._container),this._update(),this.on("update",this._updatePaths,this)},onRemove:function(){this.off("update",this._updatePaths,this),this._destroyContainer()},getEvents:function(){var t={viewreset:this._reset,zoom:this._onZoom,moveend:this._update,zoomend:this._onZoomEnd};return this._zoomAnimated&&(t.zoomanim=this._onAnimZoom),t},_onAnimZoom:function(t){this._updateTransform(t.center,t.zoom)},_onZoom:function(){this._updateTransform(this._map.getCenter(),this._map.getZoom())},_updateTransform:function(t,e){var i=this._map.getZoomScale(e,this._zoom),n=this._map.getSize().multiplyBy(.5+this.options.padding),r=this._map.project(this._center,e),a=n.multiplyBy(-i).add(r).subtract(this._map._getNewPixelOrigin(t,e));z.any3d?he(this._container,a,i):st(this._container,a)},_reset:function(){this._update(),this._updateTransform(this._center,this._zoom);for(var t in this._layers)this._layers[t]._reset()},_onZoomEnd:function(){for(var t in this._layers)this._layers[t]._project()},_updatePaths:function(){for(var t in this._layers)this._layers[t]._update()},_update:function(){var t=this.options.padding,e=this._map.getSize(),i=this._map.containerPointToLayerPoint(e.multiplyBy(-t)).round();this._bounds=new Y(i,i.add(e.multiplyBy(1+t*2)).round()),this._center=this._map.getCenter(),this._zoom=this._map.getZoom()}}),En=Xt.extend({options:{tolerance:0},getEvents:function(){var t=Xt.prototype.getEvents.call(this);return t.viewprereset=this._onViewPreReset,t},_onViewPreReset:function(){this._postponeUpdatePaths=!0},onAdd:function(){Xt.prototype.onAdd.call(this),this._draw()},_initContainer:function(){var t=this._container=document.createElement("canvas");I(t,"mousemove",this._onMouseMove,this),I(t,"click dblclick mousedown mouseup contextmenu",this._onClick,this),I(t,"mouseout",this._handleMouseOut,this),t._leaflet_disable_events=!0,this._ctx=t.getContext("2d")},_destroyContainer:function(){Lt(this._redrawRequest),delete this._ctx,et(this._container),X(this._container),delete this._container},_updatePaths:function(){if(!this._postponeUpdatePaths){var t;this._redrawBounds=null;for(var e in this._layers)t=this._layers[e],t._update();this._redraw()}},_update:function(){if(!(this._map._animatingZoom&&this._bounds)){Xt.prototype._update.call(this);var t=this._bounds,e=this._container,i=t.getSize(),n=z.retina?2:1;st(e,t.min),e.width=n*i.x,e.height=n*i.y,e.style.width=i.x+"px",e.style.height=i.y+"px",z.retina&&this._ctx.scale(2,2),this._ctx.translate(-t.min.x,-t.min.y),this.fire("update")}},_reset:function(){Xt.prototype._reset.call(this),this._postponeUpdatePaths&&(this._postponeUpdatePaths=!1,this._updatePaths())},_initPath:function(t){this._updateDashArray(t),this._layers[E(t)]=t;var e=t._order={layer:t,prev:this._drawLast,next:null};this._drawLast&&(this._drawLast.next=e),this._drawLast=e,this._drawFirst=this._drawFirst||this._drawLast},_addPath:function(t){this._requestRedraw(t)},_removePath:function(t){var e=t._order,i=e.next,n=e.prev;i?i.prev=n:this._drawLast=n,n?n.next=i:this._drawFirst=i,delete t._order,delete this._layers[E(t)],this._requestRedraw(t)},_updatePath:function(t){this._extendRedrawBounds(t),t._project(),t._update(),this._requestRedraw(t)},_updateStyle:function(t){this._updateDashArray(t),this._requestRedraw(t)},_updateDashArray:function(t){if(typeof t.options.dashArray=="string"){var e=t.options.dashArray.split(/[, ]+/),i=[],n,r;for(r=0;r<e.length;r++){if(n=Number(e[r]),isNaN(n))return;i.push(n)}t.options._dashArray=i}else t.options._dashArray=t.options.dashArray},_requestRedraw:function(t){this._map&&(this._extendRedrawBounds(t),this._redrawRequest=this._redrawRequest||pt(this._redraw,this))},_extendRedrawBounds:function(t){if(t._pxBounds){var e=(t.options.weight||0)+1;this._redrawBounds=this._redrawBounds||new Y,this._redrawBounds.extend(t._pxBounds.min.subtract([e,e])),this._redrawBounds.extend(t._pxBounds.max.add([e,e]))}},_redraw:function(){this._redrawRequest=null,this._redrawBounds&&(this._redrawBounds.min._floor(),this._redrawBounds.max._ceil()),this._clear(),this._draw(),this._redrawBounds=null},_clear:function(){var t=this._redrawBounds;if(t){var e=t.getSize();this._ctx.clearRect(t.min.x,t.min.y,e.x,e.y)}else this._ctx.save(),this._ctx.setTransform(1,0,0,1,0,0),this._ctx.clearRect(0,0,this._container.width,this._container.height),this._ctx.restore()},_draw:function(){var t,e=this._redrawBounds;if(this._ctx.save(),e){var i=e.getSize();this._ctx.beginPath(),this._ctx.rect(e.min.x,e.min.y,i.x,i.y),this._ctx.clip()}this._drawing=!0;for(var n=this._drawFirst;n;n=n.next)t=n.layer,(!e||t._pxBounds&&t._pxBounds.intersects(e))&&t._updatePath();this._drawing=!1,this._ctx.restore()},_updatePoly:function(t,e){if(this._drawing){var i,n,r,a,l=t._parts,f=l.length,p=this._ctx;if(f){for(p.beginPath(),i=0;i<f;i++){for(n=0,r=l[i].length;n<r;n++)a=l[i][n],p[n?"lineTo":"moveTo"](a.x,a.y);e&&p.closePath()}this._fillStroke(p,t)}}},_updateCircle:function(t){if(!(!this._drawing||t._empty())){var e=t._point,i=this._ctx,n=Math.max(Math.round(t._radius),1),r=(Math.max(Math.round(t._radiusY),1)||n)/n;r!==1&&(i.save(),i.scale(1,r)),i.beginPath(),i.arc(e.x,e.y/r,n,0,Math.PI*2,!1),r!==1&&i.restore(),this._fillStroke(i,t)}},_fillStroke:function(t,e){var i=e.options;i.fill&&(t.globalAlpha=i.fillOpacity,t.fillStyle=i.fillColor||i.color,t.fill(i.fillRule||"evenodd")),i.stroke&&i.weight!==0&&(t.setLineDash&&t.setLineDash(e.options&&e.options._dashArray||[]),t.globalAlpha=i.opacity,t.lineWidth=i.weight,t.strokeStyle=i.color,t.lineCap=i.lineCap,t.lineJoin=i.lineJoin,t.stroke())},_onClick:function(t){for(var e=this._map.mouseEventToLayerPoint(t),i,n,r=this._drawFirst;r;r=r.next)i=r.layer,i.options.interactive&&i._containsPoint(e)&&(!(t.type==="click"||t.type==="preclick")||!this._map._draggableMoved(i))&&(n=i);this._fireEvent(n?[n]:!1,t)},_onMouseMove:function(t){if(!(!this._map||this._map.dragging.moving()||this._map._animatingZoom)){var e=this._map.mouseEventToLayerPoint(t);this._handleMouseHover(t,e)}},_handleMouseOut:function(t){var e=this._hoveredLayer;e&&(rt(this._container,"leaflet-interactive"),this._fireEvent([e],t,"mouseout"),this._hoveredLayer=null,this._mouseHoverThrottled=!1)},_handleMouseHover:function(t,e){if(!this._mouseHoverThrottled){for(var i,n,r=this._drawFirst;r;r=r.next)i=r.layer,i.options.interactive&&i._containsPoint(e)&&(n=i);n!==this._hoveredLayer&&(this._handleMouseOut(t),n&&(Z(this._container,"leaflet-interactive"),this._fireEvent([n],t,"mouseover"),this._hoveredLayer=n)),this._fireEvent(this._hoveredLayer?[this._hoveredLayer]:!1,t),this._mouseHoverThrottled=!0,setTimeout(b(function(){this._mouseHoverThrottled=!1},this),32)}},_fireEvent:function(t,e,i){this._map._fireDOMEvent(e,i||e.type,t)},_bringToFront:function(t){var e=t._order;if(e){var i=e.next,n=e.prev;if(i)i.prev=n;else return;n?n.next=i:i&&(this._drawFirst=i),e.prev=this._drawLast,this._drawLast.next=e,e.next=null,this._drawLast=e,this._requestRedraw(t)}},_bringToBack:function(t){var e=t._order;if(e){var i=e.next,n=e.prev;if(n)n.next=i;else return;i?i.prev=n:n&&(this._drawLast=n),e.prev=null,e.next=this._drawFirst,this._drawFirst.prev=e,this._drawFirst=e,this._requestRedraw(t)}}});function Bn(t){return z.canvas?new En(t):null}var Ne=(function(){try{return document.namespaces.add("lvml","urn:schemas-microsoft-com:vml"),function(t){return document.createElement("<lvml:"+t+' class="lvml">')}}catch{}return function(t){return document.createElement("<"+t+' xmlns="urn:schemas-microsoft.com:vml" class="lvml">')}})(),$o={_initContainer:function(){this._container=W("div","leaflet-vml-container")},_update:function(){this._map._animatingZoom||(Xt.prototype._update.call(this),this.fire("update"))},_initPath:function(t){var e=t._container=Ne("shape");Z(e,"leaflet-vml-shape "+(this.options.className||"")),e.coordsize="1 1",t._path=Ne("path"),e.appendChild(t._path),this._updateStyle(t),this._layers[E(t)]=t},_addPath:function(t){var e=t._container;this._container.appendChild(e),t.options.interactive&&t.addInteractiveTarget(e)},_removePath:function(t){var e=t._container;et(e),t.removeInteractiveTarget(e),delete this._layers[E(t)]},_updateStyle:function(t){var e=t._stroke,i=t._fill,n=t.options,r=t._container;r.stroked=!!n.stroke,r.filled=!!n.fill,n.stroke?(e||(e=t._stroke=Ne("stroke")),r.appendChild(e),e.weight=n.weight+"px",e.color=n.color,e.opacity=n.opacity,n.dashArray?e.dashStyle=ot(n.dashArray)?n.dashArray.join(" "):n.dashArray.replace(/( *, *)/g," "):e.dashStyle="",e.endcap=n.lineCap.replace("butt","flat"),e.joinstyle=n.lineJoin):e&&(r.removeChild(e),t._stroke=null),n.fill?(i||(i=t._fill=Ne("fill")),r.appendChild(i),i.color=n.fillColor||n.color,i.opacity=n.fillOpacity):i&&(r.removeChild(i),t._fill=null)},_updateCircle:function(t){var e=t._point.round(),i=Math.round(t._radius),n=Math.round(t._radiusY||i);this._setPath(t,t._empty()?"M0 0":"AL "+e.x+","+e.y+" "+i+","+n+" 0,"+65535*360)},_setPath:function(t,e){t._path.v=e},_bringToFront:function(t){me(t._container)},_bringToBack:function(t){ge(t._container)}},di=z.vml?Ne:de,Ve=Xt.extend({_initContainer:function(){this._container=di("svg"),this._container.setAttribute("pointer-events","none"),this._rootGroup=di("g"),this._container.appendChild(this._rootGroup)},_destroyContainer:function(){et(this._container),X(this._container),delete this._container,delete this._rootGroup,delete this._svgSize},_update:function(){if(!(this._map._animatingZoom&&this._bounds)){Xt.prototype._update.call(this);var t=this._bounds,e=t.getSize(),i=this._container;(!this._svgSize||!this._svgSize.equals(e))&&(this._svgSize=e,i.setAttribute("width",e.x),i.setAttribute("height",e.y)),st(i,t.min),i.setAttribute("viewBox",[t.min.x,t.min.y,e.x,e.y].join(" ")),this.fire("update")}},_initPath:function(t){var e=t._path=di("path");t.options.className&&Z(e,t.options.className),t.options.interactive&&Z(e,"leaflet-interactive"),this._updateStyle(t),this._layers[E(t)]=t},_addPath:function(t){this._rootGroup||this._initContainer(),this._rootGroup.appendChild(t._path),t.addInteractiveTarget(t._path)},_removePath:function(t){et(t._path),t.removeInteractiveTarget(t._path),delete this._layers[E(t)]},_updatePath:function(t){t._project(),t._update()},_updateStyle:function(t){var e=t._path,i=t.options;e&&(i.stroke?(e.setAttribute("stroke",i.color),e.setAttribute("stroke-opacity",i.opacity),e.setAttribute("stroke-width",i.weight),e.setAttribute("stroke-linecap",i.lineCap),e.setAttribute("stroke-linejoin",i.lineJoin),i.dashArray?e.setAttribute("stroke-dasharray",i.dashArray):e.removeAttribute("stroke-dasharray"),i.dashOffset?e.setAttribute("stroke-dashoffset",i.dashOffset):e.removeAttribute("stroke-dashoffset")):e.setAttribute("stroke","none"),i.fill?(e.setAttribute("fill",i.fillColor||i.color),e.setAttribute("fill-opacity",i.fillOpacity),e.setAttribute("fill-rule",i.fillRule||"evenodd")):e.setAttribute("fill","none"))},_updatePoly:function(t,e){this._setPath(t,Je(t._parts,e))},_updateCircle:function(t){var e=t._point,i=Math.max(Math.round(t._radius),1),n=Math.max(Math.round(t._radiusY),1)||i,r="a"+i+","+n+" 0 1,0 ",a=t._empty()?"M0 0":"M"+(e.x-i)+","+e.y+r+i*2+",0 "+r+-i*2+",0 ";this._setPath(t,a)},_setPath:function(t,e){t._path.setAttribute("d",e)},_bringToFront:function(t){me(t._path)},_bringToBack:function(t){ge(t._path)}});z.vml&&Ve.include($o);function An(t){return z.svg||z.vml?new Ve(t):null}V.include({getRenderer:function(t){var e=t.options.renderer||this._getPaneRenderer(t.options.pane)||this.options.renderer||this._renderer;return e||(e=this._renderer=this._createRenderer()),this.hasLayer(e)||this.addLayer(e),e},_getPaneRenderer:function(t){if(t==="overlayPane"||t===void 0)return!1;var e=this._paneRenderers[t];return e===void 0&&(e=this._createRenderer({pane:t}),this._paneRenderers[t]=e),e},_createRenderer:function(t){return this.options.preferCanvas&&Bn(t)||An(t)}});var On=xe.extend({initialize:function(t,e){xe.prototype.initialize.call(this,this._boundsToLatLngs(t),e)},setBounds:function(t){return this.setLatLngs(this._boundsToLatLngs(t))},_boundsToLatLngs:function(t){return t=it(t),[t.getSouthWest(),t.getNorthWest(),t.getNorthEast(),t.getSouthEast()]}});function Qo(t,e){return new On(t,e)}Ve.create=di,Ve.pointsToPath=Je,Jt.geometryToLayer=si,Jt.coordsToLatLng=Hi,Jt.coordsToLatLngs=ai,Jt.latLngToCoords=ji,Jt.latLngsToCoords=hi,Jt.getFeature=we,Jt.asFeature=ui,V.mergeOptions({boxZoom:!0});var In=jt.extend({initialize:function(t){this._map=t,this._container=t._container,this._pane=t._panes.overlayPane,this._resetStateTimeout=0,t.on("unload",this._destroy,this)},addHooks:function(){I(this._container,"mousedown",this._onMouseDown,this)},removeHooks:function(){X(this._container,"mousedown",this._onMouseDown,this)},moved:function(){return this._moved},_destroy:function(){et(this._pane),delete this._pane},_resetState:function(){this._resetStateTimeout=0,this._moved=!1},_clearDeferredResetState:function(){this._resetStateTimeout!==0&&(clearTimeout(this._resetStateTimeout),this._resetStateTimeout=0)},_onMouseDown:function(t){if(!t.shiftKey||t.which!==1&&t.button!==1)return!1;this._clearDeferredResetState(),this._resetState(),Be(),Ti(),this._startPoint=this._map.mouseEventToContainerPoint(t),I(document,{contextmenu:ce,mousemove:this._onMouseMove,mouseup:this._onMouseUp,keydown:this._onKeyDown},this)},_onMouseMove:function(t){this._moved||(this._moved=!0,this._box=W("div","leaflet-zoom-box",this._container),Z(this._container,"leaflet-crosshair"),this._map.fire("boxzoomstart")),this._point=this._map.mouseEventToContainerPoint(t);var e=new Y(this._point,this._startPoint),i=e.getSize();st(this._box,e.min),this._box.style.width=i.x+"px",this._box.style.height=i.y+"px"},_finish:function(){this._moved&&(et(this._box),rt(this._container,"leaflet-crosshair")),Ae(),Si(),X(document,{contextmenu:ce,mousemove:this._onMouseMove,mouseup:this._onMouseUp,keydown:this._onKeyDown},this)},_onMouseUp:function(t){if(!(t.which!==1&&t.button!==1)&&(this._finish(),!!this._moved)){this._clearDeferredResetState(),this._resetStateTimeout=setTimeout(b(this._resetState,this),0);var e=new vt(this._map.containerPointToLatLng(this._startPoint),this._map.containerPointToLatLng(this._point));this._map.fitBounds(e).fire("boxzoomend",{boxZoomBounds:e})}},_onKeyDown:function(t){t.keyCode===27&&(this._finish(),this._clearDeferredResetState(),this._resetState())}});V.addInitHook("addHandler","boxZoom",In),V.mergeOptions({doubleClickZoom:!0});var Zn=jt.extend({addHooks:function(){this._map.on("dblclick",this._onDoubleClick,this)},removeHooks:function(){this._map.off("dblclick",this._onDoubleClick,this)},_onDoubleClick:function(t){var e=this._map,i=e.getZoom(),n=e.options.zoomDelta,r=t.originalEvent.shiftKey?i-n:i+n;e.options.doubleClickZoom==="center"?e.setZoom(r):e.setZoomAround(t.containerPoint,r)}});V.addInitHook("addHandler","doubleClickZoom",Zn),V.mergeOptions({dragging:!0,inertia:!0,inertiaDeceleration:3400,inertiaMaxSpeed:1/0,easeLinearity:.2,worldCopyJump:!1,maxBoundsViscosity:0});var Fn=jt.extend({addHooks:function(){if(!this._draggable){var t=this._map;this._draggable=new ee(t._mapPane,t._container),this._draggable.on({dragstart:this._onDragStart,drag:this._onDrag,dragend:this._onDragEnd},this),this._draggable.on("predrag",this._onPreDragLimit,this),t.options.worldCopyJump&&(this._draggable.on("predrag",this._onPreDragWrap,this),t.on("zoomend",this._onZoomEnd,this),t.whenReady(this._onZoomEnd,this))}Z(this._map._container,"leaflet-grab leaflet-touch-drag"),this._draggable.enable(),this._positions=[],this._times=[]},removeHooks:function(){rt(this._map._container,"leaflet-grab"),rt(this._map._container,"leaflet-touch-drag"),this._draggable.disable()},moved:function(){return this._draggable&&this._draggable._moved},moving:function(){return this._draggable&&this._draggable._moving},_onDragStart:function(){var t=this._map;if(t._stop(),this._map.options.maxBounds&&this._map.options.maxBoundsViscosity){var e=it(this._map.options.maxBounds);this._offsetLimit=gt(this._map.latLngToContainerPoint(e.getNorthWest()).multiplyBy(-1),this._map.latLngToContainerPoint(e.getSouthEast()).multiplyBy(-1).add(this._map.getSize())),this._viscosity=Math.min(1,Math.max(0,this._map.options.maxBoundsViscosity))}else this._offsetLimit=null;t.fire("movestart").fire("dragstart"),t.options.inertia&&(this._positions=[],this._times=[])},_onDrag:function(t){if(this._map.options.inertia){var e=this._lastTime=+new Date,i=this._lastPos=this._draggable._absPos||this._draggable._newPos;this._positions.push(i),this._times.push(e),this._prunePositions(e)}this._map.fire("move",t).fire("drag",t)},_prunePositions:function(t){for(;this._positions.length>1&&t-this._times[0]>50;)this._positions.shift(),this._times.shift()},_onZoomEnd:function(){var t=this._map.getSize().divideBy(2),e=this._map.latLngToLayerPoint([0,0]);this._initialWorldOffset=e.subtract(t).x,this._worldWidth=this._map.getPixelWorldBounds().getSize().x},_viscousLimit:function(t,e){return t-(t-e)*this._viscosity},_onPreDragLimit:function(){if(!(!this._viscosity||!this._offsetLimit)){var t=this._draggable._newPos.subtract(this._draggable._startPos),e=this._offsetLimit;t.x<e.min.x&&(t.x=this._viscousLimit(t.x,e.min.x)),t.y<e.min.y&&(t.y=this._viscousLimit(t.y,e.min.y)),t.x>e.max.x&&(t.x=this._viscousLimit(t.x,e.max.x)),t.y>e.max.y&&(t.y=this._viscousLimit(t.y,e.max.y)),this._draggable._newPos=this._draggable._startPos.add(t)}},_onPreDragWrap:function(){var t=this._worldWidth,e=Math.round(t/2),i=this._initialWorldOffset,n=this._draggable._newPos.x,r=(n-e+i)%t+e-i,a=(n+e+i)%t-e-i,l=Math.abs(r+i)<Math.abs(a+i)?r:a;this._draggable._absPos=this._draggable._newPos.clone(),this._draggable._newPos.x=l},_onDragEnd:function(t){var e=this._map,i=e.options,n=!i.inertia||t.noInertia||this._times.length<2;if(e.fire("dragend",t),n)e.fire("moveend");else{this._prunePositions(+new Date);var r=this._lastPos.subtract(this._positions[0]),a=(this._lastTime-this._times[0])/1e3,l=i.easeLinearity,f=r.multiplyBy(l/a),p=f.distanceTo([0,0]),P=Math.min(i.inertiaMaxSpeed,p),k=f.multiplyBy(P/p),A=P/(i.inertiaDeceleration*l),R=k.multiplyBy(-A/2).round();!R.x&&!R.y?e.fire("moveend"):(R=e._limitOffset(R,e.options.maxBounds),pt(function(){e.panBy(R,{duration:A,easeLinearity:l,noMoveStart:!0,animate:!0})}))}}});V.addInitHook("addHandler","dragging",Fn),V.mergeOptions({keyboard:!0,keyboardPanDelta:80});var Rn=jt.extend({keyCodes:{left:[37],right:[39],down:[40],up:[38],zoomIn:[187,107,61,171],zoomOut:[189,109,54,173]},initialize:function(t){this._map=t,this._setPanDelta(t.options.keyboardPanDelta),this._setZoomDelta(t.options.zoomDelta)},addHooks:function(){var t=this._map._container;t.tabIndex<=0&&(t.tabIndex="0"),I(t,{focus:this._onFocus,blur:this._onBlur,mousedown:this._onMouseDown},this),this._map.on({focus:this._addHooks,blur:this._removeHooks},this)},removeHooks:function(){this._removeHooks(),X(this._map._container,{focus:this._onFocus,blur:this._onBlur,mousedown:this._onMouseDown},this),this._map.off({focus:this._addHooks,blur:this._removeHooks},this)},_onMouseDown:function(){if(!this._focused){var t=document.body,e=document.documentElement,i=t.scrollTop||e.scrollTop,n=t.scrollLeft||e.scrollLeft;this._map._container.focus(),window.scrollTo(n,i)}},_onFocus:function(){this._focused=!0,this._map.fire("focus")},_onBlur:function(){this._focused=!1,this._map.fire("blur")},_setPanDelta:function(t){var e=this._panKeys={},i=this.keyCodes,n,r;for(n=0,r=i.left.length;n<r;n++)e[i.left[n]]=[-1*t,0];for(n=0,r=i.right.length;n<r;n++)e[i.right[n]]=[t,0];for(n=0,r=i.down.length;n<r;n++)e[i.down[n]]=[0,t];for(n=0,r=i.up.length;n<r;n++)e[i.up[n]]=[0,-1*t]},_setZoomDelta:function(t){var e=this._zoomKeys={},i=this.keyCodes,n,r;for(n=0,r=i.zoomIn.length;n<r;n++)e[i.zoomIn[n]]=t;for(n=0,r=i.zoomOut.length;n<r;n++)e[i.zoomOut[n]]=-t},_addHooks:function(){I(document,"keydown",this._onKeyDown,this)},_removeHooks:function(){X(document,"keydown",this._onKeyDown,this)},_onKeyDown:function(t){if(!(t.altKey||t.ctrlKey||t.metaKey)){var e=t.keyCode,i=this._map,n;if(e in this._panKeys){if(!i._panAnim||!i._panAnim._inProgress)if(n=this._panKeys[e],t.shiftKey&&(n=O(n).multiplyBy(3)),i.options.maxBounds&&(n=i._limitOffset(O(n),i.options.maxBounds)),i.options.worldCopyJump){var r=i.wrapLatLng(i.unproject(i.project(i.getCenter()).add(n)));i.panTo(r)}else i.panBy(n)}else if(e in this._zoomKeys)i.setZoom(i.getZoom()+(t.shiftKey?3:1)*this._zoomKeys[e]);else if(e===27&&i._popup&&i._popup.options.closeOnEscapeKey)i.closePopup();else return;ce(t)}}});V.addInitHook("addHandler","keyboard",Rn),V.mergeOptions({scrollWheelZoom:!0,wheelDebounceTime:40,wheelPxPerZoomLevel:60});var Dn=jt.extend({addHooks:function(){I(this._map._container,"wheel",this._onWheelScroll,this),this._delta=0},removeHooks:function(){X(this._map._container,"wheel",this._onWheelScroll,this)},_onWheelScroll:function(t){var e=un(t),i=this._map.options.wheelDebounceTime;this._delta+=e,this._lastMousePos=this._map.mouseEventToContainerPoint(t),this._startTime||(this._startTime=+new Date);var n=Math.max(i-(+new Date-this._startTime),0);clearTimeout(this._timer),this._timer=setTimeout(b(this._performZoom,this),n),ce(t)},_performZoom:function(){var t=this._map,e=t.getZoom(),i=this._map.options.zoomSnap||0;t._stop();var n=this._delta/(this._map.options.wheelPxPerZoomLevel*4),r=4*Math.log(2/(1+Math.exp(-Math.abs(n))))/Math.LN2,a=i?Math.ceil(r/i)*i:r,l=t._limitZoom(e+(this._delta>0?a:-a))-e;this._delta=0,this._startTime=null,l&&(t.options.scrollWheelZoom==="center"?t.setZoom(e+l):t.setZoomAround(this._lastMousePos,e+l))}});V.addInitHook("addHandler","scrollWheelZoom",Dn);var tr=600;V.mergeOptions({tapHold:z.touchNative&&z.safari&&z.mobile,tapTolerance:15});var Nn=jt.extend({addHooks:function(){I(this._map._container,"touchstart",this._onDown,this)},removeHooks:function(){X(this._map._container,"touchstart",this._onDown,this)},_onDown:function(t){if(clearTimeout(this._holdTimeout),t.touches.length===1){var e=t.touches[0];this._startPos=this._newPos=new B(e.clientX,e.clientY),this._holdTimeout=setTimeout(b(function(){this._cancel(),this._isTapValid()&&(I(document,"touchend",_t),I(document,"touchend touchcancel",this._cancelClickPrevent),this._simulateEvent("contextmenu",e))},this),tr),I(document,"touchend touchcancel contextmenu",this._cancel,this),I(document,"touchmove",this._onMove,this)}},_cancelClickPrevent:function t(){X(document,"touchend",_t),X(document,"touchend touchcancel",t)},_cancel:function(){clearTimeout(this._holdTimeout),X(document,"touchend touchcancel contextmenu",this._cancel,this),X(document,"touchmove",this._onMove,this)},_onMove:function(t){var e=t.touches[0];this._newPos=new B(e.clientX,e.clientY)},_isTapValid:function(){return this._newPos.distanceTo(this._startPos)<=this._map.options.tapTolerance},_simulateEvent:function(t,e){var i=new MouseEvent(t,{bubbles:!0,cancelable:!0,view:window,screenX:e.screenX,screenY:e.screenY,clientX:e.clientX,clientY:e.clientY});i._simulated=!0,e.target.dispatchEvent(i)}});V.addInitHook("addHandler","tapHold",Nn),V.mergeOptions({touchZoom:z.touch,bounceAtZoomLimits:!0});var Vn=jt.extend({addHooks:function(){Z(this._map._container,"leaflet-touch-zoom"),I(this._map._container,"touchstart",this._onTouchStart,this)},removeHooks:function(){rt(this._map._container,"leaflet-touch-zoom"),X(this._map._container,"touchstart",this._onTouchStart,this)},_onTouchStart:function(t){var e=this._map;if(!(!t.touches||t.touches.length!==2||e._animatingZoom||this._zooming)){var i=e.mouseEventToContainerPoint(t.touches[0]),n=e.mouseEventToContainerPoint(t.touches[1]);this._centerPoint=e.getSize()._divideBy(2),this._startLatLng=e.containerPointToLatLng(this._centerPoint),e.options.touchZoom!=="center"&&(this._pinchStartLatLng=e.containerPointToLatLng(i.add(n)._divideBy(2))),this._startDist=i.distanceTo(n),this._startZoom=e.getZoom(),this._moved=!1,this._zooming=!0,e._stop(),I(document,"touchmove",this._onTouchMove,this),I(document,"touchend touchcancel",this._onTouchEnd,this),_t(t)}},_onTouchMove:function(t){if(!(!t.touches||t.touches.length!==2||!this._zooming)){var e=this._map,i=e.mouseEventToContainerPoint(t.touches[0]),n=e.mouseEventToContainerPoint(t.touches[1]),r=i.distanceTo(n)/this._startDist;if(this._zoom=e.getScaleZoom(r,this._startZoom),!e.options.bounceAtZoomLimits&&(this._zoom<e.getMinZoom()&&r<1||this._zoom>e.getMaxZoom()&&r>1)&&(this._zoom=e._limitZoom(this._zoom)),e.options.touchZoom==="center"){if(this._center=this._startLatLng,r===1)return}else{var a=i._add(n)._divideBy(2)._subtract(this._centerPoint);if(r===1&&a.x===0&&a.y===0)return;this._center=e.unproject(e.project(this._pinchStartLatLng,this._zoom).subtract(a),this._zoom)}this._moved||(e._moveStart(!0,!1),this._moved=!0),Lt(this._animRequest);var l=b(e._move,e,this._center,this._zoom,{pinch:!0,round:!1},void 0);this._animRequest=pt(l,this,!0),_t(t)}},_onTouchEnd:function(){if(!this._moved||!this._zooming){this._zooming=!1;return}this._zooming=!1,Lt(this._animRequest),X(document,"touchmove",this._onTouchMove,this),X(document,"touchend touchcancel",this._onTouchEnd,this),this._map.options.zoomAnimation?this._map._animateZoom(this._center,this._map._limitZoom(this._zoom),!0,this._map.options.zoomSnap):this._map._resetView(this._center,this._map._limitZoom(this._zoom))}});V.addInitHook("addHandler","touchZoom",Vn),V.BoxZoom=In,V.DoubleClickZoom=Zn,V.Drag=Fn,V.Keyboard=Rn,V.ScrollWheelZoom=Dn,V.TapHold=Nn,V.TouchZoom=Vn,u.Bounds=Y,u.Browser=z,u.CRS=It,u.Canvas=En,u.Circle=Vi,u.CircleMarker=ri,u.Class=Ot,u.Control=Ft,u.DivIcon=Mn,u.DivOverlay=Gt,u.DomEvent=vo,u.DomUtil=mo,u.Draggable=ee,u.Evented=oe,u.FeatureGroup=qt,u.GeoJSON=Jt,u.GridLayer=De,u.Handler=jt,u.Icon=ye,u.ImageOverlay=li,u.LatLng=q,u.LatLngBounds=vt,u.Layer=Rt,u.LayerGroup=ve,u.LineUtil=Eo,u.Map=V,u.Marker=oi,u.Mixin=To,u.Path=ie,u.Point=B,u.PolyUtil=So,u.Polygon=xe,u.Polyline=Kt,u.Popup=ci,u.PosAnimation=ln,u.Projection=Bo,u.Rectangle=On,u.Renderer=Xt,u.SVG=Ve,u.SVGOverlay=kn,u.TileLayer=Pe,u.Tooltip=fi,u.Transformation=ke,u.Util=vi,u.VideoOverlay=Sn,u.bind=b,u.bounds=gt,u.canvas=Bn,u.circle=No,u.circleMarker=Do,u.control=Ze,u.divIcon=Jo,u.extend=y,u.featureGroup=Zo,u.geoJSON=Tn,u.geoJson=jo,u.gridLayer=Xo,u.icon=Fo,u.imageOverlay=Go,u.latLng=D,u.latLngBounds=it,u.layerGroup=Io,u.map=yo,u.marker=Ro,u.point=O,u.polygon=Ho,u.polyline=Vo,u.popup=qo,u.rectangle=Qo,u.setOptions=G,u.stamp=E,u.svg=An,u.svgOverlay=Uo,u.tileLayer=Cn,u.tooltip=Ko,u.transformation=re,u.version=m,u.videoOverlay=Wo;var er=window.L;u.noConflict=function(){return window.L=er,this},window.L=u}))})(He,He.exports)),He.exports}var Bt=yr();const Tr=cr(Bt);function Wt(_,d,u){return Object.freeze({instance:_,context:d,container:u})}function mi(_,d){return d==null?function(m,y){const C=K.useRef(void 0);return C.current||(C.current=_(m,y)),C}:function(m,y){const C=K.useRef(void 0);C.current||(C.current=_(m,y));const b=K.useRef(m),{instance:J}=C.current;return K.useEffect(function(){b.current!==m&&(d(J,m,b.current),b.current=m)},[J,m,d]),C}}function Kn(_,d){K.useEffect(function(){return(d.layerContainer??d.map).addLayer(_.instance),function(){var C;(C=d.layerContainer)==null||C.removeLayer(_.instance),d.map.removeLayer(_.instance)}},[d,_])}function Jn(_){return function(u){const m=_i(),y=_(je(u,m),m);return Un(m.map,u.attribution),Ki(y.current,u.eventHandlers),Kn(y.current,m),y}}function xr(_,d){const u=K.useRef(void 0);K.useEffect(function(){if(d.pathOptions!==u.current){const y=d.pathOptions??{};_.instance.setStyle(y),u.current=y}},[_,d])}function wr(_){return function(u){const m=_i(),y=_(je(u,m),m);return Ki(y.current,u.eventHandlers),Kn(y.current,m),xr(y.current,u),y}}function Xn(_,d){const u=mi(_,d),m=Jn(u);return qn(m)}function Yn(_,d){const u=mi(_),m=gr(u,d);return _r(m)}function gi(_,d){const u=mi(_,d),m=wr(u);return qn(m)}function $n(_,d){const u=mi(_,d),m=Jn(u);return mr(m)}function Qn(_,d,u){const{opacity:m,zIndex:y}=d;m!=null&&m!==u.opacity&&_.setOpacity(m),y!=null&&y!==u.zIndex&&_.setZIndex(y)}function Pr(){return _i().map}function Sr(_){const d=Pr();return K.useEffect(function(){return d.on(_),function(){d.off(_)}},[d,_]),d}const kr=gi(function({center:d,children:u,...m},y){const C=new Bt.CircleMarker(d,m);return Wt(C,be(y,{overlayContainer:C}))},fr),Mr=gi(function({data:d,...u},m){const y=new Bt.GeoJSON(d,u);return Wt(y,be(m,{overlayContainer:y}))},function(d,u,m){u.style!==m.style&&(u.style==null?d.resetStyle():d.setStyle(u.style))}),Cr=Xn(function({children:d,...u},m){const y=new Bt.LayerGroup([],u);return Wt(y,be(m,{layerContainer:y}))});function Lr({bounds:_,boundsOptions:d,center:u,children:m,className:y,id:C,placeholder:b,style:J,whenReady:E,zoom:ut,...U},j){const[mt]=K.useState({className:y,id:C,style:J}),[lt,Tt]=K.useState(null),G=K.useRef(void 0);K.useImperativeHandle(j,()=>(lt==null?void 0:lt.map)??null,[lt]);const At=K.useCallback(Dt=>{if(Dt!==null&&!G.current){const ot=new Bt.Map(Dt,U);G.current=ot,u!=null&&ut!=null?ot.setView(u,ut):_!=null&&ot.fitBounds(_,d),E!=null&&ot.whenReady(E),Tt(pr(ot))}},[]);K.useEffect(()=>()=>{lt==null||lt.map.remove()},[lt]);const Pt=lt?Ui.createElement(qi,{value:lt},m):b??null;return Ui.createElement("div",{...mt,ref:At},Pt)}const zr=K.forwardRef(Lr),Er=Xn(function({position:d,...u},m){const y=new Bt.Marker(d,u);return Wt(y,be(m,{overlayContainer:y}))},function(d,u,m){u.position!==m.position&&d.setLatLng(u.position),u.icon!=null&&u.icon!==m.icon&&d.setIcon(u.icon),u.zIndexOffset!=null&&u.zIndexOffset!==m.zIndexOffset&&d.setZIndexOffset(u.zIndexOffset),u.opacity!=null&&u.opacity!==m.opacity&&d.setOpacity(u.opacity),d.dragging!=null&&u.draggable!==m.draggable&&(u.draggable===!0?d.dragging.enable():d.dragging.disable())}),Br=gi(function({positions:d,...u},m){const y=new Bt.Polygon(d,u);return Wt(y,be(m,{overlayContainer:y}))},function(d,u,m){u.positions!==m.positions&&d.setLatLngs(u.positions)}),Ar=gi(function({positions:d,...u},m){const y=new Bt.Polyline(d,u);return Wt(y,be(m,{overlayContainer:y}))},function(d,u,m){u.positions!==m.positions&&d.setLatLngs(u.positions)}),Or=Yn(function(d,u){const m=new Bt.Popup(d,u.overlayContainer);return Wt(m,u)},function(d,u,{position:m},y){K.useEffect(function(){const{instance:b}=d;function J(ut){ut.popup===b&&(b.update(),y(!0))}function E(ut){ut.popup===b&&y(!1)}return u.map.on({popupopen:J,popupclose:E}),u.overlayContainer==null?(m!=null&&b.setLatLng(m),b.openOn(u.map)):u.overlayContainer.bindPopup(b),function(){var U;u.map.off({popupopen:J,popupclose:E}),(U=u.overlayContainer)==null||U.unbindPopup(),u.map.removeLayer(b)}},[d,u,y,m])}),Ir=$n(function({url:d,...u},m){const y=new Bt.TileLayer(d,je(u,m));return Wt(y,m)},function(d,u,m){Qn(d,u,m);const{url:y}=u;y!=null&&y!==m.url&&d.setUrl(y)}),Zr=Yn(function(d,u){const m=new Bt.Tooltip(d,u.overlayContainer);return Wt(m,u)},function(d,u,{position:m},y){K.useEffect(function(){const b=u.overlayContainer;if(b==null)return;const{instance:J}=d,E=U=>{U.tooltip===J&&(m!=null&&J.setLatLng(m),J.update(),y(!0))},ut=U=>{U.tooltip===J&&y(!1)};return b.on({tooltipopen:E,tooltipclose:ut}),b.bindTooltip(J),function(){b.off({tooltipopen:E,tooltipclose:ut}),b._map!=null&&b.unbindTooltip()}},[d,u,y,m])}),Fr=$n(function({eventHandlers:d,params:u={},url:m,...y},C){const b=new Bt.TileLayer.WMS(m,{...u,...je(y,C)});return Wt(b,C)},function(d,u,m){Qn(d,u,m),u.params!=null&&u.params!==m.params&&d.setParams(u.params)});(function(){function _(d){return this instanceof _?(this._canvas=d=typeof d=="string"?document.getElementById(d):d,this._ctx=d.getContext("2d"),this._width=d.width,this._height=d.height,this._max=1,void this.clear()):new _(d)}_.prototype={defaultRadius:25,defaultGradient:{.4:"blue",.6:"cyan",.7:"lime",.8:"yellow",1:"red"},data:function(d,u){return this._data=d,this},max:function(d){return this._max=d,this},add:function(d){return this._data.push(d),this},clear:function(){return this._data=[],this},radius:function(d,u){u=u||15;var m=this._circle=document.createElement("canvas"),y=m.getContext("2d"),C=this._r=d+u;return m.width=m.height=2*C,y.shadowOffsetX=y.shadowOffsetY=200,y.shadowBlur=u,y.shadowColor="black",y.beginPath(),y.arc(C-200,C-200,d,0,2*Math.PI,!0),y.closePath(),y.fill(),this},gradient:function(d){var u=document.createElement("canvas"),m=u.getContext("2d"),y=m.createLinearGradient(0,0,0,256);u.width=1,u.height=256;for(var C in d)y.addColorStop(C,d[C]);return m.fillStyle=y,m.fillRect(0,0,1,256),this._grad=m.getImageData(0,0,1,256).data,this},draw:function(d){this._circle||this.radius(this.defaultRadius),this._grad||this.gradient(this.defaultGradient);var u=this._ctx;u.clearRect(0,0,this._width,this._height);for(var m,y=0,C=this._data.length;C>y;y++)m=this._data[y],u.globalAlpha=Math.max(m[2]/this._max,d||.05),u.drawImage(this._circle,m[0]-this._r,m[1]-this._r);var b=u.getImageData(0,0,this._width,this._height);return this._colorize(b.data,this._grad),u.putImageData(b,0,0),this},_colorize:function(d,u){for(var m,y=3,C=d.length;C>y;y+=4)m=4*d[y],m&&(d[y-3]=u[m],d[y-2]=u[m+1],d[y-1]=u[m+2])}},window.simpleheat=_})(),L.HeatLayer=(L.Layer?L.Layer:L.Class).extend({initialize:function(_,d){this._latlngs=_,L.setOptions(this,d)},setLatLngs:function(_){return this._latlngs=_,this.redraw()},addLatLng:function(_){return this._latlngs.push(_),this.redraw()},setOptions:function(_){return L.setOptions(this,_),this._heat&&this._updateOptions(),this.redraw()},redraw:function(){return!this._heat||this._frame||this._map._animating||(this._frame=L.Util.requestAnimFrame(this._redraw,this)),this},onAdd:function(_){this._map=_,this._canvas||this._initCanvas(),_._panes.overlayPane.appendChild(this._canvas),_.on("moveend",this._reset,this),_.options.zoomAnimation&&L.Browser.any3d&&_.on("zoomanim",this._animateZoom,this),this._reset()},onRemove:function(_){_.getPanes().overlayPane.removeChild(this._canvas),_.off("moveend",this._reset,this),_.options.zoomAnimation&&_.off("zoomanim",this._animateZoom,this)},addTo:function(_){return _.addLayer(this),this},_initCanvas:function(){var _=this._canvas=L.DomUtil.create("canvas","leaflet-heatmap-layer leaflet-layer"),d=L.DomUtil.testProp(["transformOrigin","WebkitTransformOrigin","msTransformOrigin"]);_.style[d]="50% 50%";var u=this._map.getSize();_.width=u.x,_.height=u.y;var m=this._map.options.zoomAnimation&&L.Browser.any3d;L.DomUtil.addClass(_,"leaflet-zoom-"+(m?"animated":"hide")),this._heat=simpleheat(_),this._updateOptions()},_updateOptions:function(){this._heat.radius(this.options.radius||this._heat.defaultRadius,this.options.blur),this.options.gradient&&this._heat.gradient(this.options.gradient),this.options.max&&this._heat.max(this.options.max)},_reset:function(){var _=this._map.containerPointToLayerPoint([0,0]);L.DomUtil.setPosition(this._canvas,_);var d=this._map.getSize();this._heat._width!==d.x&&(this._canvas.width=this._heat._width=d.x),this._heat._height!==d.y&&(this._canvas.height=this._heat._height=d.y),this._redraw()},_redraw:function(){var _,d,u,m,y,C,b,J,E,ut=[],U=this._heat._r,j=this._map.getSize(),mt=new L.Bounds(L.point([-U,-U]),j.add([U,U])),lt=this.options.max===void 0?1:this.options.max,Tt=this.options.maxZoom===void 0?this._map.getMaxZoom():this.options.maxZoom,G=1/Math.pow(2,Math.max(0,Math.min(Tt-this._map.getZoom(),12))),At=U/2,Pt=[],Dt=this._map._getMapPanePos(),ot=Dt.x%At,ne=Dt.y%At;for(_=0,d=this._latlngs.length;d>_;_++)if(u=this._map.latLngToContainerPoint(this._latlngs[_]),mt.contains(u)){y=Math.floor((u.x-ot)/At)+2,C=Math.floor((u.y-ne)/At)+2;var Yt=this._latlngs[_].alt!==void 0?this._latlngs[_].alt:this._latlngs[_][2]!==void 0?+this._latlngs[_][2]:1;E=Yt*G,Pt[C]=Pt[C]||[],m=Pt[C][y],m?(m[0]=(m[0]*m[2]+u.x*E)/(m[2]+E),m[1]=(m[1]*m[2]+u.y*E)/(m[2]+E),m[2]+=E):Pt[C][y]=[u.x,u.y,E]}for(_=0,d=Pt.length;d>_;_++)if(Pt[_])for(b=0,J=Pt[_].length;J>b;b++)m=Pt[_][b],m&&ut.push([Math.round(m[0]),Math.round(m[1]),Math.min(m[2],lt)]);this._heat.data(ut).draw(this.options.minOpacity),this._frame=null},_animateZoom:function(_){var d=this._map.getZoomScale(_.zoom),u=this._map._getCenterOffset(_.center)._multiplyBy(-d).subtract(this._map._getMapPanePos());L.DomUtil.setTransform?L.DomUtil.setTransform(this._canvas,u,d):this._canvas.style[L.DomUtil.TRANSFORM]=L.DomUtil.getTranslateString(u)+" scale("+d+")"}}),L.heatLayer=function(_,d){return new L.HeatLayer(_,d)};(function(){function _(o,s,h){try{return window.URL.createObjectURL(new Blob([Uint8Array.from(o.split("").map(function(c){return c.charCodeAt(0)}))],{type:s}))}catch{return"data:"+s+","+o}}(function(o){if(o.fetch)return;var s={searchParams:"URLSearchParams"in o,iterable:"Symbol"in o&&"iterator"in Symbol,blob:"FileReader"in o&&"Blob"in o&&(function(){try{return new Blob,!0}catch{return!1}})(),formData:"FormData"in o,arrayBuffer:"ArrayBuffer"in o};if(s.arrayBuffer)var h=["[object Int8Array]","[object Uint8Array]","[object Uint8ClampedArray]","[object Int16Array]","[object Uint16Array]","[object Int32Array]","[object Uint32Array]","[object Float32Array]","[object Float64Array]"],c=function(v){return v&&DataView.prototype.isPrototypeOf(v)},g=ArrayBuffer.isView||function(v){return v&&h.indexOf(Object.prototype.toString.call(v))>-1};function w(v){if(typeof v!="string"&&(v=String(v)),/[^a-z0-9\-#$%&'*+.\^_`|~]/i.test(v))throw new TypeError("Invalid character in header field name");return v.toLowerCase()}function x(v){return typeof v!="string"&&(v=String(v)),v}function M(v){var S={next:function(){var F=v.shift();return{done:F===void 0,value:F}}};return s.iterable&&(S[Symbol.iterator]=function(){return S}),S}function T(v){this.map={},v instanceof T?v.forEach(function(S,F){this.append(F,S)},this):Array.isArray(v)?v.forEach(function(S){this.append(S[0],S[1])},this):v&&Object.getOwnPropertyNames(v).forEach(function(S){this.append(S,v[S])},this)}T.prototype.append=function(v,S){v=w(v),S=x(S);var F=this.map[v];this.map[v]=F?F+","+S:S},T.prototype.delete=function(v){delete this.map[w(v)]},T.prototype.get=function(v){return v=w(v),this.has(v)?this.map[v]:null},T.prototype.has=function(v){return this.map.hasOwnProperty(w(v))},T.prototype.set=function(v,S){this.map[w(v)]=x(S)},T.prototype.forEach=function(v,S){var F=this;for(var ht in this.map)F.map.hasOwnProperty(ht)&&v.call(S,F.map[ht],ht,F)},T.prototype.keys=function(){var v=[];return this.forEach(function(S,F){v.push(F)}),M(v)},T.prototype.values=function(){var v=[];return this.forEach(function(S){v.push(S)}),M(v)},T.prototype.entries=function(){var v=[];return this.forEach(function(S,F){v.push([F,S])}),M(v)},s.iterable&&(T.prototype[Symbol.iterator]=T.prototype.entries);function N(v){if(v.bodyUsed)return Promise.reject(new TypeError("Already read"));v.bodyUsed=!0}function H(v){return new Promise(function(S,F){v.onload=function(){S(v.result)},v.onerror=function(){F(v.error)}})}function $(v){var S=new FileReader,F=H(S);return S.readAsArrayBuffer(v),F}function ct(v){var S=new FileReader,F=H(S);return S.readAsText(v),F}function nt(v){for(var S=new Uint8Array(v),F=new Array(S.length),ht=0;ht<S.length;ht++)F[ht]=String.fromCharCode(S[ht]);return F.join("")}function ft(v){if(v.slice)return v.slice(0);var S=new Uint8Array(v.byteLength);return S.set(new Uint8Array(v)),S.buffer}function Q(){return this.bodyUsed=!1,this._initBody=function(v){if(this._bodyInit=v,!v)this._bodyText="";else if(typeof v=="string")this._bodyText=v;else if(s.blob&&Blob.prototype.isPrototypeOf(v))this._bodyBlob=v;else if(s.formData&&FormData.prototype.isPrototypeOf(v))this._bodyFormData=v;else if(s.searchParams&&URLSearchParams.prototype.isPrototypeOf(v))this._bodyText=v.toString();else if(s.arrayBuffer&&s.blob&&c(v))this._bodyArrayBuffer=ft(v.buffer),this._bodyInit=new Blob([this._bodyArrayBuffer]);else if(s.arrayBuffer&&(ArrayBuffer.prototype.isPrototypeOf(v)||g(v)))this._bodyArrayBuffer=ft(v);else throw new Error("unsupported BodyInit type");this.headers.get("content-type")||(typeof v=="string"?this.headers.set("content-type","text/plain;charset=UTF-8"):this._bodyBlob&&this._bodyBlob.type?this.headers.set("content-type",this._bodyBlob.type):s.searchParams&&URLSearchParams.prototype.isPrototypeOf(v)&&this.headers.set("content-type","application/x-www-form-urlencoded;charset=UTF-8"))},s.blob&&(this.blob=function(){var v=N(this);if(v)return v;if(this._bodyBlob)return Promise.resolve(this._bodyBlob);if(this._bodyArrayBuffer)return Promise.resolve(new Blob([this._bodyArrayBuffer]));if(this._bodyFormData)throw new Error("could not read FormData body as blob");return Promise.resolve(new Blob([this._bodyText]))},this.arrayBuffer=function(){return this._bodyArrayBuffer?N(this)||Promise.resolve(this._bodyArrayBuffer):this.blob().then($)}),this.text=function(){var v=N(this);if(v)return v;if(this._bodyBlob)return ct(this._bodyBlob);if(this._bodyArrayBuffer)return Promise.resolve(nt(this._bodyArrayBuffer));if(this._bodyFormData)throw new Error("could not read FormData body as text");return Promise.resolve(this._bodyText)},s.formData&&(this.formData=function(){return this.text().then(Ce)}),this.json=function(){return this.text().then(JSON.parse)},this}var Zt=["DELETE","GET","HEAD","OPTIONS","POST","PUT"];function te(v){var S=v.toUpperCase();return Zt.indexOf(S)>-1?S:v}function yt(v,S){S=S||{};var F=S.body;if(v instanceof yt){if(v.bodyUsed)throw new TypeError("Already read");this.url=v.url,this.credentials=v.credentials,S.headers||(this.headers=new T(v.headers)),this.method=v.method,this.mode=v.mode,!F&&v._bodyInit!=null&&(F=v._bodyInit,v.bodyUsed=!0)}else this.url=String(v);if(this.credentials=S.credentials||this.credentials||"omit",(S.headers||!this.headers)&&(this.headers=new T(S.headers)),this.method=te(S.method||this.method||"GET"),this.mode=S.mode||this.mode||null,this.referrer=null,(this.method==="GET"||this.method==="HEAD")&&F)throw new TypeError("Body not allowed for GET or HEAD requests");this._initBody(F)}yt.prototype.clone=function(){return new yt(this,{body:this._bodyInit})};function Ce(v){var S=new FormData;return v.trim().split("&").forEach(function(F){if(F){var ht=F.split("="),St=ht.shift().replace(/\+/g," "),tt=ht.join("=").replace(/\+/g," ");S.append(decodeURIComponent(St),decodeURIComponent(tt))}}),S}function yi(v){var S=new T;return v.split(/\r?\n/).forEach(function(F){var ht=F.split(":"),St=ht.shift().trim();if(St){var tt=ht.join(":").trim();S.append(St,tt)}}),S}Q.call(yt.prototype);function Mt(v,S){S||(S={}),this.type="default",this.status="status"in S?S.status:200,this.ok=this.status>=200&&this.status<300,this.statusText="statusText"in S?S.statusText:"OK",this.headers=new T(S.headers),this.url=S.url||"",this._initBody(v)}Q.call(Mt.prototype),Mt.prototype.clone=function(){return new Mt(this._bodyInit,{status:this.status,statusText:this.statusText,headers:new T(this.headers),url:this.url})},Mt.error=function(){var v=new Mt(null,{status:0,statusText:""});return v.type="error",v};var Xe=[301,302,303,307,308];Mt.redirect=function(v,S){if(Xe.indexOf(S)===-1)throw new RangeError("Invalid status code");return new Mt(null,{status:S,headers:{location:v}})},o.Headers=T,o.Request=yt,o.Response=Mt,o.fetch=function(v,S){return new Promise(function(F,ht){var St=new yt(v,S),tt=new XMLHttpRequest;tt.onload=function(){var se={status:tt.status,statusText:tt.statusText,headers:yi(tt.getAllResponseHeaders()||"")};se.url="responseURL"in tt?tt.responseURL:se.headers.get("X-Request-URL");var ae="response"in tt?tt.response:tt.responseText;F(new Mt(ae,se))},tt.onerror=function(){ht(new TypeError("Network request failed"))},tt.ontimeout=function(){ht(new TypeError("Network request failed"))},tt.open(St.method,St.url,!0),St.credentials==="include"&&(tt.withCredentials=!0),"responseType"in tt&&s.blob&&(tt.responseType="blob"),St.headers.forEach(function(se,ae){tt.setRequestHeader(ae,se)}),tt.send(typeof St._bodyInit>"u"?null:St._bodyInit)})},o.fetch.polyfill=!0})(typeof self<"u"?self:void 0);var d=function(o,s,h,c,g){var w,x,M=g*8-c-1,T=(1<<M)-1,N=T>>1,H=-7,$=h?g-1:0,ct=h?-1:1,nt=o[s+$];for($+=ct,w=nt&(1<<-H)-1,nt>>=-H,H+=M;H>0;w=w*256+o[s+$],$+=ct,H-=8);for(x=w&(1<<-H)-1,w>>=-H,H+=c;H>0;x=x*256+o[s+$],$+=ct,H-=8);if(w===0)w=1-N;else{if(w===T)return x?NaN:(nt?-1:1)*(1/0);x=x+Math.pow(2,c),w=w-N}return(nt?-1:1)*x*Math.pow(2,w-c)},u=function(o,s,h,c,g,w){var x,M,T,N=w*8-g-1,H=(1<<N)-1,$=H>>1,ct=g===23?Math.pow(2,-24)-Math.pow(2,-77):0,nt=c?0:w-1,ft=c?1:-1,Q=s<0||s===0&&1/s<0?1:0;for(s=Math.abs(s),isNaN(s)||s===1/0?(M=isNaN(s)?1:0,x=H):(x=Math.floor(Math.log(s)/Math.LN2),s*(T=Math.pow(2,-x))<1&&(x--,T*=2),x+$>=1?s+=ct/T:s+=ct*Math.pow(2,1-$),s*T>=2&&(x++,T/=2),x+$>=H?(M=0,x=H):x+$>=1?(M=(s*T-1)*Math.pow(2,g),x=x+$):(M=s*Math.pow(2,$-1)*Math.pow(2,g),x=0));g>=8;o[h+nt]=M&255,nt+=ft,M/=256,g-=8);for(x=x<<g|M,N+=g;N>0;o[h+nt]=x&255,nt+=ft,x/=256,N-=8);o[h+nt-ft]|=Q*128},m={read:d,write:u},y=b,C=m;function b(o){this.buf=ArrayBuffer.isView&&ArrayBuffer.isView(o)?o:new Uint8Array(o||0),this.pos=0,this.type=0,this.length=this.buf.length}b.Varint=0,b.Fixed64=1,b.Bytes=2,b.Fixed32=5;var J=65536*65536,E=1/J;b.prototype={destroy:function(){this.buf=null},readFields:function(o,s,h){var c=this;for(h=h||this.length;this.pos<h;){var g=c.readVarint(),w=g>>3,x=c.pos;c.type=g&7,o(w,s,c),c.pos===x&&c.skip(g)}return s},readMessage:function(o,s){return this.readFields(o,s,this.readVarint()+this.pos)},readFixed32:function(){var o=$t(this.buf,this.pos);return this.pos+=4,o},readSFixed32:function(){var o=pt(this.buf,this.pos);return this.pos+=4,o},readFixed64:function(){var o=$t(this.buf,this.pos)+$t(this.buf,this.pos+4)*J;return this.pos+=8,o},readSFixed64:function(){var o=$t(this.buf,this.pos)+pt(this.buf,this.pos+4)*J;return this.pos+=8,o},readFloat:function(){var o=C.read(this.buf,this.pos,!0,23,4);return this.pos+=4,o},readDouble:function(){var o=C.read(this.buf,this.pos,!0,52,8);return this.pos+=8,o},readVarint:function(o){var s=this.buf,h,c;return c=s[this.pos++],h=c&127,c<128||(c=s[this.pos++],h|=(c&127)<<7,c<128)||(c=s[this.pos++],h|=(c&127)<<14,c<128)||(c=s[this.pos++],h|=(c&127)<<21,c<128)?h:(c=s[this.pos],h|=(c&15)<<28,ut(h,o,this))},readVarint64:function(){return this.readVarint(!0)},readSVarint:function(){var o=this.readVarint();return o%2===1?(o+1)/-2:o/2},readBoolean:function(){return!!this.readVarint()},readString:function(){var o=this.readVarint()+this.pos,s=Lt(this.buf,this.pos,o);return this.pos=o,s},readBytes:function(){var o=this.readVarint()+this.pos,s=this.buf.subarray(this.pos,o);return this.pos=o,s},readPackedVarint:function(o,s){var h=this,c=U(this);for(o=o||[];this.pos<c;)o.push(h.readVarint(s));return o},readPackedSVarint:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readSVarint());return o},readPackedBoolean:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readBoolean());return o},readPackedFloat:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readFloat());return o},readPackedDouble:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readDouble());return o},readPackedFixed32:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readFixed32());return o},readPackedSFixed32:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readSFixed32());return o},readPackedFixed64:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readFixed64());return o},readPackedSFixed64:function(o){var s=this,h=U(this);for(o=o||[];this.pos<h;)o.push(s.readSFixed64());return o},skip:function(o){var s=o&7;if(s===b.Varint)for(;this.buf[this.pos++]>127;);else if(s===b.Bytes)this.pos=this.readVarint()+this.pos;else if(s===b.Fixed32)this.pos+=4;else if(s===b.Fixed64)this.pos+=8;else throw new Error("Unimplemented type: "+s)},writeTag:function(o,s){this.writeVarint(o<<3|s)},realloc:function(o){for(var s=this.length||16;s<this.pos+o;)s*=2;if(s!==this.length){var h=new Uint8Array(s);h.set(this.buf),this.buf=h,this.length=s}},finish:function(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)},writeFixed32:function(o){this.realloc(4),Ut(this.buf,o,this.pos),this.pos+=4},writeSFixed32:function(o){this.realloc(4),Ut(this.buf,o,this.pos),this.pos+=4},writeFixed64:function(o){this.realloc(8),Ut(this.buf,o&-1,this.pos),Ut(this.buf,Math.floor(o*E),this.pos+4),this.pos+=8},writeSFixed64:function(o){this.realloc(8),Ut(this.buf,o&-1,this.pos),Ut(this.buf,Math.floor(o*E),this.pos+4),this.pos+=8},writeVarint:function(o){if(o=+o||0,o>268435455||o<0){mt(o,this);return}this.realloc(4),this.buf[this.pos++]=o&127|(o>127?128:0),!(o<=127)&&(this.buf[this.pos++]=(o>>>=7)&127|(o>127?128:0),!(o<=127)&&(this.buf[this.pos++]=(o>>>=7)&127|(o>127?128:0),!(o<=127)&&(this.buf[this.pos++]=o>>>7&127)))},writeSVarint:function(o){this.writeVarint(o<0?-o*2-1:o*2)},writeBoolean:function(o){this.writeVarint(!!o)},writeString:function(o){o=String(o),this.realloc(o.length*4),this.pos++;var s=this.pos;this.pos=vi(this.buf,o,this.pos);var h=this.pos-s;h>=128&&G(s,h,this),this.pos=s-1,this.writeVarint(h),this.pos+=h},writeFloat:function(o){this.realloc(4),C.write(this.buf,o,this.pos,!0,23,4),this.pos+=4},writeDouble:function(o){this.realloc(8),C.write(this.buf,o,this.pos,!0,52,8),this.pos+=8},writeBytes:function(o){var s=this,h=o.length;this.writeVarint(h),this.realloc(h);for(var c=0;c<h;c++)s.buf[s.pos++]=o[c]},writeRawMessage:function(o,s){this.pos++;var h=this.pos;o(s,this);var c=this.pos-h;c>=128&&G(h,c,this),this.pos=h-1,this.writeVarint(c),this.pos+=c},writeMessage:function(o,s,h){this.writeTag(o,b.Bytes),this.writeRawMessage(s,h)},writePackedVarint:function(o,s){this.writeMessage(o,At,s)},writePackedSVarint:function(o,s){this.writeMessage(o,Pt,s)},writePackedBoolean:function(o,s){this.writeMessage(o,ne,s)},writePackedFloat:function(o,s){this.writeMessage(o,Dt,s)},writePackedDouble:function(o,s){this.writeMessage(o,ot,s)},writePackedFixed32:function(o,s){this.writeMessage(o,Yt,s)},writePackedSFixed32:function(o,s){this.writeMessage(o,Te,s)},writePackedFixed64:function(o,s){this.writeMessage(o,Ge,s)},writePackedSFixed64:function(o,s){this.writeMessage(o,We,s)},writeBytesField:function(o,s){this.writeTag(o,b.Bytes),this.writeBytes(s)},writeFixed32Field:function(o,s){this.writeTag(o,b.Fixed32),this.writeFixed32(s)},writeSFixed32Field:function(o,s){this.writeTag(o,b.Fixed32),this.writeSFixed32(s)},writeFixed64Field:function(o,s){this.writeTag(o,b.Fixed64),this.writeFixed64(s)},writeSFixed64Field:function(o,s){this.writeTag(o,b.Fixed64),this.writeSFixed64(s)},writeVarintField:function(o,s){this.writeTag(o,b.Varint),this.writeVarint(s)},writeSVarintField:function(o,s){this.writeTag(o,b.Varint),this.writeSVarint(s)},writeStringField:function(o,s){this.writeTag(o,b.Bytes),this.writeString(s)},writeFloatField:function(o,s){this.writeTag(o,b.Fixed32),this.writeFloat(s)},writeDoubleField:function(o,s){this.writeTag(o,b.Fixed64),this.writeDouble(s)},writeBooleanField:function(o,s){this.writeVarintField(o,!!s)}};function ut(o,s,h){var c=h.buf,g,w;if(w=c[h.pos++],g=(w&112)>>4,w<128||(w=c[h.pos++],g|=(w&127)<<3,w<128)||(w=c[h.pos++],g|=(w&127)<<10,w<128)||(w=c[h.pos++],g|=(w&127)<<17,w<128)||(w=c[h.pos++],g|=(w&127)<<24,w<128)||(w=c[h.pos++],g|=(w&1)<<31,w<128))return j(o,g,s);throw new Error("Expected varint not more than 10 bytes")}function U(o){return o.type===b.Bytes?o.readVarint()+o.pos:o.pos+1}function j(o,s,h){return h?s*4294967296+(o>>>0):(s>>>0)*4294967296+(o>>>0)}function mt(o,s){var h,c;if(o>=0?(h=o%4294967296|0,c=o/4294967296|0):(h=~(-o%4294967296),c=~(-o/4294967296),h^4294967295?h=h+1|0:(h=0,c=c+1|0)),o>=18446744073709552e3||o<-18446744073709552e3)throw new Error("Given varint doesn't fit into 10 bytes");s.realloc(10),lt(h,c,s),Tt(c,s)}function lt(o,s,h){h.buf[h.pos++]=o&127|128,o>>>=7,h.buf[h.pos++]=o&127|128,o>>>=7,h.buf[h.pos++]=o&127|128,o>>>=7,h.buf[h.pos++]=o&127|128,o>>>=7,h.buf[h.pos]=o&127}function Tt(o,s){var h=(o&7)<<4;s.buf[s.pos++]|=h|((o>>>=3)?128:0),o&&(s.buf[s.pos++]=o&127|((o>>>=7)?128:0),o&&(s.buf[s.pos++]=o&127|((o>>>=7)?128:0),o&&(s.buf[s.pos++]=o&127|((o>>>=7)?128:0),o&&(s.buf[s.pos++]=o&127|((o>>>=7)?128:0),o&&(s.buf[s.pos++]=o&127)))))}function G(o,s,h){var c=s<=16383?1:s<=2097151?2:s<=268435455?3:Math.ceil(Math.log(s)/(Math.LN2*7));h.realloc(c);for(var g=h.pos-1;g>=o;g--)h.buf[g+c]=h.buf[g]}function At(o,s){for(var h=0;h<o.length;h++)s.writeVarint(o[h])}function Pt(o,s){for(var h=0;h<o.length;h++)s.writeSVarint(o[h])}function Dt(o,s){for(var h=0;h<o.length;h++)s.writeFloat(o[h])}function ot(o,s){for(var h=0;h<o.length;h++)s.writeDouble(o[h])}function ne(o,s){for(var h=0;h<o.length;h++)s.writeBoolean(o[h])}function Yt(o,s){for(var h=0;h<o.length;h++)s.writeFixed32(o[h])}function Te(o,s){for(var h=0;h<o.length;h++)s.writeSFixed32(o[h])}function Ge(o,s){for(var h=0;h<o.length;h++)s.writeFixed64(o[h])}function We(o,s){for(var h=0;h<o.length;h++)s.writeSFixed64(o[h])}function $t(o,s){return(o[s]|o[s+1]<<8|o[s+2]<<16)+o[s+3]*16777216}function Ut(o,s,h){o[h]=s,o[h+1]=s>>>8,o[h+2]=s>>>16,o[h+3]=s>>>24}function pt(o,s){return(o[s]|o[s+1]<<8|o[s+2]<<16)+(o[s+3]<<24)}function Lt(o,s,h){for(var c="",g=s;g<h;){var w=o[g],x=null,M=w>239?4:w>223?3:w>191?2:1;if(g+M>h)break;var T,N,H;M===1?w<128&&(x=w):M===2?(T=o[g+1],(T&192)===128&&(x=(w&31)<<6|T&63,x<=127&&(x=null))):M===3?(T=o[g+1],N=o[g+2],(T&192)===128&&(N&192)===128&&(x=(w&15)<<12|(T&63)<<6|N&63,(x<=2047||x>=55296&&x<=57343)&&(x=null))):M===4&&(T=o[g+1],N=o[g+2],H=o[g+3],(T&192)===128&&(N&192)===128&&(H&192)===128&&(x=(w&15)<<18|(T&63)<<12|(N&63)<<6|H&63,(x<=65535||x>=1114112)&&(x=null))),x===null?(x=65533,M=1):x>65535&&(x-=65536,c+=String.fromCharCode(x>>>10&1023|55296),x=56320|x&1023),c+=String.fromCharCode(x),g+=M}return c}function vi(o,s,h){for(var c=0,g,w;c<s.length;c++){if(g=s.charCodeAt(c),g>55295&&g<57344)if(w)if(g<56320){o[h++]=239,o[h++]=191,o[h++]=189,w=g;continue}else g=w-55296<<10|g-56320|65536,w=null;else{g>56319||c+1===s.length?(o[h++]=239,o[h++]=191,o[h++]=189):w=g;continue}else w&&(o[h++]=239,o[h++]=191,o[h++]=189,w=null);g<128?o[h++]=g:(g<2048?o[h++]=g>>6|192:(g<65536?o[h++]=g>>12|224:(o[h++]=g>>18|240,o[h++]=g>>12&63|128),o[h++]=g>>6&63|128),o[h++]=g&63|128)}return h}var Ot=Qt;function Qt(o,s){this.x=o,this.y=s}Qt.prototype={clone:function(){return new Qt(this.x,this.y)},add:function(o){return this.clone()._add(o)},sub:function(o){return this.clone()._sub(o)},mult:function(o){return this.clone()._mult(o)},div:function(o){return this.clone()._div(o)},rotate:function(o){return this.clone()._rotate(o)},matMult:function(o){return this.clone()._matMult(o)},unit:function(){return this.clone()._unit()},perp:function(){return this.clone()._perp()},round:function(){return this.clone()._round()},mag:function(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals:function(o){return this.x===o.x&&this.y===o.y},dist:function(o){return Math.sqrt(this.distSqr(o))},distSqr:function(o){var s=o.x-this.x,h=o.y-this.y;return s*s+h*h},angle:function(){return Math.atan2(this.y,this.x)},angleTo:function(o){return Math.atan2(this.y-o.y,this.x-o.x)},angleWith:function(o){return this.angleWithSep(o.x,o.y)},angleWithSep:function(o,s){return Math.atan2(this.x*s-this.y*o,this.x*o+this.y*s)},_matMult:function(o){var s=o[0]*this.x+o[1]*this.y,h=o[2]*this.x+o[3]*this.y;return this.x=s,this.y=h,this},_add:function(o){return this.x+=o.x,this.y+=o.y,this},_sub:function(o){return this.x-=o.x,this.y-=o.y,this},_mult:function(o){return this.x*=o,this.y*=o,this},_div:function(o){return this.x/=o,this.y/=o,this},_unit:function(){return this._div(this.mag()),this},_perp:function(){var o=this.y;return this.y=this.x,this.x=-o,this},_rotate:function(o){var s=Math.cos(o),h=Math.sin(o),c=s*this.x-h*this.y,g=h*this.x+s*this.y;return this.x=c,this.y=g,this},_round:function(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}},Qt.convert=function(o){return o instanceof Qt?o:Array.isArray(o)?new Qt(o[0],o[1]):o};var xt=Ot,oe=B;function B(o,s,h,c,g){this.properties={},this.extent=h,this.type=0,this._pbf=o,this._geometry=-1,this._keys=c,this._values=g,o.readFields(Ue,this,s)}function Ue(o,s,h){o==1?s.id=h.readVarint():o==2?O(h,s):o==3?s.type=h.readVarint():o==4&&(s._geometry=h.pos)}function O(o,s){for(var h=o.readVarint()+o.pos;o.pos<h;){var c=s._keys[o.readVarint()],g=s._values[o.readVarint()];s.properties[c]=g}}B.types=["Unknown","Point","LineString","Polygon"],B.prototype.loadGeometry=function(){var o=this._pbf;o.pos=this._geometry;for(var s=o.readVarint()+o.pos,h=1,c=0,g=0,w=0,x=[],M;o.pos<s;){if(!c){var T=o.readVarint();h=T&7,c=T>>3}if(c--,h===1||h===2)g+=o.readSVarint(),w+=o.readSVarint(),h===1&&(M&&x.push(M),M=[]),M.push(new xt(g,w));else if(h===7)M&&M.push(M[0].clone());else throw new Error("unknown command "+h)}return M&&x.push(M),x},B.prototype.bbox=function(){var o=this._pbf;o.pos=this._geometry;for(var s=o.readVarint()+o.pos,h=1,c=0,g=0,w=0,x=1/0,M=-1/0,T=1/0,N=-1/0;o.pos<s;){if(!c){var H=o.readVarint();h=H&7,c=H>>3}if(c--,h===1||h===2)g+=o.readSVarint(),w+=o.readSVarint(),g<x&&(x=g),g>M&&(M=g),w<T&&(T=w),w>N&&(N=w);else if(h!==7)throw new Error("unknown command "+h)}return[x,T,M,N]},B.prototype.toGeoJSON=function(o,s,h){var c=this.extent*Math.pow(2,h),g=this.extent*o,w=this.extent*s,x=this.loadGeometry(),M=B.types[this.type],T,N;function H(nt){for(var ft=0;ft<nt.length;ft++){var Q=nt[ft],Zt=180-(Q.y+w)*360/c;nt[ft]=[(Q.x+g)*360/c-180,360/Math.PI*Math.atan(Math.exp(Zt*Math.PI/180))-90]}}switch(this.type){case 1:var $=[];for(T=0;T<x.length;T++)$[T]=x[T][0];x=$,H(x);break;case 2:for(T=0;T<x.length;T++)H(x[T]);break;case 3:for(x=Y(x),T=0;T<x.length;T++)for(N=0;N<x[T].length;N++)H(x[T][N]);break}x.length===1?x=x[0]:M="Multi"+M;var ct={type:"Feature",geometry:{type:M,coordinates:x},properties:this.properties};return"id"in this&&(ct.id=this.id),ct};function Y(o){var s=o.length;if(s<=1)return[o];for(var h=[],c,g,w=0;w<s;w++){var x=gt(o[w]);x!==0&&(g===void 0&&(g=x<0),g===x<0?(c&&h.push(c),c=[o[w]]):c.push(o[w]))}return c&&h.push(c),h}function gt(o){for(var s=0,h=0,c=o.length,g=c-1,w,x;h<c;g=h++)w=o[h],x=o[g],s+=(x.x-w.x)*(w.y+x.y);return s}var vt=oe,it=q;function q(o,s){this.version=1,this.name=null,this.extent=4096,this.length=0,this._pbf=o,this._keys=[],this._values=[],this._features=[],o.readFields(D,this,s),this.length=this._features.length}function D(o,s,h){o===15?s.version=h.readVarint():o===1?s.name=h.readString():o===5?s.extent=h.readVarint():o===2?s._features.push(h.pos):o===3?s._keys.push(h.readString()):o===4&&s._values.push(It(h))}function It(o){for(var s=null,h=o.readVarint()+o.pos;o.pos<h;){var c=o.readVarint()>>3;s=c===1?o.readString():c===2?o.readFloat():c===3?o.readDouble():c===4?o.readVarint64():c===5?o.readVarint():c===6?o.readSVarint():c===7?o.readBoolean():null}return s}q.prototype.feature=function(o){if(o<0||o>=this._features.length)throw new Error("feature index out of bounds");this._pbf.pos=this._features[o];var s=this._pbf.readVarint()+this._pbf.pos;return new vt(this._pbf,s,this.extent,this._keys,this._values)};var Nt=it,qe=Se;function Se(o,s){this.layers=o.readFields(ke,{},s)}function ke(o,s,h){if(o===3){var c=new Nt(h,h.readVarint()+h.pos);c.length&&(s[c.name]=c)}}var re=qe;L.SVG.Tile=L.SVG.extend({initialize:function(o,s,h){L.SVG.prototype.initialize.call(this,h),this._tileCoord=o,this._size=s,this._initContainer(),this._container.setAttribute("width",this._size.x),this._container.setAttribute("height",this._size.y),this._container.setAttribute("viewBox",[0,0,this._size.x,this._size.y].join(" ")),this._layers={}},getCoord:function(){return this._tileCoord},getContainer:function(){return this._container},onAdd:L.Util.falseFn,addTo:function(o){if(this._map=o,this.options.interactive)for(var s in this._layers){var h=this._layers[s];h._path.style.pointerEvents="auto",this._map._targets[L.stamp(h._path)]=h}},removeFrom:function(o){if(this.options.interactive)for(var s in this._layers){var h=this._layers[s];delete this._map._targets[L.stamp(h._path)]}delete this._map},_initContainer:function(){L.SVG.prototype._initContainer.call(this),L.SVG.create("rect")},_addPath:function(o){this._rootGroup.appendChild(o._path),this._layers[L.stamp(o)]=o},_updateIcon:function(o){var s=o._path=L.SVG.create("image"),h=o.options.icon,c=h.options,g=L.point(c.iconSize),w=c.iconAnchor||g&&g.divideBy(2,!0),x=o._point.subtract(w);s.setAttribute("x",x.x),s.setAttribute("y",x.y),s.setAttribute("width",g.x+"px"),s.setAttribute("height",g.y+"px"),s.setAttribute("href",c.iconUrl)}}),L.svg.tile=function(o,s,h){return new L.SVG.Tile(o,s,h)};var kt=L.Class.extend({render:function(o,s){this._renderer=o,this.options=s,o._initPath(this),o._updateStyle(this)},updateStyle:function(o,s){this.options=s,o._updateStyle(this)},_getPixelBounds:function(){for(var o=this._parts,s=L.bounds([]),h=0;h<o.length;h++)for(var c=o[h],g=0;g<c.length;g++)s.extend(c[g]);var w=this._clickTolerance(),x=new L.Point(w,w);return s.min._subtract(x),s.max._add(x),s},_clickTolerance:L.Path.prototype._clickTolerance}),Ke={_makeFeatureParts:function(o,s){var h=o.geometry,c;this._parts=[];for(var g=0;g<h.length;g++){for(var w=h[g],x=[],M=0;M<w.length;M++)c=w[M],x.push(L.point(c).scaleBy(s));this._parts.push(x)}},makeInteractive:function(){this._pxBounds=this._getPixelBounds()}},de=L.CircleMarker.extend({includes:kt.prototype,statics:{iconCache:{}},initialize:function(o,s){this.properties=o.properties,this._makeFeatureParts(o,s)},render:function(o,s){kt.prototype.render.call(this,o,s),this._radius=s.radius||L.CircleMarker.prototype.options.radius,this._updatePath()},_makeFeatureParts:function(o,s){var h=o.geometry[0];typeof h[0]=="object"&&"x"in h[0]?(this._point=L.point(h[0]).scaleBy(s),this._empty=L.Util.falseFn):(this._point=L.point(h).scaleBy(s),this._empty=L.Util.falseFn)},makeInteractive:function(){this._updateBounds()},updateStyle:function(o,s){return this._radius=s.radius||this._radius,this._updateBounds(),kt.prototype.updateStyle.call(this,o,s)},_updateBounds:function(){var o=this.options.icon;if(o){var s=L.point(o.options.iconSize),h=o.options.iconAnchor||s&&s.divideBy(2,!0),c=this._point.subtract(h);this._pxBounds=new L.Bounds(c,c.add(o.options.iconSize))}else L.CircleMarker.prototype._updateBounds.call(this)},_updatePath:function(){this.options.icon?this._renderer._updateIcon(this):L.CircleMarker.prototype._updatePath.call(this)},_getImage:function(){if(this.options.icon){var o=this.options.icon.options.iconUrl,s=de.iconCache[o];if(!s){var h=this.options.icon;s=de.iconCache[o]=h.createIcon()}return s}else return null},_containsPoint:function(o){var s=this.options.icon;return s?this._pxBounds.contains(o):L.CircleMarker.prototype._containsPoint.call(this,o)}}),Je=L.Polyline.extend({includes:[kt.prototype,Ke],initialize:function(o,s){this.properties=o.properties,this._makeFeatureParts(o,s)},render:function(o,s){s.fill=!1,kt.prototype.render.call(this,o,s),this._updatePath()},updateStyle:function(o,s){s.fill=!1,kt.prototype.updateStyle.call(this,o,s)}}),Me=L.Polygon.extend({includes:[kt.prototype,Ke],initialize:function(o,s){this.properties=o.properties,this._makeFeatureParts(o,s)},render:function(o,s){kt.prototype.render.call(this,o,s),this._updatePath()}});L.VectorGrid=L.GridLayer.extend({options:{rendererFactory:L.svg.tile,vectorTileLayerStyles:{},interactive:!1},initialize:function(o){L.setOptions(this,o),L.GridLayer.prototype.initialize.apply(this,arguments),this.options.getFeatureId&&(this._vectorTiles={},this._overriddenStyles={},this.on("tileunload",function(s){var h=this._tileCoordsToKey(s.coords),c=this._vectorTiles[h];c&&this._map&&c.removeFrom(this._map),delete this._vectorTiles[h]},this)),this._dataLayerNames={}},createTile:function(o,s){var h=this.options.getFeatureId,c=this.getTileSize(),g=this.options.rendererFactory(o,c,this.options),w=this._getVectorTilePromise(o);return h&&(this._vectorTiles[this._tileCoordsToKey(o)]=g,g._features={}),w.then((function(M){for(var T in M.layers){this._dataLayerNames[T]=!0;for(var N=M.layers[T],H=this.getTileSize().divideBy(N.extent),$=this.options.vectorTileLayerStyles[T]||L.Path.prototype.options,ct=0;ct<N.features.length;ct++){var nt=N.features[ct],ft,Q=$;if(h){ft=this.options.getFeatureId(nt);var Zt=this._overriddenStyles[ft];Zt&&(Zt[T]?Q=Zt[T]:Q=Zt)}if(Q instanceof Function&&(Q=Q(nt.properties,o.z)),Q instanceof Array||(Q=[Q]),!!Q.length){for(var te=this._createLayer(nt,H),yt=0;yt<Q.length;yt++){var Ce=L.extend({},L.Path.prototype.options,Q[yt]);te.render(g,Ce),g._addPath(te)}this.options.interactive&&te.makeInteractive(),h&&(g._features[ft]={layerName:T,feature:te})}}}this._map!=null&&g.addTo(this._map),L.Util.requestAnimFrame(s.bind(o,null,null))}).bind(this)),g.getContainer()},setFeatureStyle:function(o,s){this._overriddenStyles[o]=s;for(var h in this._vectorTiles){var c=this._vectorTiles[h],g=c._features,w=g[o];if(w){var x=w.feature,M=s;s[w.layerName]&&(M=s[w.layerName]),this._updateStyles(x,c,M)}}return this},resetFeatureStyle:function(o){delete this._overriddenStyles[o];for(var s in this._vectorTiles){var h=this._vectorTiles[s],c=h._features,g=c[o];if(g){var w=g.feature,x=this.options.vectorTileLayerStyles[g.layerName]||L.Path.prototype.options;this._updateStyles(w,h,x)}}return this},getDataLayerNames:function(){return Object.keys(this._dataLayerNames)},_updateStyles:function(o,s,h){h=h instanceof Function?h(o.properties,s.getCoord().z):h,h instanceof Array||(h=[h]);for(var c=0;c<h.length;c++){var g=L.extend({},L.Path.prototype.options,h[c]);o.updateStyle(s,g)}},_createLayer:function(o,s,h){var c;switch(o.type){case 1:c=new de(o,s);break;case 2:c=new Je(o,s);break;case 3:c=new Me(o,s);break}return this.options.interactive&&c.addEventParent(this),c}}),L.vectorGrid=function(o){return new L.VectorGrid(o)},L.VectorGrid.Protobuf=L.VectorGrid.extend({options:{subdomains:"abc",fetchOptions:{}},initialize:function(o,s){this._url=o,L.VectorGrid.prototype.initialize.call(this,s)},setUrl:function(o,s){return this._url=o,s||this.redraw(),this},_getSubdomain:L.TileLayer.prototype._getSubdomain,_getVectorTilePromise:function(o){var s={s:this._getSubdomain(o),x:o.x,y:o.y,z:o.z};if(this._map&&!this._map.options.crs.infinite){var h=this._globalTileRange.max.y-o.y;this.options.tms&&(s.y=h),s["-y"]=h}var c=L.Util.template(this._url,L.extend(s,this.options));return fetch(c,this.options.fetchOptions).then(function(g){return g.ok?g.blob().then(function(w){var x=new FileReader;return new Promise(function(M){x.addEventListener("loadend",function(){var T=new y(x.result);return M(new re(T))}),x.readAsArrayBuffer(w)})}):{layers:[]}}).then(function(g){for(var w in g.layers){for(var x=[],M=0;M<g.layers[w].length;M++){var T=g.layers[w].feature(M);T.geometry=T.loadGeometry(),x.push(T)}g.layers[w].features=x}return g})}}),L.vectorGrid.protobuf=function(o,s){return new L.VectorGrid.Protobuf(o,s)};var pe=_(`'use strict';

var simplify_1 = simplify$1;

// calculate simplification data using optimized Douglas-Peucker algorithm

function simplify$1(points, tolerance) {

    var sqTolerance = tolerance * tolerance,
        len = points.length,
        first = 0,
        last = len - 1,
        stack = [],
        i, maxSqDist, sqDist, index;

    // always retain the endpoints (1 is the max value)
    points[first][2] = 1;
    points[last][2] = 1;

    // avoid recursion by using a stack
    while (last) {

        maxSqDist = 0;

        for (i = first + 1; i < last; i++) {
            sqDist = getSqSegDist(points[i], points[first], points[last]);

            if (sqDist > maxSqDist) {
                index = i;
                maxSqDist = sqDist;
            }
        }

        if (maxSqDist > sqTolerance) {
            points[index][2] = maxSqDist; // save the point importance in squared pixels as a z coordinate
            stack.push(first);
            stack.push(index);
            first = index;

        } else {
            last = stack.pop();
            first = stack.pop();
        }
    }
}

// square distance from a point to a segment
function getSqSegDist(p, a, b) {

    var x = a[0], y = a[1],
        bx = b[0], by = b[1],
        px = p[0], py = p[1],
        dx = bx - x,
        dy = by - y;

    if (dx !== 0 || dy !== 0) {

        var t = ((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy);

        if (t > 1) {
            x = bx;
            y = by;

        } else if (t > 0) {
            x += dx * t;
            y += dy * t;
        }
    }

    dx = px - x;
    dy = py - y;

    return dx * dx + dy * dy;
}

var convert_1 = convert$1;

var simplify = simplify_1;

// converts GeoJSON feature into an intermediate projected JSON vector format with simplification data

function convert$1(data, tolerance) {
    var features = [];

    if (data.type === 'FeatureCollection') {
        for (var i = 0; i < data.features.length; i++) {
            convertFeature(features, data.features[i], tolerance);
        }
    } else if (data.type === 'Feature') {
        convertFeature(features, data, tolerance);

    } else {
        // single geometry or a geometry collection
        convertFeature(features, {geometry: data}, tolerance);
    }
    return features;
}

function convertFeature(features, feature, tolerance) {
    if (feature.geometry === null) {
        // ignore features with null geometry
        return;
    }

    var geom = feature.geometry,
        type = geom.type,
        coords = geom.coordinates,
        tags = feature.properties,
        i, j, rings, projectedRing;

    if (type === 'Point') {
        features.push(create(tags, 1, [projectPoint(coords)]));

    } else if (type === 'MultiPoint') {
        features.push(create(tags, 1, project(coords)));

    } else if (type === 'LineString') {
        features.push(create(tags, 2, [project(coords, tolerance)]));

    } else if (type === 'MultiLineString' || type === 'Polygon') {
        rings = [];
        for (i = 0; i < coords.length; i++) {
            projectedRing = project(coords[i], tolerance);
            if (type === 'Polygon') { projectedRing.outer = (i === 0); }
            rings.push(projectedRing);
        }
        features.push(create(tags, type === 'Polygon' ? 3 : 2, rings));

    } else if (type === 'MultiPolygon') {
        rings = [];
        for (i = 0; i < coords.length; i++) {
            for (j = 0; j < coords[i].length; j++) {
                projectedRing = project(coords[i][j], tolerance);
                projectedRing.outer = (j === 0);
                rings.push(projectedRing);
            }
        }
        features.push(create(tags, 3, rings));

    } else if (type === 'GeometryCollection') {
        for (i = 0; i < geom.geometries.length; i++) {
            convertFeature(features, {
                geometry: geom.geometries[i],
                properties: tags
            }, tolerance);
        }

    } else {
        throw new Error('Input data is not a valid GeoJSON object.');
    }
}

function create(tags, type, geometry) {
    var feature = {
        geometry: geometry,
        type: type,
        tags: tags || null,
        min: [2, 1], // initial bbox values;
        max: [-1, 0]  // note that coords are usually in [0..1] range
    };
    calcBBox(feature);
    return feature;
}

function project(lonlats, tolerance) {
    var projected = [];
    for (var i = 0; i < lonlats.length; i++) {
        projected.push(projectPoint(lonlats[i]));
    }
    if (tolerance) {
        simplify(projected, tolerance);
        calcSize(projected);
    }
    return projected;
}

function projectPoint(p) {
    var sin = Math.sin(p[1] * Math.PI / 180),
        x = (p[0] / 360 + 0.5),
        y = (0.5 - 0.25 * Math.log((1 + sin) / (1 - sin)) / Math.PI);

    y = y < 0 ? 0 :
        y > 1 ? 1 : y;

    return [x, y, 0];
}

// calculate area and length of the poly
function calcSize(points) {
    var area = 0,
        dist = 0;

    for (var i = 0, a, b; i < points.length - 1; i++) {
        a = b || points[i];
        b = points[i + 1];

        area += a[0] * b[1] - b[0] * a[1];

        // use Manhattan distance instead of Euclidian one to avoid expensive square root computation
        dist += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
    }
    points.area = Math.abs(area / 2);
    points.dist = dist;
}

// calculate the feature bounding box for faster clipping later
function calcBBox(feature) {
    var geometry = feature.geometry,
        min = feature.min,
        max = feature.max;

    if (feature.type === 1) { calcRingBBox(min, max, geometry); }
    else { for (var i = 0; i < geometry.length; i++) { calcRingBBox(min, max, geometry[i]); } }

    return feature;
}

function calcRingBBox(min, max, points) {
    for (var i = 0, p; i < points.length; i++) {
        p = points[i];
        min[0] = Math.min(p[0], min[0]);
        max[0] = Math.max(p[0], max[0]);
        min[1] = Math.min(p[1], min[1]);
        max[1] = Math.max(p[1], max[1]);
    }
}

var tile = transformTile;
var point = transformPoint;

// Transforms the coordinates of each feature in the given tile from
// mercator-projected space into (extent x extent) tile space.
function transformTile(tile, extent) {
    if (tile.transformed) { return tile; }

    var z2 = tile.z2,
        tx = tile.x,
        ty = tile.y,
        i, j, k;

    for (i = 0; i < tile.features.length; i++) {
        var feature = tile.features[i],
            geom = feature.geometry,
            type = feature.type;

        if (type === 1) {
            for (j = 0; j < geom.length; j++) { geom[j] = transformPoint(geom[j], extent, z2, tx, ty); }

        } else {
            for (j = 0; j < geom.length; j++) {
                var ring = geom[j];
                for (k = 0; k < ring.length; k++) { ring[k] = transformPoint(ring[k], extent, z2, tx, ty); }
            }
        }
    }

    tile.transformed = true;

    return tile;
}

function transformPoint(p, extent, z2, tx, ty) {
    var x = Math.round(extent * (p[0] * z2 - tx)),
        y = Math.round(extent * (p[1] * z2 - ty));
    return [x, y];
}

var transform$1 = {
	tile: tile,
	point: point
};

var clip_1 = clip$1;

/* clip features between two axis-parallel lines:
 *     |        |
 *  ___|___     |     /
 * /   |   ____|____/
 *     |        |
 */

function clip$1(features, scale, k1, k2, axis, intersect, minAll, maxAll) {

    k1 /= scale;
    k2 /= scale;

    if (minAll >= k1 && maxAll <= k2) { return features; } // trivial accept
    else if (minAll > k2 || maxAll < k1) { return null; } // trivial reject

    var clipped = [];

    for (var i = 0; i < features.length; i++) {

        var feature = features[i],
            geometry = feature.geometry,
            type = feature.type,
            min, max;

        min = feature.min[axis];
        max = feature.max[axis];

        if (min >= k1 && max <= k2) { // trivial accept
            clipped.push(feature);
            continue;
        } else if (min > k2 || max < k1) { continue; } // trivial reject

        var slices = type === 1 ?
                clipPoints(geometry, k1, k2, axis) :
                clipGeometry(geometry, k1, k2, axis, intersect, type === 3);

        if (slices.length) {
            // if a feature got clipped, it will likely get clipped on the next zoom level as well,
            // so there's no need to recalculate bboxes
            clipped.push({
                geometry: slices,
                type: type,
                tags: features[i].tags || null,
                min: feature.min,
                max: feature.max
            });
        }
    }

    return clipped.length ? clipped : null;
}

function clipPoints(geometry, k1, k2, axis) {
    var slice = [];

    for (var i = 0; i < geometry.length; i++) {
        var a = geometry[i],
            ak = a[axis];

        if (ak >= k1 && ak <= k2) { slice.push(a); }
    }
    return slice;
}

function clipGeometry(geometry, k1, k2, axis, intersect, closed) {

    var slices = [];

    for (var i = 0; i < geometry.length; i++) {

        var ak = 0,
            bk = 0,
            b = null,
            points = geometry[i],
            area = points.area,
            dist = points.dist,
            outer = points.outer,
            len = points.length,
            a, j, last;

        var slice = [];

        for (j = 0; j < len - 1; j++) {
            a = b || points[j];
            b = points[j + 1];
            ak = bk || a[axis];
            bk = b[axis];

            if (ak < k1) {

                if ((bk > k2)) { // ---|-----|-->
                    slice.push(intersect(a, b, k1), intersect(a, b, k2));
                    if (!closed) { slice = newSlice(slices, slice, area, dist, outer); }

                } else if (bk >= k1) { slice.push(intersect(a, b, k1)); } // ---|-->  |

            } else if (ak > k2) {

                if ((bk < k1)) { // <--|-----|---
                    slice.push(intersect(a, b, k2), intersect(a, b, k1));
                    if (!closed) { slice = newSlice(slices, slice, area, dist, outer); }

                } else if (bk <= k2) { slice.push(intersect(a, b, k2)); } // |  <--|---

            } else {

                slice.push(a);

                if (bk < k1) { // <--|---  |
                    slice.push(intersect(a, b, k1));
                    if (!closed) { slice = newSlice(slices, slice, area, dist, outer); }

                } else if (bk > k2) { // |  ---|-->
                    slice.push(intersect(a, b, k2));
                    if (!closed) { slice = newSlice(slices, slice, area, dist, outer); }
                }
                // | --> |
            }
        }

        // add the last point
        a = points[len - 1];
        ak = a[axis];
        if (ak >= k1 && ak <= k2) { slice.push(a); }

        // close the polygon if its endpoints are not the same after clipping

        last = slice[slice.length - 1];
        if (closed && last && (slice[0][0] !== last[0] || slice[0][1] !== last[1])) { slice.push(slice[0]); }

        // add the final slice
        newSlice(slices, slice, area, dist, outer);
    }

    return slices;
}

function newSlice(slices, slice, area, dist, outer) {
    if (slice.length) {
        // we don't recalculate the area/length of the unclipped geometry because the case where it goes
        // below the visibility threshold as a result of clipping is rare, so we avoid doing unnecessary work
        slice.area = area;
        slice.dist = dist;
        if (outer !== undefined) { slice.outer = outer; }

        slices.push(slice);
    }
    return [];
}

var clip$2 = clip_1;

var wrap_1 = wrap$1;

function wrap$1(features, buffer, intersectX) {
    var merged = features,
        left  = clip$2(features, 1, -1 - buffer, buffer,     0, intersectX, -1, 2), // left world copy
        right = clip$2(features, 1,  1 - buffer, 2 + buffer, 0, intersectX, -1, 2); // right world copy

    if (left || right) {
        merged = clip$2(features, 1, -buffer, 1 + buffer, 0, intersectX, -1, 2); // center world copy

        if (left) { merged = shiftFeatureCoords(left, 1).concat(merged); } // merge left into center
        if (right) { merged = merged.concat(shiftFeatureCoords(right, -1)); } // merge right into center
    }

    return merged;
}

function shiftFeatureCoords(features, offset) {
    var newFeatures = [];

    for (var i = 0; i < features.length; i++) {
        var feature = features[i],
            type = feature.type;

        var newGeometry;

        if (type === 1) {
            newGeometry = shiftCoords(feature.geometry, offset);
        } else {
            newGeometry = [];
            for (var j = 0; j < feature.geometry.length; j++) {
                newGeometry.push(shiftCoords(feature.geometry[j], offset));
            }
        }

        newFeatures.push({
            geometry: newGeometry,
            type: type,
            tags: feature.tags,
            min: [feature.min[0] + offset, feature.min[1]],
            max: [feature.max[0] + offset, feature.max[1]]
        });
    }

    return newFeatures;
}

function shiftCoords(points, offset) {
    var newPoints = [];
    newPoints.area = points.area;
    newPoints.dist = points.dist;

    for (var i = 0; i < points.length; i++) {
        newPoints.push([points[i][0] + offset, points[i][1], points[i][2]]);
    }
    return newPoints;
}

var tile$1 = createTile$1;

function createTile$1(features, z2, tx, ty, tolerance, noSimplify) {
    var tile = {
        features: [],
        numPoints: 0,
        numSimplified: 0,
        numFeatures: 0,
        source: null,
        x: tx,
        y: ty,
        z2: z2,
        transformed: false,
        min: [2, 1],
        max: [-1, 0]
    };
    for (var i = 0; i < features.length; i++) {
        tile.numFeatures++;
        addFeature(tile, features[i], tolerance, noSimplify);

        var min = features[i].min,
            max = features[i].max;

        if (min[0] < tile.min[0]) { tile.min[0] = min[0]; }
        if (min[1] < tile.min[1]) { tile.min[1] = min[1]; }
        if (max[0] > tile.max[0]) { tile.max[0] = max[0]; }
        if (max[1] > tile.max[1]) { tile.max[1] = max[1]; }
    }
    return tile;
}

function addFeature(tile, feature, tolerance, noSimplify) {

    var geom = feature.geometry,
        type = feature.type,
        simplified = [],
        sqTolerance = tolerance * tolerance,
        i, j, ring, p;

    if (type === 1) {
        for (i = 0; i < geom.length; i++) {
            simplified.push(geom[i]);
            tile.numPoints++;
            tile.numSimplified++;
        }

    } else {

        // simplify and transform projected coordinates for tile geometry
        for (i = 0; i < geom.length; i++) {
            ring = geom[i];

            // filter out tiny polylines & polygons
            if (!noSimplify && ((type === 2 && ring.dist < tolerance) ||
                                (type === 3 && ring.area < sqTolerance))) {
                tile.numPoints += ring.length;
                continue;
            }

            var simplifiedRing = [];

            for (j = 0; j < ring.length; j++) {
                p = ring[j];
                // keep points with importance > tolerance
                if (noSimplify || p[2] > sqTolerance) {
                    simplifiedRing.push(p);
                    tile.numSimplified++;
                }
                tile.numPoints++;
            }

            if (type === 3) { rewind(simplifiedRing, ring.outer); }

            simplified.push(simplifiedRing);
        }
    }

    if (simplified.length) {
        tile.features.push({
            geometry: simplified,
            type: type,
            tags: feature.tags || null
        });
    }
}

function rewind(ring, clockwise) {
    var area = signedArea(ring);
    if (area < 0 === clockwise) { ring.reverse(); }
}

function signedArea(ring) {
    var sum = 0;
    for (var i = 0, len = ring.length, j = len - 1, p1, p2; i < len; j = i++) {
        p1 = ring[i];
        p2 = ring[j];
        sum += (p2[0] - p1[0]) * (p1[1] + p2[1]);
    }
    return sum;
}

var index = geojsonvt;

var convert = convert_1;
var transform = transform$1;
var clip = clip_1;
var wrap = wrap_1;
var createTile = tile$1;     // final simplified tile generation


function geojsonvt(data, options) {
    return new GeoJSONVT(data, options);
}

function GeoJSONVT(data, options) {
    options = this.options = extend(Object.create(this.options), options);

    var debug = options.debug;

    if (debug) { console.time('preprocess data'); }

    var z2 = 1 << options.maxZoom, // 2^z
        features = convert(data, options.tolerance / (z2 * options.extent));

    this.tiles = {};
    this.tileCoords = [];

    if (debug) {
        console.timeEnd('preprocess data');
        console.log('index: maxZoom: %d, maxPoints: %d', options.indexMaxZoom, options.indexMaxPoints);
        console.time('generate tiles');
        this.stats = {};
        this.total = 0;
    }

    features = wrap(features, options.buffer / options.extent, intersectX);

    // start slicing from the top tile down
    if (features.length) { this.splitTile(features, 0, 0, 0); }

    if (debug) {
        if (features.length) { console.log('features: %d, points: %d', this.tiles[0].numFeatures, this.tiles[0].numPoints); }
        console.timeEnd('generate tiles');
        console.log('tiles generated:', this.total, JSON.stringify(this.stats));
    }
}

GeoJSONVT.prototype.options = {
    maxZoom: 14,            // max zoom to preserve detail on
    indexMaxZoom: 5,        // max zoom in the tile index
    indexMaxPoints: 100000, // max number of points per tile in the tile index
    solidChildren: false,   // whether to tile solid square tiles further
    tolerance: 3,           // simplification tolerance (higher means simpler)
    extent: 4096,           // tile extent
    buffer: 64,             // tile buffer on each side
    debug: 0                // logging level (0, 1 or 2)
};

GeoJSONVT.prototype.splitTile = function (features, z, x, y, cz, cx, cy) {
    var this$1 = this;


    var stack = [features, z, x, y],
        options = this.options,
        debug = options.debug,
        solid = null;

    // avoid recursion by using a processing queue
    while (stack.length) {
        y = stack.pop();
        x = stack.pop();
        z = stack.pop();
        features = stack.pop();

        var z2 = 1 << z,
            id = toID(z, x, y),
            tile = this$1.tiles[id],
            tileTolerance = z === options.maxZoom ? 0 : options.tolerance / (z2 * options.extent);

        if (!tile) {
            if (debug > 1) { console.time('creation'); }

            tile = this$1.tiles[id] = createTile(features, z2, x, y, tileTolerance, z === options.maxZoom);
            this$1.tileCoords.push({z: z, x: x, y: y});

            if (debug) {
                if (debug > 1) {
                    console.log('tile z%d-%d-%d (features: %d, points: %d, simplified: %d)',
                        z, x, y, tile.numFeatures, tile.numPoints, tile.numSimplified);
                    console.timeEnd('creation');
                }
                var key = 'z' + z;
                this$1.stats[key] = (this$1.stats[key] || 0) + 1;
                this$1.total++;
            }
        }

        // save reference to original geometry in tile so that we can drill down later if we stop now
        tile.source = features;

        // if it's the first-pass tiling
        if (!cz) {
            // stop tiling if we reached max zoom, or if the tile is too simple
            if (z === options.indexMaxZoom || tile.numPoints <= options.indexMaxPoints) { continue; }

        // if a drilldown to a specific tile
        } else {
            // stop tiling if we reached base zoom or our target tile zoom
            if (z === options.maxZoom || z === cz) { continue; }

            // stop tiling if it's not an ancestor of the target tile
            var m = 1 << (cz - z);
            if (x !== Math.floor(cx / m) || y !== Math.floor(cy / m)) { continue; }
        }

        // stop tiling if the tile is solid clipped square
        if (!options.solidChildren && isClippedSquare(tile, options.extent, options.buffer)) {
            if (cz) { solid = z; } // and remember the zoom if we're drilling down
            continue;
        }

        // if we slice further down, no need to keep source geometry
        tile.source = null;

        if (debug > 1) { console.time('clipping'); }

        // values we'll use for clipping
        var k1 = 0.5 * options.buffer / options.extent,
            k2 = 0.5 - k1,
            k3 = 0.5 + k1,
            k4 = 1 + k1,
            tl, bl, tr, br, left, right;

        tl = bl = tr = br = null;

        left  = clip(features, z2, x - k1, x + k3, 0, intersectX, tile.min[0], tile.max[0]);
        right = clip(features, z2, x + k2, x + k4, 0, intersectX, tile.min[0], tile.max[0]);

        if (left) {
            tl = clip(left, z2, y - k1, y + k3, 1, intersectY, tile.min[1], tile.max[1]);
            bl = clip(left, z2, y + k2, y + k4, 1, intersectY, tile.min[1], tile.max[1]);
        }

        if (right) {
            tr = clip(right, z2, y - k1, y + k3, 1, intersectY, tile.min[1], tile.max[1]);
            br = clip(right, z2, y + k2, y + k4, 1, intersectY, tile.min[1], tile.max[1]);
        }

        if (debug > 1) { console.timeEnd('clipping'); }

        if (tl) { stack.push(tl, z + 1, x * 2,     y * 2); }
        if (bl) { stack.push(bl, z + 1, x * 2,     y * 2 + 1); }
        if (tr) { stack.push(tr, z + 1, x * 2 + 1, y * 2); }
        if (br) { stack.push(br, z + 1, x * 2 + 1, y * 2 + 1); }
    }

    return solid;
};

GeoJSONVT.prototype.getTile = function (z, x, y) {
    var this$1 = this;

    var options = this.options,
        extent = options.extent,
        debug = options.debug;

    var z2 = 1 << z;
    x = ((x % z2) + z2) % z2; // wrap tile x coordinate

    var id = toID(z, x, y);
    if (this.tiles[id]) { return transform.tile(this.tiles[id], extent); }

    if (debug > 1) { console.log('drilling down to z%d-%d-%d', z, x, y); }

    var z0 = z,
        x0 = x,
        y0 = y,
        parent;

    while (!parent && z0 > 0) {
        z0--;
        x0 = Math.floor(x0 / 2);
        y0 = Math.floor(y0 / 2);
        parent = this$1.tiles[toID(z0, x0, y0)];
    }

    if (!parent || !parent.source) { return null; }

    // if we found a parent tile containing the original geometry, we can drill down from it
    if (debug > 1) { console.log('found parent tile z%d-%d-%d', z0, x0, y0); }

    // it parent tile is a solid clipped square, return it instead since it's identical
    if (isClippedSquare(parent, extent, options.buffer)) { return transform.tile(parent, extent); }

    if (debug > 1) { console.time('drilling down'); }
    var solid = this.splitTile(parent.source, z0, x0, y0, z, x, y);
    if (debug > 1) { console.timeEnd('drilling down'); }

    // one of the parent tiles was a solid clipped square
    if (solid !== null) {
        var m = 1 << (z - solid);
        id = toID(solid, Math.floor(x / m), Math.floor(y / m));
    }

    return this.tiles[id] ? transform.tile(this.tiles[id], extent) : null;
};

function toID(z, x, y) {
    return (((1 << z) * y + x) * 32) + z;
}

function intersectX(a, b, x) {
    return [x, (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]) + a[1], 1];
}
function intersectY(a, b, y) {
    return [(y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) + a[0], y, 1];
}

function extend(dest, src) {
    for (var i in src) { dest[i] = src[i]; }
    return dest;
}

// checks whether a tile is a whole-area fill after clipping; if it is, there's no sense slicing it further
function isClippedSquare(tile, extent, buffer) {

    var features = tile.source;
    if (features.length !== 1) { return false; }

    var feature = features[0];
    if (feature.type !== 3 || feature.geometry.length > 1) { return false; }

    var len = feature.geometry[0].length;
    if (len !== 5) { return false; }

    for (var i = 0; i < len; i++) {
        var p = transform.point(feature.geometry[0][i], extent, tile.z2, tile.x, tile.y);
        if ((p[0] !== -buffer && p[0] !== extent + buffer) ||
            (p[1] !== -buffer && p[1] !== extent + buffer)) { return false; }
    }

    return true;
}

var identity = function(x) {
  return x;
};

var transform$3 = function(topology) {
  if ((transform = topology.transform) == null) { return identity; }
  var transform,
      x0,
      y0,
      kx = transform.scale[0],
      ky = transform.scale[1],
      dx = transform.translate[0],
      dy = transform.translate[1];
  return function(point, i) {
    if (!i) { x0 = y0 = 0; }
    point[0] = (x0 += point[0]) * kx + dx;
    point[1] = (y0 += point[1]) * ky + dy;
    return point;
  };
};

var bbox = function(topology) {
  var bbox = topology.bbox;

  function bboxPoint(p0) {
    p1[0] = p0[0], p1[1] = p0[1], t(p1);
    if (p1[0] < x0) { x0 = p1[0]; }
    if (p1[0] > x1) { x1 = p1[0]; }
    if (p1[1] < y0) { y0 = p1[1]; }
    if (p1[1] > y1) { y1 = p1[1]; }
  }

  function bboxGeometry(o) {
    switch (o.type) {
      case "GeometryCollection": o.geometries.forEach(bboxGeometry); break;
      case "Point": bboxPoint(o.coordinates); break;
      case "MultiPoint": o.coordinates.forEach(bboxPoint); break;
    }
  }

  if (!bbox) {
    var t = transform$3(topology), p0, p1 = new Array(2), name,
        x0 = Infinity, y0 = x0, x1 = -x0, y1 = -x0;

    topology.arcs.forEach(function(arc) {
      var i = -1, n = arc.length;
      while (++i < n) {
        p0 = arc[i], p1[0] = p0[0], p1[1] = p0[1], t(p1, i);
        if (p1[0] < x0) { x0 = p1[0]; }
        if (p1[0] > x1) { x1 = p1[0]; }
        if (p1[1] < y0) { y0 = p1[1]; }
        if (p1[1] > y1) { y1 = p1[1]; }
      }
    });

    for (name in topology.objects) {
      bboxGeometry(topology.objects[name]);
    }

    bbox = topology.bbox = [x0, y0, x1, y1];
  }

  return bbox;
};

var reverse = function(array, n) {
  var t, j = array.length, i = j - n;
  while (i < --j) { t = array[i], array[i++] = array[j], array[j] = t; }
};

var feature = function(topology, o) {
  return o.type === "GeometryCollection"
      ? {type: "FeatureCollection", features: o.geometries.map(function(o) { return feature$1(topology, o); })}
      : feature$1(topology, o);
};

function feature$1(topology, o) {
  var id = o.id,
      bbox = o.bbox,
      properties = o.properties == null ? {} : o.properties,
      geometry = object(topology, o);
  return id == null && bbox == null ? {type: "Feature", properties: properties, geometry: geometry}
      : bbox == null ? {type: "Feature", id: id, properties: properties, geometry: geometry}
      : {type: "Feature", id: id, bbox: bbox, properties: properties, geometry: geometry};
}

function object(topology, o) {
  var transformPoint = transform$3(topology),
      arcs = topology.arcs;

  function arc(i, points) {
    if (points.length) { points.pop(); }
    for (var a = arcs[i < 0 ? ~i : i], k = 0, n = a.length; k < n; ++k) {
      points.push(transformPoint(a[k].slice(), k));
    }
    if (i < 0) { reverse(points, n); }
  }

  function point(p) {
    return transformPoint(p.slice());
  }

  function line(arcs) {
    var points = [];
    for (var i = 0, n = arcs.length; i < n; ++i) { arc(arcs[i], points); }
    if (points.length < 2) { points.push(points[0].slice()); }
    return points;
  }

  function ring(arcs) {
    var points = line(arcs);
    while (points.length < 4) { points.push(points[0].slice()); }
    return points;
  }

  function polygon(arcs) {
    return arcs.map(ring);
  }

  function geometry(o) {
    var type = o.type, coordinates;
    switch (type) {
      case "GeometryCollection": return {type: type, geometries: o.geometries.map(geometry)};
      case "Point": coordinates = point(o.coordinates); break;
      case "MultiPoint": coordinates = o.coordinates.map(point); break;
      case "LineString": coordinates = line(o.arcs); break;
      case "MultiLineString": coordinates = o.arcs.map(line); break;
      case "Polygon": coordinates = polygon(o.arcs); break;
      case "MultiPolygon": coordinates = o.arcs.map(polygon); break;
      default: return null;
    }
    return {type: type, coordinates: coordinates};
  }

  return geometry(o);
}

var stitch = function(topology, arcs) {
  var stitchedArcs = {},
      fragmentByStart = {},
      fragmentByEnd = {},
      fragments = [],
      emptyIndex = -1;

  // Stitch empty arcs first, since they may be subsumed by other arcs.
  arcs.forEach(function(i, j) {
    var arc = topology.arcs[i < 0 ? ~i : i], t;
    if (arc.length < 3 && !arc[1][0] && !arc[1][1]) {
      t = arcs[++emptyIndex], arcs[emptyIndex] = i, arcs[j] = t;
    }
  });

  arcs.forEach(function(i) {
    var e = ends(i),
        start = e[0],
        end = e[1],
        f, g;

    if (f = fragmentByEnd[start]) {
      delete fragmentByEnd[f.end];
      f.push(i);
      f.end = end;
      if (g = fragmentByStart[end]) {
        delete fragmentByStart[g.start];
        var fg = g === f ? f : f.concat(g);
        fragmentByStart[fg.start = f.start] = fragmentByEnd[fg.end = g.end] = fg;
      } else {
        fragmentByStart[f.start] = fragmentByEnd[f.end] = f;
      }
    } else if (f = fragmentByStart[end]) {
      delete fragmentByStart[f.start];
      f.unshift(i);
      f.start = start;
      if (g = fragmentByEnd[start]) {
        delete fragmentByEnd[g.end];
        var gf = g === f ? f : g.concat(f);
        fragmentByStart[gf.start = g.start] = fragmentByEnd[gf.end = f.end] = gf;
      } else {
        fragmentByStart[f.start] = fragmentByEnd[f.end] = f;
      }
    } else {
      f = [i];
      fragmentByStart[f.start = start] = fragmentByEnd[f.end = end] = f;
    }
  });

  function ends(i) {
    var arc = topology.arcs[i < 0 ? ~i : i], p0 = arc[0], p1;
    if (topology.transform) { p1 = [0, 0], arc.forEach(function(dp) { p1[0] += dp[0], p1[1] += dp[1]; }); }
    else { p1 = arc[arc.length - 1]; }
    return i < 0 ? [p1, p0] : [p0, p1];
  }

  function flush(fragmentByEnd, fragmentByStart) {
    for (var k in fragmentByEnd) {
      var f = fragmentByEnd[k];
      delete fragmentByStart[f.start];
      delete f.start;
      delete f.end;
      f.forEach(function(i) { stitchedArcs[i < 0 ? ~i : i] = 1; });
      fragments.push(f);
    }
  }

  flush(fragmentByEnd, fragmentByStart);
  flush(fragmentByStart, fragmentByEnd);
  arcs.forEach(function(i) { if (!stitchedArcs[i < 0 ? ~i : i]) { fragments.push([i]); } });

  return fragments;
};

function extractArcs(topology, object$$1, filter) {
  var arcs = [],
      geomsByArc = [],
      geom;

  function extract0(i) {
    var j = i < 0 ? ~i : i;
    (geomsByArc[j] || (geomsByArc[j] = [])).push({i: i, g: geom});
  }

  function extract1(arcs) {
    arcs.forEach(extract0);
  }

  function extract2(arcs) {
    arcs.forEach(extract1);
  }

  function extract3(arcs) {
    arcs.forEach(extract2);
  }

  function geometry(o) {
    switch (geom = o, o.type) {
      case "GeometryCollection": o.geometries.forEach(geometry); break;
      case "LineString": extract1(o.arcs); break;
      case "MultiLineString": case "Polygon": extract2(o.arcs); break;
      case "MultiPolygon": extract3(o.arcs); break;
    }
  }

  geometry(object$$1);

  geomsByArc.forEach(filter == null
      ? function(geoms) { arcs.push(geoms[0].i); }
      : function(geoms) { if (filter(geoms[0].g, geoms[geoms.length - 1].g)) { arcs.push(geoms[0].i); } });

  return arcs;
}

function planarRingArea(ring) {
  var i = -1, n = ring.length, a, b = ring[n - 1], area = 0;
  while (++i < n) { a = b, b = ring[i], area += a[0] * b[1] - a[1] * b[0]; }
  return Math.abs(area); // Note: doubled area!
}

var bisect = function(a, x) {
  var lo = 0, hi = a.length;
  while (lo < hi) {
    var mid = lo + hi >>> 1;
    if (a[mid] < x) { lo = mid + 1; }
    else { hi = mid; }
  }
  return lo;
};

var slicers = {};
var options;

onmessage = function (e) {
	if (e.data[0] === 'slice') {
		// Given a blob of GeoJSON and some topojson/geojson-vt options, do the slicing.
		var geojson = e.data[1];
		options     = e.data[2];

		if (geojson.type && geojson.type === 'Topology') {
			for (var layerName in geojson.objects) {
				slicers[layerName] = index(
					feature(geojson, geojson.objects[layerName])
				, options);
			}
		} else {
			slicers[options.vectorTileLayerName] = index(geojson, options);
		}

	} else if (e.data[0] === 'get') {
		// Gets the vector tile for the given coordinates, sends it back as a message
		var coords = e.data[1];

		var tileLayers = {};
		for (var layerName in slicers) {
			var slicedTileLayer = slicers[layerName].getTile(coords.z, coords.x, coords.y);

			if (slicedTileLayer) {
				var vectorTileLayer = {
					features: [],
					extent: options.extent,
					name: options.vectorTileLayerName,
					length: slicedTileLayer.features.length
				};

				for (var i in slicedTileLayer.features) {
					var feat = {
						geometry: slicedTileLayer.features[i].geometry,
						properties: slicedTileLayer.features[i].tags,
						type: slicedTileLayer.features[i].type	// 1 = point, 2 = line, 3 = polygon
					};
					vectorTileLayer.features.push(feat);
				}
				tileLayers[layerName] = vectorTileLayer;
			}
		}
		postMessage({ layers: tileLayers, coords: coords });
	}
};
//# sourceMappingURL=slicerWebWorker.js.worker.map
`,"text/plain; charset=us-ascii");L.VectorGrid.Slicer=L.VectorGrid.extend({options:{vectorTileLayerName:"sliced",extent:4096,maxZoom:14},initialize:function(o,h){L.VectorGrid.prototype.initialize.call(this,h);var h={};for(var c in this.options)c!=="rendererFactory"&&c!=="vectorTileLayerStyles"&&typeof this.options[c]!="function"&&(h[c]=this.options[c]);this._worker=new Worker(pe),this._worker.postMessage(["slice",o,h])},_getVectorTilePromise:function(o){var s=this,h=new Promise(function(g){s._worker.addEventListener("message",function w(x){x.data.coords&&x.data.coords.x===o.x&&x.data.coords.y===o.y&&x.data.coords.z===o.z&&(g(x.data),s._worker.removeEventListener("message",w))})});return this._worker.postMessage(["get",o]),h}}),L.vectorGrid.slicer=function(o,s){return new L.VectorGrid.Slicer(o,s)},L.Canvas.Tile=L.Canvas.extend({initialize:function(o,s,h){L.Canvas.prototype.initialize.call(this,h),this._tileCoord=o,this._size=s,this._initContainer(),this._container.setAttribute("width",this._size.x),this._container.setAttribute("height",this._size.y),this._layers={},this._drawnLayers={},this._drawing=!0,h.interactive&&(this._container.style.pointerEvents="auto")},getCoord:function(){return this._tileCoord},getContainer:function(){return this._container},getOffset:function(){return this._tileCoord.scaleBy(this._size).subtract(this._map.getPixelOrigin())},onAdd:L.Util.falseFn,addTo:function(o){this._map=o},removeFrom:function(o){delete this._map},_onClick:function(o){var s=this._map.mouseEventToLayerPoint(o).subtract(this.getOffset()),h,c;for(var g in this._layers)h=this._layers[g],h.options.interactive&&h._containsPoint(s)&&!this._map._draggableMoved(h)&&(c=h);c&&(L.DomEvent.fakeStop(o),this._fireEvent([c],o))},_onMouseMove:function(o){if(!(!this._map||this._map.dragging.moving()||this._map._animatingZoom)){var s=this._map.mouseEventToLayerPoint(o).subtract(this.getOffset());this._handleMouseHover(o,s)}},_updateIcon:function(o){if(this._drawing){var s=o.options.icon,h=s.options,c=L.point(h.iconSize),g=h.iconAnchor||c&&c.divideBy(2,!0),w=o._point.subtract(g),x=this._ctx,M=o._getImage();M.complete?x.drawImage(M,w.x,w.y,c.x,c.y):L.DomEvent.on(M,"load",function(){x.drawImage(M,w.x,w.y,c.x,c.y)}),this._drawnLayers[o._leaflet_id]=o}}}),L.canvas.tile=function(o,s,h){return new L.Canvas.Tile(o,s,h)}})();const Rr=Object.freeze(Object.defineProperty({__proto__:null},Symbol.toStringTag,{value:"Module"}));export{kr as C,Mr as G,Tr as L,Er as M,Or as P,Ir as T,Fr as W,Sr as a,Cr as b,Br as c,Ar as d,Zr as e,zr as f,Rr as g,Pr as u};
