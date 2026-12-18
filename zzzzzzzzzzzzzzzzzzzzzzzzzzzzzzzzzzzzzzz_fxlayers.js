(function(){
var q=function(id){return document.getElementById(id)};
var mw=q("mw"),tli=q("tli"),tlc=q("tlc"),tlx=q("tlx"),ed=q("ed");
if(!mw||!tli||!tlc||!ed||!window.FFTL||!FFTL.clips)return;

var MP=["Zoom In","Zoom Out","Pan Left","Pan Right","Pan Up","Pan Down","Tilt","Pulse","Spin","Float","Drift","Flip Y","Flip X","Breathe","Slide Up","Slide Down","Skew"];
var TM=[["Slow","4s ease-in-out"],["Punch",".9s cubic-bezier(.3,1.6,.6,1)"]];
var OVN=["Clean","Vignette","Scanlines","Light Leak","Film Grain","Snow","Rain","Sparkle","Flash","Cinema Bars","Cyan Tint","Pink Tint","Bokeh","Dust","Fire Glow","VHS"];
var GR=["","saturate(1.6) contrast(1.1)","grayscale(1) contrast(1.2)","sepia(.8)","sepia(.3) saturate(1.5) hue-rotate(-10deg)","hue-rotate(160deg) saturate(1.2)","grayscale(1) contrast(1.5) brightness(.9)","contrast(.85) brightness(1.15) saturate(.7)","brightness(1.1) saturate(1.3)","contrast(1.3) saturate(1.5)","hue-rotate(40deg) saturate(1.4)","hue-rotate(-40deg) saturate(1.4)","hue-rotate(90deg)","hue-rotate(200deg) saturate(1.3)","invert(.9) hue-rotate(180deg)","sepia(.5) hue-rotate(300deg) saturate(2)","brightness(.8) contrast(1.4)","saturate(2.2)","contrast(1.6) grayscale(.6)","brightness(1.3) contrast(.9) saturate(1.1)"];
var NM=34;
function anim(m){return "mv"+(m%17)+" "+TM[Math.floor(m/17)][1]+" infinite alternate"}
function grade(o,m){return GR[(m*3+o*7)%GR.length]}
function fxName(e){var o=Math.floor(e/NM),m=e%NM;return OVN[o]+" · "+MP[m%17]+" "+TM[Math.floor(m/17)][0]}
function n2(x){return x.toFixed(2)}
var FB=[
["Vivid",function(s){return "saturate("+n2(1+.6*s)+") contrast("+n2(1+.1*s)+")"}],
["Mono",function(s){return "grayscale(1) contrast("+n2(1+.2*s)+") brightness("+n2(1+.05*s)+")"}],
["Sepia",function(s){return "sepia("+n2(Math.min(1,.2+.4*s))+") saturate("+n2(1+.2*s)+")"}],
["Warm",function(s){return "sepia("+n2(.2*s)+") saturate("+n2(1+.3*s)+") hue-rotate("+n2(-8*s)+"deg)"}],
["Cool",function(s){return "hue-rotate("+n2(150+20*s)+"deg) saturate("+n2(1+.2*s)+")"}],
["Noir",function(s){return "grayscale(1) contrast("+n2(1+.4*s)+") brightness("+n2(1-.1*s)+")"}],
["Fade",function(s){return "contrast("+n2(1-.12*s)+") brightness("+n2(1+.1*s)+") saturate("+n2(1-.2*s)+")"}],
["Dream",function(s){return "brightness("+n2(1+.06*s)+") saturate("+n2(1+.25*s)+") blur("+n2(.4*s)+"px)"}],
["Pop",function(s){return "contrast("+n2(1+.2*s)+") saturate("+n2(1+.5*s)+")"}],
["Sunset",function(s){return "sepia("+n2(.3*s)+") saturate("+n2(1+.4*s)+") hue-rotate("+n2(-15*s)+"deg)"}],
["Mint",function(s){return "hue-rotate("+n2(60*s)+"deg) saturate("+n2(1+.2*s)+")"}],
["Retro",function(s){return "sepia("+n2(.35*s)+") contrast("+n2(1+.1*s)+") hue-rotate("+n2(-10*s)+"deg)"}]
];
var SL=[["Light",.6],["Normal",1],["Strong",1.5]];
var FLT=[];FB.forEach(function(b){SL.forEach(function(s){FLT.push({n:b[0]+" "+s[0],css:b[1](s[1])})})});

var ov=mw.nextElementSibling;
if(!ov||!ov.classList.contains("fo")){ov=document.querySelector("#stage > .fo");if(!ov){ov=document.createElement("div");ov.className="fo";mw.insertAdjacentElement("afterend",ov)}}

var L2=[],sel=null,uid=0,used=false,chg=false,drag=null,lastK="",lastSig="";
function get(id){for(var i=0;i<L2.length;i++)if(L2[i].id===id)return L2[i];return null}
function nameOf(l){return l.k==="fx"?"Effect: "+fxName(l.i):"Filter: "+FLT[l.i].n}
function fitRow(l){
 var used={};
 L2.forEach(function(a){if(a!==l&&a.s<l.e&&l.s<a.e)used[a.row]=1});
 var r=Math.max(0,l.row);while(used[r])r++;
 l.row=r;
}
function addLayer(k,i){
 var t=curT(),s=t,e=Math.min(S.dur||1,t+3);
 if(e-s<.5){s=Math.max(0,(S.dur||1)-3);e=S.dur||1}
 var l={id:"X"+(++uid),k:k,i:i,s:s,e:e,row:0};
 fitRow(l);L2.push(l);sel=l.id;used=true;return l;
}
function removeL(l){L2=L2.filter(function(a){return a!==l});if(sel===l.id)sel=null}

/* ---------- lagana ---------- */
function applyNow(){
 if(!used)return;
 var t=curT(),act=L2.filter(function(l){return t>=l.s&&t<l.e}).sort(function(a,b){return a.row-b.row});
 var fx=null,fl=[];
 act.forEach(function(l){if(l.k==="fx"){if(!fx)fx=l}else fl.push(FLT[l.i].css)});
 var gr="",ak="none",oc="fo";
 if(fx){var o=Math.floor(fx.i/NM),m=fx.i%NM;ak=anim(m);gr=grade(o,m);oc="fo o"+o}
 var f=(fl.join(" ")+" "+gr).trim(),key=ak+"|"+f+"|"+oc;
 if(key===lastK)return;
 lastK=key;
 mw.style.animation=ak;mw.style.filter=f;ov.className=oc;
}
(function tick(){applyNow();requestAnimationFrame(tick)})();

/* ---------- timeline mein layers ---------- */
var st=document.createElement("style");
st.textContent="#tlw{height:190px!important}#tlfx{position:absolute}"
+".fxb{position:absolute;height:22px;border-radius:7px;font-size:10px;color:#fff;white-space:nowrap;overflow:hidden;padding:0 20px;line-height:20px;touch-action:none;border:2px solid transparent;box-sizing:border-box}"
+".fxb.on{border-color:#fff}.fxb .h{position:absolute;top:0;bottom:0;width:18px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}.fxb .h.l{left:0}.fxb .h.r{right:0}"
+".fxt{position:absolute;height:18px;border-radius:9px;font-size:9px;background:#14b8a6;color:#04201d;line-height:18px;padding:0 6px;white-space:nowrap;overflow:hidden;font-weight:700}"
+"#fxbar{position:absolute;left:12px;right:12px;bottom:calc(104px + env(safe-area-inset-bottom,0px));z-index:8;display:none;gap:8px;align-items:center;padding:8px 10px;border-radius:16px;background:#141722;border:1px solid rgba(255,255,255,.12);box-shadow:0 12px 30px rgba(0,0,0,.5);color:#fff}"
+"#fxbar span{flex:1;font-size:11px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fxbar button{padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font-size:12px;font-weight:700}";
document.head.appendChild(st);
var box=document.createElement("div");box.id="tlfx";tli.appendChild(box);
ed.insertAdjacentHTML("beforeend",'<div id="fxbar"><span id="fxn"></span><button type="button" data-a="chg">Change</button><button type="button" data-a="dup">Copy</button><button type="button" data-a="del">Delete</button><button type="button" data-a="x">✕</button></div>');

function geom(){
 var w=parseFloat(tlc.style.width)||0;
 return{w:w,pps:w/Math.max(.5,S.dur||1),left:parseFloat(tlc.style.left)||0,top:parseFloat(tlc.style.height)||0};
}
function trList(){
 var cs=FFTL.clips(),a=[];
 for(var i=0;i<cs.length-1;i++){if(cs[i].tr&&window.FFTR&&FFTR.TR[cs[i].tr.k])a.push({i:i,t:cs[i+1].start,d:cs[i].tr.d,n:FFTR.TR[cs[i].tr.k].n})}
 return a;
}
function rebuild(){
 var g=geom();
 box.style.left=g.left+"px";box.style.top=g.top+"px";box.style.width=g.w+"px";
 var rows=0;L2.forEach(function(l){rows=Math.max(rows,l.row+1)});
 var h="";
 L2.forEach(function(l){
  var on=sel===l.id;
  h+='<div class="fxb'+(on?" on":"")+'" data-id="'+l.id+'" style="left:'+(l.s*g.pps)+'px;top:'+(l.row*26+2)+'px;width:'+Math.max(16,(l.e-l.s)*g.pps)+'px;background:'+(l.k==="fx"?"linear-gradient(135deg,#f97316,#ec4899)":"linear-gradient(135deg,#8b5cf6,#06b6d4)")+'">'+(on?'<div class="h l" data-h="l">‹</div><div class="h r" data-h="r">›</div>':'')+nameOf(l)+'</div>';
 });
 var trs=trList(),ty=rows*26+4;
 trs.forEach(function(x){h+='<div class="fxt" data-ci="'+x.i+'" style="left:'+((x.t-x.d/2)*g.pps)+'px;top:'+ty+'px;width:'+Math.max(30,x.d*g.pps)+'px">'+x.n+'</div>'});
 box.innerHTML=h;
 var need=(L2.length||trs.length)?g.top+ty+(trs.length?24:4):g.top;
 if((parseFloat(tli.style.height)||0)<need)tli.style.height=need+"px";
 bar();
}
function sigNow(){
 var g=geom();
 return JSON.stringify(L2)+sel+"|"+g.w+"|"+g.left+"|"+g.top+"|"+(S.dur||0)+"|"+JSON.stringify(trList());
}
setInterval(function(){
 if(drag)return;
 var s=sigNow();
 if(s!==lastSig){lastSig=s;rebuild()}
 else{
  var g=geom(),need=g.top;
  if(L2.length)need=g.top+130;
  if(L2.length&&(parseFloat(tli.style.height)||0)<need)tli.style.height=need+"px";
 }
},250);

function bar(){
 var l=get(sel),b=q("fxbar");
 if(!l){b.style.display="none";return}
 b.style.display="flex";q("fxn").textContent=nameOf(l)+" · "+l.s.toFixed(1)+"s – "+l.e.toFixed(1)+"s";
}
q("fxbar").addEventListener("click",function(e){
 var a=e.target.dataset&&e.target.dataset.a;if(!a)return;
 var l=get(sel);if(!l)return;
 if(a==="x"){sel=null}
 else if(a==="del"){removeL(l);toast("Layer hata di")}
 else if(a==="dup"){
  var n={id:"X"+(++uid),k:l.k,i:l.i,s:l.s,e:l.e,row:l.row+1};fitRow(n);L2.push(n);sel=n.id;toast("Copy ban gayi");
 }
 else if(a==="chg"){chg=true;window.sheet(l.k==="fx"?"fx2":"flt");return}
 lastSig="";rebuild();
});

/* drag */
box.addEventListener("pointerdown",function(e){
 var b=e.target.closest&&e.target.closest(".fxb");if(!b)return;
 var l=get(b.dataset.id);if(!l)return;
 e.preventDefault();e.stopPropagation();
 var h=e.target.closest("[data-h]");
 var wasSel=sel===l.id;sel=l.id;
 drag={id:l.id,m:(h&&wasSel)?h.dataset.h:"m",x:e.clientX,y:e.clientY,s:l.s,e:l.e,row:l.row,pps:geom().pps||1,moved:false};
 try{box.setPointerCapture(e.pointerId)}catch(x){}
 if(!wasSel){lastSig="";rebuild()}
});
box.addEventListener("pointermove",function(e){
 if(!drag)return;
 var l=get(drag.id);if(!l)return;
 var dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=dx/drag.pps,tot=S.dur||1;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 if(drag.m==="m"){
  var d=drag.e-drag.s,s=Math.max(0,Math.min(tot-d,drag.s+dt));
  l.s=s;l.e=s+d;l.row=Math.max(0,Math.round(drag.row+dy/26));
 }else if(drag.m==="l"){l.s=Math.max(0,Math.min(drag.e-.3,drag.s+dt))}
 else{l.e=Math.max(drag.s+.3,Math.min(tot,drag.e+dt))}
 var el=box.querySelector('.fxb[data-id="'+l.id+'"]'),g=geom();
 if(el){el.style.left=(l.s*g.pps)+"px";el.style.width=Math.max(16,(l.e-l.s)*g.pps)+"px";el.style.top=(l.row*26+2)+"px"}
});
function endDrag(){
 if(!drag)return;
 var l=get(drag.id);
 if(l)fitRow(l);
 drag=null;lastSig="";rebuild();
}
box.addEventListener("pointerup",endDrag);
box.addEventListener("pointercancel",endDrag);
box.addEventListener("click",function(e){
 var t=e.target.closest&&e.target.closest(".fxt");if(!t)return;
 var c=FFTL.clips()[+t.dataset.ci];if(!c)return;
 var el=document.querySelector('#tlc [data-c="'+c.id+'"]');if(el)el.click();
 window.sheet("trn");
});

/* ---------- panel ke card ab layer banate hain ---------- */
function hook(id,sel2,kind){
 var el=q(id);if(!el)return;
 el.addEventListener("click",function(e){
  var c=e.target.closest(sel2);if(!c)return;
  e.stopPropagation();e.preventDefault();
  var idx=kind==="fx"?+c.dataset.e:+c.dataset.k,cur=get(sel);
  if(idx<0){
   if(chg&&cur&&cur.k===kind){removeL(cur);toast("Layer hata di")}
   chg=false;window.sheet();lastSig="";rebuild();return;
  }
  if(chg&&cur&&cur.k===kind){cur.i=idx;toast("Badal diya")}
  else{addLayer(kind,idx);toast("Layer jud gayi. Timeline mein neeche dekho")}
  chg=false;window.sheet();lastSig="";rebuild();
  if(tlx)setTimeout(function(){tlx.scrollTop=tlx.scrollHeight},120);
 },true);
}
hook("fbody",".fc","fx");
hook("fb",".card","flt");
var strip=q("tools2");
if(strip)strip.addEventListener("click",function(e){
 var b=e.target.closest(".t2");if(!b)return;
 var s=b.dataset.s||"";
 if(s==="fx2"||s==="flt"){chg=false;sel=null;lastSig="";rebuild()}
},true);
})();
