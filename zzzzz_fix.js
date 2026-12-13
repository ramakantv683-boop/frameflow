(function(){
var q=function(id){return document.getElementById(id)};
var v=q("vid");

var sv=window.setVid;
window.setVid=function(i){
 var f=i.files&&i.files[0];
 var r=sv(i);
 if(f){
  toast("Video taiyaar ho raha hai...");
  f.arrayBuffer().then(function(b){
   var u=URL.createObjectURL(new Blob([b],{type:f.type||"video/mp4"}));
   var t=v.currentTime||0,was=!v.paused;
   v.addEventListener("loadedmetadata",function(){
    try{v.currentTime=t}catch(e){}
    if(was){var p=v.play();if(p&&p.catch)p.catch(function(){})}
   },{once:true});
   v.src=u;
   toast("Video taiyaar. Ab ▶ dabao");
  }).catch(function(e){toast("Video padh nahi paya: "+(e&&e.message?e.message:e))});
 }
 return r;
};
var wt=0;
v.addEventListener("waiting",function(){if(Date.now()-wt>4000){wt=Date.now();toast("Video buffer ho raha hai...")}});

function showIdx(){
 var ws=[].concat.apply([],S.lines),a=S.act,t=curT();
 if(a<0||a>=ws.length)return S.play?-1:0;
 var w=ws[a];
 if(S.play&&w.ts!==undefined&&t>(w.te!==undefined?w.te:w.ts)+0.9)return -1;
 var n=0;
 for(var li=0;li<S.lines.length;li++){n+=S.lines[li].length;if(a<n)return li}
 return -1;
}
function upd(){
 var s=showIdx();
 var els=document.querySelectorAll("#caps .line");
 for(var i=0;i<els.length;i++){
  var d=(i===s)?"":"none";
  if(els[i].style.display!==d)els[i].style.display=d;
 }
 return s;
}
var m0=window.mark;
window.mark=function(){m0();upd()};

q(".ctl"===0?"":"play");
document.querySelector(".ctl").insertAdjacentHTML("afterend",'<div id="tl2" style="height:34px;margin:0 14px 6px;position:relative;background:#1a1c23;border-radius:8px;overflow:hidden"><div id="tlb"></div><div id="tlp" style="position:absolute;top:0;bottom:0;width:2px;background:#fff;left:0;z-index:2"></div></div>');
var lastSig="";
function build(){
 var sig=S.dur+"|"+JSON.stringify(S.lines.map(function(l){return l.length?[l[0].ts,l[l.length-1].te,l[0].t]:0}));
 if(sig===lastSig)return;
 lastSig=sig;
 var box=q("tlb");box.innerHTML="";
 S.lines.forEach(function(l,i){
  if(!l.length||l[0].ts===undefined)return;
  var s=l[0].ts,e=l[l.length-1].te||s+.5;
  var b=document.createElement("button");
  b.dataset.i=i;b.dataset.s=s;
  b.style.cssText="position:absolute;top:5px;bottom:5px;left:"+(s/S.dur*100)+"%;width:"+Math.max(1.2,(e-s)/S.dur*100)+"%;background:#ff4f81;border-radius:5px;overflow:hidden;font-size:9px;color:#fff;white-space:nowrap;padding:0 2px;opacity:.55";
  b.textContent=l.map(function(w){return w.t}).join(" ");
  box.appendChild(b);
 });
}
q("tl2").onclick=function(e){
 var b=e.target.closest("button");
 if(b){seekTo(+b.dataset.s/S.dur*1000);return}
 var r=q("tl2").getBoundingClientRect();
 seekTo(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*1000);
};
(function loop(){
 try{
  build();
  mark();
  var s=showIdx();
  q("tlp").style.left=Math.min(100,curT()/S.dur*100)+"%";
  var bs=q("tlb").children;
  for(var i=0;i<bs.length;i++){var on=(+bs[i].dataset.i===s);var o=on?"1":".55";if(bs[i].style.opacity!==o)bs[i].style.opacity=o}
 }catch(e){}
 requestAnimationFrame(loop);
})();
})();
