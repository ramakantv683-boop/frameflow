(function(){
var q=function(id){return document.getElementById(id)};
var sw=q("sw"),stage=q("stage");
if(!sw||!stage)return;
var z=1,px=0,py=0,P={},g=null,pn=null,lastTap=0;
sw.style.touchAction="none";sw.style.overflow="hidden";sw.style.position="relative";
var rb=document.createElement("button");rb.type="button";rb.id="zrb";rb.textContent="⤢ 1×";
rb.style.cssText="position:absolute;left:8px;top:8px;z-index:7;padding:7px 12px;border-radius:999px;background:#141722;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,.15);display:none";
sw.appendChild(rb);
function ap(){
 stage.style.transformOrigin="50% 50%";
 if(z===1&&!px&&!py){stage.style.transform="";rb.style.display="none"}
 else{stage.style.transform="translate("+px+"px,"+py+"px) scale("+z+")";rb.style.display="block"}
}
function reset(){z=1;px=0;py=0;ap()}
rb.onclick=reset;
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)||1}
function selRect(){
 var L=1e9,T=1e9,R=-1e9,B=-1e9,n=0;
 function add(r){n++;L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)}
 S.picked.forEach(function(id){var e=document.querySelector('#caps .w[data-id="'+id+'"]');if(e)add(e.getBoundingClientRect())});
 var ly=[].filter.call(document.querySelectorAll("#lay .ly"),function(e){return e.style.outline.indexOf("dashed")>-1})[0];
 if(ly)add(ly.getBoundingClientRect());
 return n?{l:L,t:T,r:R,b:B}:null;
}
function inside(p,R){return p.x>=R.l-24&&p.x<=R.r+24&&p.y>=R.t-24&&p.y<=R.b+24}
sw.addEventListener("pointerdown",function(e){
 if(e.target===rb)return;
 if(e.target.closest&&e.target.closest("#rzh,#rzx,.fabb"))return;
 P[e.pointerId]={x:e.clientX,y:e.clientY};
 var ids=Object.keys(P);
 if(ids.length===2){
  var a=P[ids[0]],b=P[ids[1]],R=selRect();
  if(R&&inside(a,R))return;
  g={d:dist(a,b),z:z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,px:px,py:py,i0:ids[0],i1:ids[1]};
  pn=null;
  e.stopPropagation();
 }else if(ids.length===1){
  var onObj=e.target.closest&&e.target.closest(".w,.ly");
  var now=Date.now();
  if(!onObj){
   if(now-lastTap<300&&z!==1)reset();
   lastTap=now;
  }
  if(z!==1&&!onObj)pn={x:e.clientX,y:e.clientY,px:px,py:py};
 }
},true);
window.addEventListener("pointermove",function(e){
 if(!P[e.pointerId])return;
 P[e.pointerId].x=e.clientX;P[e.pointerId].y=e.clientY;
 if(g){
  var a=P[g.i0],b=P[g.i1];if(!a||!b)return;
  z=Math.max(.35,Math.min(4,g.z*dist(a,b)/g.d));
  px=g.px+((a.x+b.x)/2-g.mx);py=g.py+((a.y+b.y)/2-g.my);
  ap();
 }else if(pn){
  px=pn.px+(e.clientX-pn.x);py=pn.py+(e.clientY-pn.y);ap();
 }
},true);
function up(e){
 delete P[e.pointerId];
 if(g&&(String(e.pointerId)===g.i0||String(e.pointerId)===g.i1))g=null;
 pn=null;
}
window.addEventListener("pointerup",up,true);
window.addEventListener("pointercancel",up,true);
setInterval(function(){
 var a=q("xov"),b=q("fxo");
 var ex=(a&&a.style.display==="flex")||(b&&b.style.display==="flex");
 if(ex&&(z!==1||px||py))reset();
},150);
})();
