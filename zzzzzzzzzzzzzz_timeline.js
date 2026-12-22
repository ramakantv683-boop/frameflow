(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),mw=q("mw"),vid0=q("vid"),bg0=q("bg");
var clips=[],T=0,total=8,playing=false,last=0,uid=0,selC=null,selL=null,pps=60,cw=300,needScroll=true,cur=null,LT={},lastMode="clip",drag=null,capBusy=false,selP=false,lastFF="",lastIdle=0;
vid0.style.display="none";bg0.style.display="none";

var css=document.createElement("style");
css.textContent="#tlw{position:relative;height:150px;background:#14161c;flex:none}#tlx{position:absolute;inset:0;overflow:auto}#tli{position:relative;min-height:100%}#tlc{position:absolute;top:0}.tlb{position:absolute;border-radius:6px;overflow:hidden;font-size:10px;color:#fff;white-space:nowrap;box-sizing:border-box}.tlcl{background-color:#2b2f3a;background-repeat:repeat-x;background-size:auto 100%;border:2px solid transparent}.tlb.on{border-color:#fff!important}.hd{position:absolute;top:0;bottom:0;width:20px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;touch-action:none;z-index:3;font-size:12px;font-weight:700}#tph{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff;z-index:5;pointer-events:none;box-shadow:0 0 4px #000}#tlbar{display:flex;overflow-x:auto;gap:2px;padding:2px 6px;background:#14161c;flex:none}#tlbar button{flex:0 0 54px;display:flex;flex-direction:column;align-items:center;padding:3px 0;font-size:10px;color:#fff}#tlbar button b{font-size:17px;font-weight:400}"+
".tlp{height:24px;border-radius:7px;line-height:24px;background:linear-gradient(135deg,#ff4f81,#c471ed);overflow:hidden}.tlp.mn{background:linear-gradient(135deg,#00b3b3,#4cc9f0)}.tlp.on{overflow:visible;touch-action:none;border:2px solid #fff;line-height:20px}.tlpx{display:block;padding:0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}.tlp .hd{border-radius:6px}";
document.head.appendChild(css);

var anchor=q("tl2")||document.querySelector(".ctl");
if(q("tl2"))q("tl2").style.display="none";
anchor.insertAdjacentHTML("afterend",
'<div id="tlw"><div id="tlx"><div id="tli"><div id="tlc"></div></div></div><div id="tph"></div></div>'+
'<div id="tlbar"><button data-a="add"><b>➕</b>Clip</button><button data-a="split"><b>✂️</b>Split</button><button data-a="dup"><b>⧉</b>Copy</button><button data-a="del"><b>🗑</b>Delete</button><button data-a="time"><b>⏱</b>Time</button><button data-a="left"><b>◀</b>Peeche</button><button data-a="right"><b>▶</b>Aage</button><button data-a="rep"><b>🔄</b>Replace</button><button data-a="zi"><b>🔍</b>＋</button><button data-a="zo"><b>🔍</b>－</button><input type="file" id="tlrp" accept="image/*,video/*" hidden></div>'+
'<div id="tlt" style="display:none;align-items:center;gap:8px;padding:4px 14px;background:#14161c;flex:none;font-size:12px">Image ka time <input type="range" id="tld" min="3" max="600" value="30" style="flex:1;accent-color:#ff4f81"><span id="tdv"></span></div>');
var tlx=q("tlx"),tli=q("tli"),tlc=q("tlc");

/* ---------- helpers ---------- */
function fT(s){return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0")}
function fD(s){return s.toFixed(1)+"s"}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function clen(c){return c.type==="vid"?c.out-c.in:c.len}
function byId(id){for(var i=0;i<clips.length;i++)if(clips[i].id===id)return clips[i];return null}
function clipAt(t){for(var i=0;i<clips.length;i++){if(t<clips[i].start+clen(clips[i])-1e-6)return i}return clips.length-1}
function relayout(){
 var t=0;clips.forEach(function(c){c.start=t;t+=clen(c)});
 total=clips.length?t:8;S.dur=Math.max(total,1);
 S.img=(clips.length&&clips[0].thumb)?clips[0].thumb:"";
}
function fitMode(){return vid0.style.objectFit||"cover"}
function lids(){return [].map.call(document.querySelectorAll("#lay .ly"),function(e){return e.dataset.id})}
function lbl(e){
 var im=e.querySelector("img"),vd=e.querySelector("video");
 if(im)return '<img src="'+im.src+'" style="height:100%;vertical-align:middle;pointer-events:none"> ';
 if(vd)return "🎬 PiP";
 return "T: "+(e.textContent||"").slice(0,14);
}

/* ---------- clip banana ---------- */
function adopt(c){
 var e=c.el;
 e.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:none;object-fit:"+fitMode();
 if(c.type==="img")e.draggable=false;
 mw.appendChild(e);
}
function mkVideo(blob,u,name){return new Promise(function(res,rej){
 var v=document.createElement("video");v.preload="auto";v.setAttribute("playsinline","");v.src=u;
 v.onloadedmetadata=function(){
  var d=v.duration;if(!isFinite(d)||d<=0)return rej(new Error("video ki length nahi mili"));
  var c={id:"C"+(++uid),type:"vid",blob:blob,src:u,name:name,el:v,src_d:d,in:0,out:d,thumb:""};
  v.onseeked=function(){
   try{var cv=document.createElement("canvas"),vw=v.videoWidth,vh=v.videoHeight,h=60,w=Math.round(h*vw/vh)||34;cv.width=w;cv.height=h;cv.getContext("2d").drawImage(v,0,0,w,h);c.thumb=cv.toDataURL("image/jpeg",.6)}catch(e){}
   v.onseeked=null;adopt(c);res(c);
  };
  v.currentTime=Math.min(.3,d/2);
 };
 v.onerror=function(){rej(new Error("video chal nahi paya"))};
})}
function mkImage(blob,u,name){return new Promise(function(res,rej){
 var im=new Image();
 im.onload=function(){
  var cv=document.createElement("canvas"),h=60,w=Math.round(h*im.naturalWidth/im.naturalHeight)||60;cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0,w,h);
  var c={id:"C"+(++uid),type:"img",blob:blob,src:u,name:name,el:im,len:3,thumb:cv.toDataURL("image/jpeg",.6)};
  adopt(c);res(c);
 };
 im.onerror=function(){rej(new Error("image khuli nahi"))};
 im.src=u;
})}
function load(f){
 var isImg=/^image/.test(f.type);
 return f.arrayBuffer().then(function(b){
  var blob=new Blob([b],{type:f.type||(isImg?"image/png":"video/mp4")});
  var u=URL.createObjectURL(blob);
  return isImg?mkImage(blob,u,f.name):mkVideo(blob,u,f.name);
 });
}
function addFiles(files){
 var arr=Array.prototype.slice.call(files||[]),p=Promise.resolve();
 arr.forEach(function(f){
  p=p.then(function(){
   toast("Taiyaar ho raha hai: "+(f.name||""));
   return load(f).then(function(c){clips.push(c);relayout();selC=c.id;selL=null;selP=false;lastMode="clip";draw();var m=q("mi");if(m)m.textContent="Timeline mein "+clips.length+" clip hain";toast("Clip jud gayi")});
  }).catch(function(e){toast("File nahi padh paya: "+(e&&e.message?e.message:e))});
 });
}
window.setVid=function(i){addFiles(i.files)};
window.setImg=function(i){addFiles(i.files)};
[].forEach.call(document.querySelectorAll("#sh-media input[type=file]"),function(i){if(/image|video/.test(i.accept))i.multiple=true});

function clone(c){
 var n={id:"C"+(++uid),type:c.type,blob:c.blob,src:c.src,name:c.name,thumb:c.thumb,in:c.in,out:c.out,src_d:c.src_d,len:c.len},e;
 if(c.type==="vid"){e=document.createElement("video");e.preload="auto";e.setAttribute("playsinline","");e.src=c.src}
 else{e=new Image();e.src=c.src}
 n.el=e;adopt(n);return n;
}
function removeClip(c){if(c.el&&c.el.parentNode)c.el.parentNode.removeChild(c.el);if(cur===c)cur=null}
function clearAll(){
 pause();clips.forEach(removeClip);clips=[];cur=null;selC=null;selL=null;selP=false;T=0;LT={};relayout();draw();
}

/* ---------- playback ---------- */
function setPlayIcon(){S.play=playing;q("play").textContent=playing?"⏸":"▶"}
function pauseAll(){
 if(cur&&cur.type==="vid"){try{cur.el.pause()}catch(e){}}
 if(S.aud){try{S.aud.pause()}catch(e){}}
}
function pause(){playing=false;setPlayIcon();pauseAll()}
function play(){
 if(T>=total-.05)T=0;
 needScroll=true;playing=true;last=performance.now();setPlayIcon();
 if(S.aud){try{S.aud.currentTime=T%(S.aud.duration||1e9);var p=S.aud.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
}
window.togglePlay=function(){if(playing)pause();else play()};
window.curT=function(){return T};
window.seekTo=function(v){
 T=Math.max(0,Math.min(total,v/1000*S.dur));needScroll=true;
 if(S.aud&&S.aud.duration){try{S.aud.currentTime=T%S.aud.duration}catch(e){}}
};
function show(i,t){
 var c=clips[i];if(!c)return;
 if(cur!==c){
  if(cur){cur.el.style.display="none";if(cur.type==="vid"){try{cur.el.pause()}catch(e){}}}
  cur=c;c.el.style.display="block";
 }
 var of=fitMode();if(c.el.style.objectFit!==of)c.el.style.objectFit=of;
 if(c.type==="vid"){
  var want=c.in+(t-c.start);
  if(Math.abs(c.el.currentTime-want)>(playing?.4:.04)){try{c.el.currentTime=want}catch(e){}}
  if(playing&&c.el.paused){var p=c.el.play();if(p&&p.catch)p.catch(function(){})}
  if(!playing&&!c.el.paused)c.el.pause();
 }
}
function layers(){
 var els=document.querySelectorAll("#lay .ly");
 for(var i=0;i<els.length;i++){
  var e=els[i],id=e.dataset.id,t=LT[id];
  if(!t)t=LT[id]={s:T,e:null};
  var en=t.e===null?total:t.e;
  var v=(T>=t.s-1e-6&&T<en)?"":"none";
  if(e.style.display!==v)e.style.display=v;
 }
}
function tick(now){
 /* video ruka ho to kam baar chalao (phone kam garam hoga) */
 if(!playing&&!needScroll&&now-lastIdle<120){requestAnimationFrame(tick);return}
 lastIdle=now;
 if(playing){
  var dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;T+=dt;
  if(T>=total){T=total;pause()}
 }
 var i=clips.length?clipAt(T):-1;
 if(i>=0)show(i,Math.min(T,Math.max(0,total-.001)));
 else if(cur){cur.el.style.display="none";cur=null}
 layers();
 if(playing||needScroll){var x=T*pps;if(Math.abs(tlx.scrollLeft-x)>1)tlx.scrollLeft=x;needScroll=false}
 requestAnimationFrame(tick);
}
tlx.addEventListener("scroll",function(){
 lastIdle=0;
 if(Math.abs(tlx.scrollLeft-T*pps)<1.5)return;
 T=Math.max(0,Math.min(total,tlx.scrollLeft/pps));
 if(S.aud&&S.aud.duration){try{S.aud.currentTime=T%S.aud.duration}catch(e){}}
});
tlx.addEventListener("touchstart",function(){if(playing)pause()},{passive:true});

/* ---------- timeline drawing ---------- */
function draw(){
 cw=tlx.clientWidth||cw;
 var w=total*pps;
 tli.style.width=(w+cw)+"px";tlc.style.left=(cw/2)+"px";tlc.style.width=w+"px";
 var h="",y=16,step=pps>=100?1:(pps>=40?2:5);
 for(var s=0;s<=Math.floor(total);s+=step)h+='<span style="position:absolute;left:'+(s*pps)+'px;top:0;font-size:9px;color:#888;border-left:1px solid #444;padding-left:2px;height:14px">'+fT(s)+'</span>';
 /* caption patti (naya system: FFC.L) */
 var CL=(window.FFC&&FFC.L)||[],capSel=selP&&!selC&&!selL,laneEnd=[],lane=[];
 CL.forEach(function(l,i){var k=0,e=Math.max(l.e,l.s+8/pps);while(laneEnd[k]!==undefined&&laneEnd[k]>l.s+.01)k++;laneEnd[k]=e;lane[i]=k});
 CL.forEach(function(l,i){
  var on=capSel&&i===FFC.sel,txt=(l.ws||[]).map(function(x){return x.w}).join(" ");
  h+='<div class="tlb tlp'+(on?" on":"")+(l.man?" mn":"")+'" data-p="'+i+'" style="left:'+(l.s*pps)+'px;top:'+(y+lane[i]*28)+'px;width:'+Math.max(8,(l.e-l.s)*pps)+'px"><span class="tlpx">'+esc(txt)+'</span>'+(on?'<div class="hd" data-h="ps" style="left:-20px">‹</div><div class="hd" data-h="pe" style="right:-20px">›</div>':'')+'</div>';
 });
 if(CL.length)y+=28*Math.max(1,laneEnd.length);
 [].forEach.call(document.querySelectorAll("#lay .ly"),function(e){
  var id=e.dataset.id,t=LT[id]||(LT[id]={s:0,e:null}),en=t.e===null?total:t.e,on=selL===id;
  h+='<div class="tlb'+(on?" on":"")+'" data-l="'+id+'" style="left:'+(t.s*pps)+'px;top:'+y+'px;height:22px;width:'+Math.max(14,(en-t.s)*pps)+'px;background:#3b4a8a;border:2px solid transparent;padding:0 22px">'+lbl(e)+(on?'<div class="hd" data-h="ls" style="left:0">‹</div><div class="hd" data-h="le" style="right:0">›</div>':'')+'</div>';
  y+=25;
 });
 clips.forEach(function(c){
  var on=selC===c.id,len=clen(c);
  h+='<div class="tlb tlcl'+(on?" on":"")+'" data-c="'+c.id+'" style="left:'+(c.start*pps)+'px;top:'+y+'px;height:52px;width:'+(len*pps)+'px;background-image:url('+c.thumb+')"><span style="position:absolute;bottom:1px;left:'+(on?24:4)+'px;text-shadow:0 0 3px #000,0 0 3px #000">'+fD(len)+'</span>'+(on?'<div class="hd" data-h="cl" style="left:0">‹</div><div class="hd" data-h="cr" style="right:0">›</div>':'')+'</div>';
 });
 if(!clips.length)h+='<div style="position:absolute;left:0;top:'+y+'px;font-size:12px;color:#888;width:260px">➕ se video ya image jodo</div>';
 tlc.style.height=(y+56)+"px";tli.style.height=(y+60)+"px";
 tlc.innerHTML=h;needScroll=true;
}
function place(){
 relayout();
 tli.style.width=(total*pps+cw)+"px";tlc.style.width=(total*pps)+"px";
 [].forEach.call(tlc.querySelectorAll("[data-c]"),function(b){
  var c=byId(b.dataset.c);if(!c)return;
  b.style.left=(c.start*pps)+"px";b.style.width=(clen(c)*pps)+"px";
  var sp=b.querySelector("span");if(sp)sp.textContent=fD(clen(c));
 });
 [].forEach.call(tlc.querySelectorAll("[data-l]"),function(b){
  var t=LT[b.dataset.l];if(!t)return;
  var en=t.e===null?total:t.e;
  b.style.left=(t.s*pps)+"px";b.style.width=Math.max(14,(en-t.s)*pps)+"px";
 });
 [].forEach.call(tlc.querySelectorAll("[data-p]"),function(b){
  var l=window.FFC&&FFC.L[+b.dataset.p];if(!l)return;
  b.style.left=(l.s*pps)+"px";b.style.width=Math.max(8,(l.e-l.s)*pps)+"px";
 });
}
if(window.ResizeObserver)new ResizeObserver(function(){draw()}).observe(tlx);

/* ---------- select, trim ---------- */
tlc.addEventListener("click",function(e){
 if(e.target.closest("[data-h]"))return;
 var c=e.target.closest("[data-c]");
 if(c){selC=c.dataset.c;selL=null;selP=false;lastMode="clip";draw();return}
 var l=e.target.closest("[data-l]");
 if(l){selL=l.dataset.l;selC=null;selP=false;lastMode="layer";var chip=document.querySelector('#lb [data-sel="'+selL+'"]');if(chip)chip.click();draw();return}
 var p=e.target.closest("[data-p]");
 if(p){
  var ix=+p.dataset.p,cl=window.FFC&&FFC.L[ix];
  if(cl){FFC.sel=ix;selP=true;selC=null;selL=null;T=Math.min(total,cl.s+.05);needScroll=true}
  draw();return;
 }
 var k=e.target.closest("[data-k]");
 if(k){T=parseFloat(k.dataset.k);needScroll=true;return}
 selC=null;selL=null;selP=false;draw();
});
tlc.addEventListener("pointerdown",function(e){
 var h=e.target.closest("[data-h]"),body=null;
 if(!h)body=e.target.closest(".tlp.on");
 if(!h&&!body)return;
 e.preventDefault();e.stopPropagation();
 var k=h?h.dataset.h:"pm";
 var obj=(k[0]==="p")?(window.FFC&&FFC.L[FFC.sel]):((k==="cl"||k==="cr")?byId(selC):LT[selL]);
 if(!obj)return;
 if(playing)pause();
 drag={k:k,x:e.clientX,ref:obj,o:(k[0]==="c")?{in:obj.in,out:obj.out,len:obj.len}:{s:obj.s,e:obj.e===null?total:obj.e}};
 try{(h||body).setPointerCapture(e.pointerId)}catch(x){}
});
tlc.addEventListener("pointermove",function(e){
 if(!drag)return;
 var dt=(e.clientX-drag.x)/pps,r=drag.ref,o=drag.o;
 if(drag.k==="cr"){
  if(r.type==="vid")r.out=Math.max(r.in+.3,Math.min(r.src_d,o.out+dt));
  else r.len=Math.max(.3,Math.min(120,o.len+dt));
 }else if(drag.k==="cl"){
  if(r.type==="vid")r.in=Math.max(0,Math.min(o.out-.3,o.in+dt));
  else r.len=Math.max(.3,Math.min(120,o.len-dt));
 }else if(drag.k==="ls"){
  r.s=Math.max(0,Math.min(o.e-.3,o.s+dt));
 }else if(drag.k==="le"){
  r.e=Math.max(r.s+.3,Math.min(total,o.e+dt));
  if(r.e>=total-.02)r.e=null;
 }else if(drag.k==="ps"){
  r.s=Math.max(0,Math.min(o.e-.3,o.s+dt));
 }else if(drag.k==="pe"){
  r.e=Math.max(r.s+.3,Math.min(total,o.e+dt));
 }else if(drag.k==="pm"){
  var ln=o.e-o.s;
  r.s=Math.max(0,Math.min(Math.max(0,total-ln),o.s+dt));r.e=r.s+ln;
 }
 place();
});
function commitCap(d){
 var l=d.ref,os=d.o.s,oe=d.o.e,ns=l.s,ne=l.e,k=(ne-ns)/Math.max(.01,oe-os);
 (l.ws||[]).forEach(function(w){w.s=ns+(w.s-os)*k;w.e=ns+(w.e-os)*k});
 FFC.L.sort(function(a,b){return a.s-b.s});
 FFC.sel=Math.max(0,FFC.L.indexOf(l));
 T=Math.min(total,l.s+.05);needScroll=true;
 try{if(window.FFTX&&FFTX.redraw)FFTX.redraw()}catch(e){}
}
function endDrag(){
 if(!drag)return;
 var d=drag;drag=null;
 if(d.k[0]==="p")commitCap(d);
 relayout();draw();
}
tlc.addEventListener("pointerup",endDrag);
tlc.addEventListener("pointercancel",endDrag);

/* ---------- toolbar ---------- */
var rp=q("tlrp");
q("tlbar").addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(b)act(b.dataset.a)});
function layerAct(a){
 var id=selL,t=LT[id];if(!t)return;
 var chip=document.querySelector('#lb [data-sel="'+id+'"]');
 if(a==="split"||a==="dup"){
  var en=t.e===null?total:t.e;
  if(a==="split"&&(T<t.s+.25||T>en-.25))return toast("Playhead ko layer ke beech mein lao");
  if(chip)chip.click();
  var before=lids(),d=document.querySelector("#lb [data-act='dup']");
  if(!d)return;d.click();
  var nid=lids().filter(function(x){return before.indexOf(x)<0})[0];
  if(nid){if(a==="split"){LT[nid]={s:T,e:t.e};t.e=T}else{LT[nid]={s:t.s,e:t.e}}}
  draw();toast(a==="split"?"Split ho gaya":"Copy ban gayi");return;
 }
 if(a==="del"){
  if(chip)chip.click();
  var x=document.querySelector("#lb [data-act='del']");if(x)x.click();
  delete LT[id];selL=null;draw();return;
 }
 toast("Ye option layer par nahi lagta");
}
function capAct(a){
 var L=window.FFC&&FFC.L;if(!L||!L[FFC.sel])return;
 var l=L[FFC.sel];
 function redraw(){try{if(window.FFTX&&FFTX.redraw)FFTX.redraw()}catch(e){}}
 if(a==="del"){
  L.splice(FFC.sel,1);FFC.sel=Math.max(0,Math.min(FFC.sel,L.length-1));selP=false;
  if(L.length)redraw();
  draw();toast("Hata diya");return;
 }
 if(a==="dup"){
  var n=JSON.parse(JSON.stringify(l)),len=l.e-l.s,ns=Math.min(Math.max(0,total-len),l.e+.1),k=ns-l.s;
  n.ws.forEach(function(w){w.s+=k;w.e+=k});n.s=ns;n.e=ns+len;
  L.push(n);L.sort(function(a,b){return a.s-b.s});FFC.sel=L.indexOf(n);
  redraw();T=Math.min(total,n.s+.05);needScroll=true;draw();toast("Copy ban gayi");return;
 }
 if(a==="split"){
  if(T<l.s+.25||T>l.e-.25)return toast("Playhead ko caption ke beech mein lao");
  var ix=-1;
  for(var i=0;i<l.ws.length;i++){if(l.ws[i].s>=T-.01){ix=i;break}}
  if(ix<=0)return toast("Playhead ko do shabdon ke beech mein lao");
  var n2=JSON.parse(JSON.stringify(l));
  n2.ws=n2.ws.slice(ix);n2.s=T;n2.e=l.e;n2.emo="";
  l.ws=l.ws.slice(0,ix);l.e=T;
  L.push(n2);L.sort(function(a,b){return a.s-b.s});FFC.sel=L.indexOf(l);
  redraw();draw();toast("Split ho gaya");return;
 }
 toast("Ye option caption par nahi lagta");
}
function act(a){
 if(a==="add")return sheet("media");
 if(a==="zi"||a==="zo"){pps=Math.max(20,Math.min(300,pps*(a==="zi"?1.4:1/1.4)));draw();return}
 if(selP&&!selC&&!selL&&window.FFC&&FFC.L[FFC.sel]){capAct(a);return}
 if(selL){layerAct(a);return}
 var c=byId(selC);
 if(a==="split"){
  c=c||clips[clipAt(T)];if(!c)return toast("Clip nahi mili");
  var lo=T-c.start;
  if(lo<.25||lo>clen(c)-.25)return toast("Playhead ko clip ke beech mein lao");
  var n=clone(c);
  if(c.type==="vid"){var m=c.in+lo;n.in=m;n.out=c.out;c.out=m}else{n.len=c.len-lo;c.len=lo}
  clips.splice(clips.indexOf(c)+1,0,n);selC=c.id;relayout();draw();toast("Split ho gaya");return;
 }
 if(!c)return toast("Pehle timeline mein clip dabao");
 var i=clips.indexOf(c);
 if(a==="dup"){var d=clone(c);clips.splice(i+1,0,d);selC=d.id;relayout();draw();toast("Copy ban gayi")}
 else if(a==="del"){removeClip(c);clips.splice(i,1);selC=null;relayout();T=Math.min(T,total);draw();toast("Hata diya")}
 else if(a==="left"){if(i>0){clips.splice(i,1);clips.splice(i-1,0,c);relayout();draw()}}
 else if(a==="right"){if(i<clips.length-1){clips.splice(i,1);clips.splice(i+1,0,c);relayout();draw()}}
 else if(a==="rep"){rp.click()}
 else if(a==="time"){
  if(c.type!=="img")return toast("Time sirf image ka badalta hai. Video ko ‹ › se trim karo");
  var p=q("tlt");p.style.display=p.style.display==="none"?"flex":"none";
  q("tld").value=Math.round(c.len*10);q("tdv").textContent=fD(c.len);
 }
}
q("tld").addEventListener("input",function(){
 var c=byId(selC);if(!c||c.type!=="img")return;
 c.len=this.value/10;q("tdv").textContent=fD(c.len);place();
});
q("tld").addEventListener("change",function(){draw()});
rp.onchange=function(){
 var f=this.files[0];this.value="";if(!f)return;
 var c=byId(selC);if(!c)return toast("Pehle timeline mein clip dabao");
 load(f).then(function(n){
  var i=clips.indexOf(c);removeClip(c);
  if(n.type==="img")n.len=c.type==="img"?c.len:Math.min(clen(c),60);
  clips[i]=n;selC=n.id;relayout();draw();toast("Replace ho gaya");
 }).catch(function(e){toast("File nahi padh paya")});
};

/* ---------- layers / captions badlav pakadna ---------- */
var lastLy="",lastOut=null,lastCap="";
setInterval(function(){
 var ids=lids().join(","),out=null;
 [].forEach.call(document.querySelectorAll("#lay .ly"),function(e){if(e.style.outline.indexOf("dashed")>-1)out=e.dataset.id});
 var L=S.lines,sig=L.length+":"+(L[0]&&L[0][0]&&L[0][0].ts)+":"+(L.length&&L[L.length-1][0]&&L[L.length-1][0].ts);
 var chg=false;
 if(ids!==lastLy){lastLy=ids;var arr=ids.split(",");Object.keys(LT).forEach(function(k){if(arr.indexOf(k)<0)delete LT[k]});chg=true}
 if(out!==lastOut){lastOut=out;if(out&&out!==selL&&!drag){selL=out;selC=null;selP=false;lastMode="layer";chg=true}}
 if(sig!==lastCap){lastCap=sig;chg=true}
 var ff="";
 if(window.FFC&&FFC.L)ff=FFC.L.map(function(l){return l.s.toFixed(2)+"-"+l.e.toFixed(2)+"-"+((l.ws&&l.ws[0])?l.ws[0].w:"")+(l.man?"m":"")}).join("|")+":"+FFC.sel;
 if(ff!==lastFF){lastFF=ff;chg=true}
 if(chg&&!drag)draw();
},350);

/* ---------- cloud captions: poori timeline ki awaaz se ---------- */
var IV={"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri"};
var MA={"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri"};
var CO={"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"};
function tr(s){
 s=s.normalize("NFD").replace(/़/g,"").replace(/।/g,"").replace(/ज्ञ/g,"ग्य");
 var c=Array.from(s),o="";
 for(var i=0;i<c.length;i++){var ch=c[i],n=c[i+1];
  if(CO[ch]){o+=CO[ch];
   if(MA[n]){o+=MA[n];i++}
   else if(n==="्"){i++}
   else if(n===undefined||!/[ऀ-ॿ]/.test(n)){}
   else o+="a"}
  else if(IV[ch])o+=IV[ch];
  else if(ch==="ं"||ch==="ँ")o+="n";
  else if(ch==="ः")o+="h";
  else o+=ch}
 return o.replace(/aa$/,"a");
}
function wav(f){
 var n=f.length,b=new ArrayBuffer(44+n*2),d=new DataView(b);
 function s(o,t){for(var i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");d.setUint32(4,36+n*2,true);s(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,"data");d.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var x=Math.max(-1,Math.min(1,f[i]));d.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([b],{type:"audio/wav"});
}
async function mix(){
 var N=Math.min(Math.ceil(total*16000),16000*600),out=new Float32Array(N);
 var ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000}),cache=new Map();
 for(var i=0;i<clips.length;i++){
  var c=clips[i];if(c.type!=="vid")continue;
  var pcm=cache.get(c.blob);
  if(pcm===undefined){
   try{
    var ab=await ctx.decodeAudioData(await c.blob.arrayBuffer());
    var d=ab.getChannelData(0);
    if(ab.numberOfChannels>1){var r=ab.getChannelData(1),m=new Float32Array(d.length);for(var k=0;k<d.length;k++)m[k]=(d[k]+r[k])/2;d=m}
    pcm=d;
   }catch(e){pcm=null}
   cache.set(c.blob,pcm);
  }
  if(!pcm)continue;
  var from=Math.floor(c.in*16000),to=Math.floor(c.out*16000),off=Math.floor(c.start*16000);
  for(var j=from;j<to&&j<pcm.length;j++){var o=off+(j-from);if(o>=N)break;out[o]=pcm[j]}
 }
 ctx.close();return out;
}
async function capRun(){
 var cs=q("cs"),say=function(t){if(cs)cs.textContent=t};
 if(!clips.some(function(c){return c.type==="vid"}))return say("Timeline mein koi video nahi hai (image mein awaaz nahi hoti).");
 var key=(q("gk")&&q("gk").value||"").trim();if(!key)return say("Groq API key daalo.");
 try{localStorage.setItem("ff_groq",key)}catch(e){}
 if(capBusy)return;capBusy=true;
 try{
  if(total>600)say("Sirf pehle 10 minute ke captions banenge...");
  else say("Timeline ki awaaz taiyaar ho rahi hai...");
  var pcm=await mix();
  var fd=new FormData();
  fd.append("file",wav(pcm),"audio.wav");
  fd.append("model","whisper-large-v3");
  fd.append("response_format","verbose_json");
  fd.append("timestamp_granularities[]","word");
  fd.append("temperature","0");
  fd.append("language",S.lang==="English"?"en":"hi");
  if(S.lang==="Hinglish")fd.append("prompt","Aaj ka din bahut accha hai yaar. Chalo party karte hain, tum kaise ho, main theek hoon.");
  say("Cloud AI captions bana raha hai...");
  var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:fd});
  if(!r.ok){var t=await r.text();throw new Error(r.status+" "+t.slice(0,200))}
  var j=await r.json(),ws=j.words||[];
  if(!ws.length)throw new Error("Koi shabd nahi mila. Bolne wala video try karo.");
  var L=[],cu=[],prev=null;
  ws.forEach(function(x){
   var t2=String(x.word||"").trim();
   if(S.lang==="Hinglish"&&/[ऀ-ॿ]/.test(t2))t2=tr(t2);
   var end=/[.,!?।]$/.test(t2);
   t2=t2.replace(/[.,!?।"]+$/,"").replace(/^["]+/,"");
   if(!t2)return;
   if(cu.length&&(cu.length>=3||(prev&&x.start-prev.end>0.6)||(prev&&prev.brk))){L.push(cu);cu=[]}
   var w=mk(t2);w.ts=x.start;w.te=x.end;
   cu.push(w);prev={end:x.end,brk:end};
  });
  if(cu.length)L.push(cu);
  if(S.style==="ios")L.forEach(function(ln,i){ln[ln.length-1].e=EMO[i%4]});
  S.lines=L;S.picked.clear();render();syncTa();
  q("gt").value=L.map(function(l){return l.map(function(w){return w.t}).join(" ")}).join(" ");
  say("Ho gaya! Captions timeline ke time par chalenge. Galti ho to Edit text se theek karo.");
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 capBusy=false;
}
var cb=q("cb");if(cb)cb.onclick=capRun;

/* ---------- baaki jod ---------- */
var oe=window.openEd;
window.openEd=function(m,sh){if(sh!==null&&sh!==undefined)clearAll();return oe(m,sh)};
var gh=window.goHome;
window.goHome=function(){pause();gh()};
window.FFTL={
 sel:function(){return byId(selC)},
 mode:function(){return lastMode},
 replaceImage:function(c,blob){
  var u=URL.createObjectURL(blob);c.blob=blob;c.src=u;c.el.src=u;
  var im=new Image();
  im.onload=function(){var cv=document.createElement("canvas"),h=60,w=Math.round(h*im.naturalWidth/im.naturalHeight)||60;cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0,w,h);c.thumb=cv.toDataURL("image/png");relayout();draw()};
  im.src=u;
 }
};
relayout();draw();setPlayIcon();
requestAnimationFrame(tick);
})();
