(function(){
var q=function(id){return document.getElementById(id)};
var stage=q("stage");
stage.style.touchAction="none";
var hid=false;

var h=document.createElement("div");h.id="rzh";h.textContent="⤡";
h.style.cssText="position:absolute;width:36px;height:36px;border-radius:50%;background:#ff4f81;color:#fff;font-size:20px;display:none;align-items:center;justify-content:center;z-index:9;touch-action:none;box-shadow:0 2px 8px rgba(0,0,0,.5);transform:translate(-50%,-50%)";
var x=document.createElement("div");x.id="rzx";x.textContent="✕";
x.style.cssText="position:absolute;width:26px;height:26px;border-radius:50%;background:#333;color:#fff;font-size:14px;display:none;align-items:center;justify-content:center;z-index:9;box-shadow:0 2px 8px rgba(0,0,0,.5);transform:translate(-50%,-50%)";
stage.appendChild(h);stage.appendChild(x);
x.addEventListener("pointerdown",function(e){e.stopPropagation();hid=true});

function target(){
 if(S.picked.size){
  var L=1e9,T=1e9,R=-1e9,B=-1e9,n=0;
  S.picked.forEach(function(id){
   var e=document.querySelector('#caps .w[data-id="'+id+'"]');if(!e)return;
   var b=e.getBoundingClientRect();n++;
   L=Math.min(L,b.left);T=Math.min(T,b.top);R=Math.max(R,b.right);B=Math.max(B,b.bottom);
  });
  if(n)return{k:"cap",l:L,t:T,r:R,b:B};
 }
 var ly=[].filter.call(document.querySelectorAll("#lay .ly"),function(e){return e.style.outline.indexOf("dashed")>-1})[0];
 if(ly){var b2=ly.getBoundingClientRect();return{k:"lay",l:b2.left,t:b2.top,r:b2.right,b:b2.bottom,el:ly}}
 return null;
}
function snap(t){
 if(t.k==="cap"){
  var a=[];
  S.picked.forEach(function(id){
   var p=id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]],el=document.querySelector('#caps .w[data-id="'+id+'"]');
   if(w&&el)a.push({w:w,i:el.firstChild,f:w.fs||parseFloat(getComputedStyle(el.firstChild).fontSize)||20});
  });
  return{k:"cap",a:a,dirty:false};
 }
 var el=t.el,m=el.firstChild&&el.firstChild.firstChild,txt=!!m&&m.tagName==="DIV";
 var rm=/rotate\((-?[\d.]+)deg\)/.exec(el.style.transform);
 return{k:"lay",txt:txt,b:txt?(parseFloat(m.style.fontSize)||30):(parseFloat(el.style.width)||40),rot:rm?parseFloat(rm[1]):0};
}
function setS(k,v,mn,mx){
 var s=document.querySelector("#lb input[data-k='"+k+"']");if(!s)return;
 s.min=mn;s.max=mx;
 s.value=Math.round(Math.max(mn,Math.min(mx,v)));
 s.dispatchEvent(new Event("input",{bubbles:true}));
}
function apply(b,f,rd){
 if(b.k==="cap"){
  b.a.forEach(function(o){var v=Math.max(8,Math.min(160,o.f*f));o.w.fs=Math.round(v);o.i.style.fontSize=v+"px"});
  b.dirty=true;
 }else{
  if(b.txt)setS("size",b.b*f,10,400);else setS("w",b.b*f,8,300);
  if(rd!==undefined)setS("rot",((b.rot+rd+540)%360)-180,-180,180);
 }
}

/* gola kheench kar */
var hd=null;
h.addEventListener("pointerdown",function(e){
 var t=target();if(!t)return;
 e.stopPropagation();e.preventDefault();
 var cx=(t.l+t.r)/2,cy=(t.t+t.b)/2;
 hd={b:snap(t),cx:cx,cy:cy,d0:Math.max(20,Math.hypot(e.clientX-cx,e.clientY-cy))};
 try{h.setPointerCapture(e.pointerId)}catch(z){}
});
h.addEventListener("pointermove",function(e){
 if(!hd)return;
 apply(hd.b,Math.hypot(e.clientX-hd.cx,e.clientY-hd.cy)/hd.d0);
});
function endH(){if(hd&&hd.b.dirty)render();hd=null}
h.addEventListener("pointerup",endH);
h.addEventListener("pointercancel",endH);

/* do ungli pinch */
var P={},pn=null;
stage.addEventListener("pointerdown",function(e){
 if(e.target.closest&&e.target.closest(".w,.ly"))hid=false;
 P[e.pointerId]={x:e.clientX,y:e.clientY};
 var ids=Object.keys(P);
 if(ids.length===2){
  var t=target();
  if(t){var a=P[ids[0]],b=P[ids[1]];pn={b:snap(t),d:Math.hypot(a.x-b.x,a.y-b.y)||1,g:Math.atan2(b.y-a.y,b.x-a.x),ids:ids}}
 }
});
stage.addEventListener("pointermove",function(e){
 if(!P[e.pointerId])return;
 P[e.pointerId].x=e.clientX;P[e.pointerId].y=e.clientY;
 if(!pn)return;
 var a=P[pn.ids[0]],b=P[pn.ids[1]];if(!a||!b)return;
 var d=Math.hypot(a.x-b.x,a.y-b.y),g=Math.atan2(b.y-a.y,b.x-a.x);
 apply(pn.b,d/pn.d,(g-pn.g)*180/Math.PI);
});
function endP(e){
 delete P[e.pointerId];
 if(pn&&Object.keys(P).length<2){if(pn.b.dirty)render();pn=null}
}
stage.addEventListener("pointerup",endP);
stage.addEventListener("pointercancel",endP);

/* layer dabane par caption ka select hata do */
var lay=q("lay");
if(lay)lay.addEventListener("pointerdown",function(e){
 if(e.target.closest(".ly")&&S.picked.size){
  S.picked.clear();
  [].forEach.call(document.querySelectorAll("#caps .w.sel"),function(n){n.classList.remove("sel")});
 }
},true);

/* gola sahi jagah rakho */
(function loop(){
 var t=null;
 try{if(q("ed").classList.contains("on")&&!hid)t=target()}catch(e){}
 if(t){
  var s=stage.getBoundingClientRect();
  h.style.display="flex";
  h.style.left=Math.max(18,Math.min(s.width-18,t.r-s.left+4))+"px";
  h.style.top=Math.max(18,Math.min(s.height-18,t.b-s.top+4))+"px";
  x.style.display="flex";
  x.style.left=Math.max(14,Math.min(s.width-14,t.r-s.left+4))+"px";
  x.style.top=Math.max(14,Math.min(s.height-14,t.t-s.top-4))+"px";
 }else{h.style.display="none";x.style.display="none"}
 requestAnimationFrame(loop);
})();
})();
