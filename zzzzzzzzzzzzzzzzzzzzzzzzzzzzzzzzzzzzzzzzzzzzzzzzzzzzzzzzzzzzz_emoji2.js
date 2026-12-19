(function(){
var q=function(id){return document.getElementById(id)};
var stage=q("stage"),sw=q("sw"),ed=q("ed");
if(!stage||!sw||!ed||!window.FFTL||typeof S==="undefined")return;
S.emojis=S.emojis||[];
var host=document.createElement("div");host.id="emj";stage.appendChild(host);
var sel=null,lastW=0,dr=null,P={},g=null,cnt=0;

var st=document.createElement("style");
st.textContent="#emj{position:absolute;inset:0;overflow:hidden;pointer-events:none}#emj .ly{position:absolute;pointer-events:auto;touch-action:none;cursor:grab}#emj .ly *{pointer-events:none}#emj .ly>div>div{line-height:1;white-space:nowrap;user-select:none;-webkit-user-select:none}"
+"#emb{position:absolute;left:10px;right:10px;bottom:calc(112px + env(safe-area-inset-bottom,0px));z-index:9;display:none;gap:6px;align-items:center;padding:8px 10px;border-radius:16px;background:#141722;border:1px solid rgba(255,255,255,.12);box-shadow:0 12px 30px rgba(0,0,0,.5);color:#fff}"
+"#emb span{font-size:24px;line-height:1}#emb button{flex:1;padding:9px 4px;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font-size:13px;font-weight:700}#emb button.d{background:rgba(248,113,113,.25)}"
+"body.txo #emb{display:none!important}";
document.head.appendChild(st);
ed.insertAdjacentHTML("beforeend",'<div id="emb"><span id="emn"></span><button type="button" class="d" data-x="del">🗑 Hide</button><button type="button" data-x="up">＋</button><button type="button" data-x="dn">－</button><button type="button" data-x="rl">⟲</button><button type="button" data-x="rr">⟳</button><button type="button" data-x="cp">⧉</button><button type="button" data-x="no">✕</button></div>');

function W(){return stage.clientWidth||300}
function get(id){for(var i=0;i<S.emojis.length;i++)if(S.emojis[i].id===id)return S.emojis[i];return null}
function el(id){return host.querySelector('[data-id="'+id+'"]')}
function paint(m){
 var d=el(m.id);if(!d)return;
 d.style.left=m.x+"%";d.style.top=m.y+"%";
 d.style.transform="translate(-50%,-50%) rotate("+(m.rot||0)+"deg)";
 d.firstChild.firstChild.style.fontSize=Math.max(8,m.szr*W())+"px";
 d.style.outline=(sel===m.id)?"2px dashed #ffd24a":"none";
 d.style.outlineOffset="4px";
}
function mkEl(m){
 var d=document.createElement("div");d.className="ly em";d.dataset.id=m.id;d.style.display="none";
 d.innerHTML="<div><div></div></div>";d.firstChild.firstChild.textContent=m.e;
 host.appendChild(d);paint(m);
}
function vis(){
 var t=curT(),LT=FFTL.LT?FFTL.LT():null,w=W();
 if(w!==lastW){lastW=w;S.emojis.forEach(paint)}
 S.emojis.forEach(function(m){
  var d=el(m.id);if(!d)return;
  var on=!m.hid&&t>=m.ts&&t<m.te,v=on?"":"none";
  if(d.style.display!==v)d.style.display=v;
  if(LT)LT[m.id]={s:m.ts,e:m.te};
 });
}
function bar(){
 var m=sel&&get(sel),b=q("emb");
 if(!m){b.style.display="none";return}
 b.style.display="flex";q("emn").textContent=m.e;
}
function rebuild(){host.innerHTML="";S.emojis.forEach(mkEl);sel=null;bar();vis()}
function clear(){S.emojis=[];host.innerHTML="";sel=null;bar()}
function select(id){
 sel=id;S.picked.clear();
 [].forEach.call(document.querySelectorAll("#caps .w.sel"),function(x){x.classList.remove("sel")});
 [].forEach.call(document.querySelectorAll("#lay .ly"),function(e){e.style.outline="none"});
 S.emojis.forEach(paint);bar();
}
function unsel(){if(sel){sel=null;S.emojis.forEach(paint);bar()}}
[q("caps"),q("lay")].forEach(function(c){if(c)c.addEventListener("pointerdown",unsel,true)});

/* ek ungli se hilana */
host.addEventListener("pointerdown",function(e){
 var d=e.target.closest&&e.target.closest(".em");if(!d)return;
 select(d.dataset.id);
 var m=get(sel);dr={id:sel,x:e.clientX,y:e.clientY,mx:m.x,my:m.y};
 try{d.setPointerCapture(e.pointerId)}catch(x){}
 e.stopPropagation();
});
host.addEventListener("pointermove",function(e){
 if(!dr||g)return;
 var m=get(dr.id);if(!m)return;
 var r=stage.getBoundingClientRect();
 m.x=dr.mx+(e.clientX-dr.x)/r.width*100;m.y=dr.my+(e.clientY-dr.y)/r.height*100;paint(m);
});
host.addEventListener("pointerup",function(){dr=null});
host.addEventListener("pointercancel",function(){dr=null});

/* do ungli: bada-chhota aur ghumana */
function ang(a,b){return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)||1}
function ids(){return Object.keys(P)}
sw.addEventListener("pointerdown",function(e){
 P[e.pointerId]={x:e.clientX,y:e.clientY};
 if(ids().length===2)startG();
},true);
function startG(){
 var k=ids(),a=P[k[0]],b=P[k[1]],base={d:dist(a,b),a:ang(a,b),i0:k[0],i1:k[1]};
 g=null;
 if(sel&&get(sel)){var m=get(sel);g=Object.assign(base,{k:"em",z:m.szr,r:m.rot||0});dr=null}
 else if(S.picked.size){
  var arr=[];
  S.picked.forEach(function(id){var p=id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];if(w)arr.push({id:id,w:w,r:w.rot||0})});
  g=Object.assign(base,{k:"cap",arr:arr});
 }
}
window.addEventListener("pointermove",function(e){
 if(!P[e.pointerId])return;
 P[e.pointerId].x=e.clientX;P[e.pointerId].y=e.clientY;
 if(!g)return;
 var a=P[g.i0],b=P[g.i1];if(!a||!b)return;
 var dA=ang(a,b)-g.a;
 if(dA>180)dA-=360;
 if(dA<-180)dA+=360;
 if(g.k==="em"){
  var m=get(sel);if(!m)return;
  m.szr=Math.max(.02,Math.min(.6,g.z*dist(a,b)/g.d));m.rot=g.r+dA;paint(m);
 }else{
  g.arr.forEach(function(o){
   o.w.rot=o.r+dA;
   var n=document.querySelector('#caps .w[data-id="'+o.id+'"]');
   if(n&&n.firstChild)n.firstChild.style.rotate=o.w.rot+"deg";
  });
 }
},true);
function endP(e){
 delete P[e.pointerId];
 if(g&&ids().length<2){var cap=g.k==="cap";g=null;if(cap)render()}
}
window.addEventListener("pointerup",endP,true);
window.addEventListener("pointercancel",endP,true);

/* patti ke button */
q("emb").addEventListener("click",function(e){
 var b=e.target.closest("[data-x]");if(!b)return;
 var m=get(sel);if(!m)return;
 var x=b.dataset.x;
 if(x==="del"){m.hid=true;sel=null;S.emojis.forEach(paint);bar();vis();toast("Emoji hide kiya. Edit tab se wapas la sakte ho");return}
 if(x==="no"){sel=null;S.emojis.forEach(paint);bar();return}
 if(x==="cp"){
  var n=JSON.parse(JSON.stringify(m));n.id="E"+(Date.now()%1000000)+"_"+(++cnt);n.x=m.x+4;n.y=m.y+4;
  S.emojis.push(n);mkEl(n);select(n.id);vis();return;
 }
 if(x==="up")m.szr=Math.min(.6,m.szr*1.15);
 else if(x==="dn")m.szr=Math.max(.02,m.szr/1.15);
 else if(x==="rl")m.rot=(m.rot||0)-15;
 else if(x==="rr")m.rot=(m.rot||0)+15;
 paint(m);
});

/* Edit tab mein har caption ke neeche uske emoji */
var e2l=q("e2l");
function seekEm(m){if(S.play)window.togglePlay();seekTo(Math.max(0,Math.min(1000,(m.ts+.05)/(S.dur||1)*1000)))}
function inject(){
 if(!e2l)return;
 [].forEach.call(e2l.querySelectorAll(".e2r"),function(r){
  var nx=r.nextElementSibling;if(nx&&nx.classList.contains("emr"))return;
  var i=+r.dataset.i,l=S.lines[i],a=l&&l[0]&&l[0].ts;if(a===undefined)return;
  var ms=S.emojis.filter(function(m){return Math.abs(m.ts-a)<.08});
  if(!ms.length)return;
  r.insertAdjacentHTML("afterend",'<div class="emr" style="display:flex;gap:6px;margin:0 0 6px 52px;flex-wrap:wrap">'+ms.map(function(m){return '<button type="button" class="chip" data-em="'+m.id+'" style="padding:4px 10px;font-size:18px;opacity:'+(m.hid?".35":"1")+'">'+m.e+'</button>'}).join("")+'</div>');
 });
}
if(e2l){
 new MutationObserver(inject).observe(e2l,{childList:true});
 e2l.addEventListener("click",function(e){
  var b=e.target.closest("[data-em]");if(!b)return;
  var m=get(b.dataset.em);if(!m)return;
  m.hid=false;seekEm(m);select(m.id);vis();
  [].forEach.call(e2l.querySelectorAll("[data-em]"),function(x){var mm=get(x.dataset.em);x.style.opacity=(mm&&mm.hid)?".35":"1"});
  toast("Emoji chuna. Preview par hilao, bada-chhota ya ghumao");
 });
}

/* Edit tab mein caption ghumane ke button */
var e2s=q("e2s");
function injectR(){
 if(!e2s||e2s.querySelector(".rtw"))return;
 e2s.insertAdjacentHTML("beforeend",'<div class="rtw"><div class="lbl">Rotate (ghumao)</div><div class="chips"><button type="button" class="chip" data-rt="-15">⟲ 15°</button><button type="button" class="chip" data-rt="15">⟳ 15°</button><button type="button" class="chip" data-rt="0">Seedha</button></div><div class="lbl">Preview par do ungli se bhi ghuma sakte ho.</div></div>');
}
if(e2s){
 new MutationObserver(injectR).observe(e2s,{childList:true});
 e2s.addEventListener("click",function(e){
  var b=e.target.closest("[data-rt]");if(!b)return;
  var d=+b.dataset.rt,ws=[];
  S.picked.forEach(function(id){var p=id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];if(w)ws.push(w)});
  if(!ws.length)return toast("Pehle ek caption dabao");
  ws.forEach(function(w){if(d===0)delete w.rot;else w.rot=(w.rot||0)+d});
  render();
 });
}
injectR();

/* caption ki rotation dikhana */
var r1=window.render;
window.render=function(){
 r1();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];
  if(w&&w.rot&&o.firstChild)o.firstChild.style.rotate=w.rot+"deg";
 }
};
var m0=window.mark;
window.mark=function(){m0();vis()};
var oe=window.openEd;
window.openEd=function(m,sh){if(sh!==null&&sh!==undefined)clear();return oe(m,sh)};
setInterval(vis,300);
window.FFEM={rebuild:rebuild,clear:clear,vis:vis};
})();
