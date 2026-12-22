(function(){
var $=function(i){return document.getElementById(i)};
var wn=0;
(function wait(){
 if(window.FFC&&window.FFTX&&window.FFTX.h&&$("ffcb")){try{init()}catch(e){}return}
 if(++wn<200)setTimeout(wait,100);
})();

function init(){
var PI=Math.PI;
function clamp01(x){return Math.max(0,Math.min(1,x))}
function easeOut(p){var q=1-p;return 1-q*q*q}
function easeBack(p){var c1=1.70158,c3=c1+1,q=p-1;return 1+c3*q*q*q+c1*q*q}
function easeBounce(p){var n1=7.5625,d1=2.75,q;if(p<1/d1)return n1*p*p;if(p<2/d1){q=p-1.5/d1;return n1*q*q+.75}if(p<2.5/d1){q=p-2.25/d1;return n1*q*q+.9375}q=p-2.625/d1;return n1*q*q+.984375}
function easeElastic(p){if(p<=0)return 0;if(p>=1)return 1;var c4=2*PI/3;return Math.pow(2,-10*p)*Math.sin((p*10-.75)*c4)+1}
function hx(s){s=s.replace("#","");return[parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16)]}
function rgb(c){return"rgb("+c[0]+","+c[1]+","+c[2]+")"}
function lerpC(a,b,t){t=clamp01(t);return[Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]}
function palAt(c,pos){var n=c.length;if(n===1)return c[0];var p=pos-Math.floor(pos),seg=p*n,i=Math.floor(seg)%n,f=seg-Math.floor(seg);return lerpC(c[i],c[(i+1)%n],f)}
function X(a,sx,sy,dx,dy,rot,c){return{a:a===undefined?1:a,sx:sx===undefined?1:sx,sy:sy===undefined?1:sy,dx:dx||0,dy:dy||0,rot:rot||0,c:c||null}}

/* ---------- palettes ---------- */
var PALR=[
["Grading","Teal Orange","00B3B3 FF8C42"],["Grading","Golden Hour","FFD36E FF8A3D D94F30"],["Grading","Noir Blue","1E3A5F 5B9BD5 B8D8F0"],["Grading","Vintage Film","D9B77E 9C6B3E 5E3B26"],["Grading","Moody Green","1F4D3A 4F9D69 C4E3B5"],
["Neon","Neon Pink","FF2E93 FF77D4"],["Neon","Neon Blue","00E5FF 2979FF"],["Neon","Neon Lime","B6FF00 00FF9C"],["Neon","Neon Purple","B400FF 6A00FF FF00E5"],["Neon","Neon Sunset","FF2E63 FFB400 FF6A00"],
["Pastel","Pastel Candy","FFC1E3 C1E1FF FFF3B0"],["Pastel","Pastel Sky","B5DEFF E0F2FF"],["Pastel","Pastel Mint","B8F2D8 E3FFF1"],["Pastel","Pastel Peach","FFD1B3 FFE9DA"],["Pastel","Pastel Lilac","D9C2FF F1E8FF"],
["Nature","Forest","2D6A4F 95D5B2"],["Nature","Ocean","0077B6 00B4D8 90E0EF"],["Nature","Aurora","00FFA3 7B2FFF 00C2FF"],["Nature","Desert","E9C46A F4A261 E76F51"],["Nature","Meadow","8AC926 FFCA3A"],
["Fire & Ice","Fire","FFD60A FF7A00 D00000"],["Fire & Ice","Ice","E0FBFC 98C1D9 3D5A80"],["Fire & Ice","Lava","FF4800 9D0208"],["Fire & Ice","Frost","FFFFFF 8ECAE6"],["Fire & Ice","Ember","FFB703 FB5607"],
["Luxe","Gold","FFD700 B8860B"],["Luxe","Silver","F5F5F5 9E9E9E"],["Luxe","Rose Gold","F7CAC9 B76E79"],["Luxe","Royal","4A00E0 FFD700"],["Luxe","Midnight","0B1D51 7C83FD"]];
var PAL=PALR.map(function(p){return{col:p[0],name:p[1],c:p[2].split(" ").map(hx)}});

/* ---------- animation maths (Kotlin se port) ---------- */
function basicIn(kind,p0,fade){
 var p=clamp01(p0),e=easeOut(p),a=(kind==="fade"||fade)?p:Math.min(1,p*5),s;
 switch(kind){
 case"fade":return X(p);
 case"zoomIn":s=.2+.8*e;return X(a,s,s);
 case"zoomOut":s=2.6-1.6*e;return X(a,s,s);
 case"stretchX":return X(a,.1+.9*e);
 case"stretchY":return X(a,1,.1+.9*e);
 case"slideL":return X(a,1,1,-.4*(1-e),0);
 case"slideR":return X(a,1,1,.4*(1-e),0);
 case"slideU":return X(a,1,1,0,-.4*(1-e));
 case"slideD":return X(a,1,1,0,.4*(1-e));
 case"slideUL":return X(a,1,1,-.3*(1-e),-.3*(1-e));
 case"slideUR":return X(a,1,1,.3*(1-e),-.3*(1-e));
 case"slideDL":return X(a,1,1,-.3*(1-e),.3*(1-e));
 case"slideDR":return X(a,1,1,.3*(1-e),.3*(1-e));
 case"drop":return X(a,1,1,0,-.5*(1-p)*(1-p));
 case"rise":return X(a,1,1,0,.5*(1-p)*(1-p));
 case"rotCW":return X(a,1,1,0,0,-90*(1-e));
 case"rotCCW":return X(a,1,1,0,0,90*(1-e));
 case"spin":return X(a,e,e,0,0,360*(1-e));
 case"flipX":return X(a,Math.max(.02,e));
 case"flipY":return X(a,1,Math.max(.02,e));
 case"swing":return X(a,1,1,0,0,40*(1-p)*Math.sin(p*9.4248));
 case"pop":s=Math.max(0,easeBack(p));return X(a,s,s);
 case"bounce":return X(a,1,1,0,-.35*(1-easeBounce(p)));
 case"elastic":s=Math.max(0,easeElastic(p));return X(a,s,s);
 default:return X(p);
 }
}
function lkState(kind,p0){
 var p=clamp01(p0),e=easeOut(p),s;
 switch(kind){
 case"fade":return X(p);
 case"rise":return X(p,1,1,0,.12*(1-e));
 case"drop":return X(p,1,1,0,-.12*(1-e));
 case"zoom":return X(p,e,e);
 case"spin":return X(p,e,e,0,0,270*(1-e));
 case"slideL":return X(p,1,1,-.15*(1-e),0);
 case"slideR":return X(p,1,1,.15*(1-e),0);
 case"pop":s=Math.max(0,easeBack(p));return X(Math.min(1,p*4),s,s);
 case"bounce":return X(Math.min(1,p*4),1,1,0,-.15*(1-easeBounce(p)));
 case"rotate":return X(p,1,1,0,0,90*(1-e));
 case"flipY":return X(p,1,Math.max(.02,e));
 case"stretch":return X(p,.1+.9*e);
 case"type":return X(p>0?1:0);
 default:return X(p);
 }
}
function orderValue(o,i,n){
 if(n<=1)return 0;
 var f=i/(n-1);
 switch(o){
 case"rtl":return 1-f;
 case"center":return Math.abs(f-.5)*2;
 case"edges":return 1-Math.abs(f-.5)*2;
 case"random":return clamp01(((i*7919+13)%n)/(n-1));
 default:return f;
 }
}
function letterState(p,prog,i,n,base){
 var idx=i<0?0:i,cnt=i<0?1:n,o=orderValue(p.order,idx,cnt),spread=p.kind==="type"?.95:.6;
 var pi=clamp01((prog-o*spread)/(1-spread)),st=lkState(p.kind,pi);
 if(p.pal&&pi<1)st.c=lerpC(palAt(p.pal,o),base,pi);
 return st;
}
function pS(p,prog,i,n,base){return p.letter?letterState(p,prog,i,n,base):basicIn(p.kind,prog,p.fade)}
function lS(p,cycles,i,n,base){
 var st=p.st,tw=2*PI*cycles,ph=cycles-Math.floor(cycles),idx=i<0?0:i,cnt=i<0?1:n,li=idx/Math.max(1,cnt),pal=p.pal,sn=Math.sin;
 if(pal){
  switch(p.mode){
  case"cycle":return X(1,1,1,0,0,0,palAt(pal,cycles*.5));
  case"wave":return X(1,1,1,0,0,0,palAt(pal,cycles*.5-li));
  case"flash":return X(1,1,1,0,0,0,ph<.5?base:palAt(pal,cycles*.5));
  case"shimmer":{var d=Math.abs(ph*1.4-.2-li),bump=Math.max(0,1-d*4),s=1+.1*bump;return X(1,s,s,0,0,0,lerpC(base,palAt(pal,li),bump))}
  default:return X();
  }
 }
 switch(p.kind){
 case"pulse":{var s1=1+.08*st*sn(tw);return X(1,s1,s1)}
 case"float":return X(1,1,1,0,.02*st*sn(tw));
 case"sway":return X(1,1,1,.02*st*sn(tw),0);
 case"shake":return X(1,1,1,.012*st*sn(tw*8),0);
 case"wobble":return X(1,1,1,0,0,6*st*sn(tw));
 case"swingL":return X(1,1,1,0,0,15*st*sn(tw));
 case"spin":return X(1,1,1,0,0,360*ph);
 case"bounceL":return X(1,1,1,0,-.04*st*Math.abs(sn(tw/2)));
 case"blink":return X(ph<.5?1:1-.75*Math.min(1,st));
 case"heartbeat":{var k=Math.exp(-60*(ph-.1)*(ph-.1))+Math.exp(-60*(ph-.3)*(ph-.3)),s2=1+.15*st*k;return X(1,s2,s2)}
 case"jelly":return X(1,1+.1*st*sn(tw),1-.1*st*sn(tw));
 case"breathe":return X(1-.4*Math.min(1,st)*(.5+.5*sn(tw)));
 case"wave":return X(1,1,1,0,.03*st*sn(tw-li*6.2832));
 case"hop":return X(1,1,1,0,-.03*st*Math.abs(sn(tw/2-li*3.1416)));
 case"wobbleL":return X(1,1,1,0,0,10*st*sn(tw+li*6.2832));
 case"pulseL":{var s3=1+.2*st*sn(tw-li*6.2832);return X(1,s3,s3)}
 case"fadeWave":return X(.4+.6*(.5+.5*sn(tw-li*6.2832)));
 default:return X();
 }
}
function eff(p,sp){return Math.max(150,p.ms/(1+sp*.25))}
function ev(l,tMs,life,i,n,base){
 var sp=l.asp||0,a=1,sx=1,sy=1,dx=0,dy=0,rot=0,c=null,p,s;
 function acc(){a*=s.a;sx*=s.sx;sy*=s.sy;dx+=s.dx;dy+=s.dy;rot+=s.rot;if(s.c)c=s.c}
 p=REG[l.ai];if(p){s=pS(p,clamp01(tMs/eff(p,sp)),i,n,base);acc()}
 p=REG[l.ao];if(p){s=pS(p,clamp01((life-tMs)/eff(p,sp)),i,n,base);acc()}
 p=REG[l.al];if(p){s=lS(p,tMs/eff(p,sp),i,n,base);acc()}
 return{a:a,sx:sx,sy:sy,dx:dx,dy:dy,rot:rot,c:c};
}
function cardXf(p,tab,clock,i,n){
 var cyc=p.ms+900,t=clock%cyc,w=[255,255,255];
 if(tab==="in")return pS(p,clamp01(t/p.ms),i,n,w);
 if(tab==="out")return pS(p,1-clamp01((t-600)/p.ms),i,n,w);
 return lS(p,(clock%(p.ms*10))/p.ms,i,n,w);
}
function spdWord(v){return v<=0?"Normal":v<5?"Quicker":v===5?"Medium":v<10?"Fast":"Fastest"}

/* ---------- preset lists ---------- */
var BK=[["fade","Fade","Fade & Zoom"],["zoomIn","Zoom In","Fade & Zoom"],["zoomOut","Zoom Out","Fade & Zoom"],["stretchX","Stretch Wide","Fade & Zoom"],["stretchY","Stretch Tall","Fade & Zoom"],
["slideL","Slide from Left","Slide"],["slideR","Slide from Right","Slide"],["slideU","Slide from Top","Slide"],["slideD","Slide from Bottom","Slide"],["slideUL","Slide from Top-Left","Slide"],["slideUR","Slide from Top-Right","Slide"],["slideDL","Slide from Bottom-Left","Slide"],["slideDR","Slide from Bottom-Right","Slide"],["drop","Drop","Slide"],["rise","Rise","Slide"],
["rotCW","Rotate Right","Rotate & Flip"],["rotCCW","Rotate Left","Rotate & Flip"],["spin","Spin","Rotate & Flip"],["flipX","Flip Horizontal","Rotate & Flip"],["flipY","Flip Vertical","Rotate & Flip"],["swing","Swing","Rotate & Flip"],
["pop","Pop","Bounce & Pop"],["bounce","Bounce","Bounce & Pop"],["elastic","Elastic","Bounce & Pop"]];
var LK=[["fade","Fade"],["rise","Rise"],["drop","Drop"],["zoom","Zoom"],["spin","Spin"],["slideL","Slide Left"],["slideR","Slide Right"],["pop","Pop"],["bounce","Bounce"],["rotate","Rotate"],["flipY","Flip"],["stretch","Stretch"]];
var RK=[["fade","Fade"],["rise","Rise"],["zoom","Zoom"],["pop","Pop"],["drop","Drop"],["spin","Spin"]];
var OR=[["ltr","Left to Right"],["rtl","Right to Left"],["center","Centre Out"],["edges","Edges In"],["random","Random"]];
function P(id,name,kind,cat,letter,order,ms,fade,st,pal,mode){return{id:id,name:name,kind:kind,cat:cat,letter:letter,order:order,ms:ms,fade:fade,st:st,pal:pal||null,mode:mode||"",q:(name+" "+cat).toLowerCase()}}
function build(px){
 var L=[];
 BK.forEach(function(k){[false,true].forEach(function(fd){
  if(k[0]==="fade"&&fd)return;
  L.push(P(px+":"+k[0]+":"+(fd?"f":"n"),k[1]+(fd?" + Fade":""),k[0],k[2],false,"",1000,fd,1));
 })});
 LK.forEach(function(k){OR.forEach(function(o){
  L.push(P(px+":L:"+k[0]+":"+o[0],"Letters "+k[1]+" · "+o[1],k[0],"Single Letter",true,o[0],1200,true,1));
 })});
 [["ltr","Left to Right"],["rtl","Right to Left"]].forEach(function(o){
  L.push(P(px+":T:"+o[0],"Typewriter · "+o[1],"type","Typewriter",true,o[0],1500,true,1));
 });
 for(var pi=0;pi<15;pi++){var pal=PAL[pi];RK.forEach(function(k){OR.forEach(function(o){
  L.push(P(px+":C:"+pal.name+":"+k[0]+":"+o[0],k[1]+" · "+o[1]+" · "+pal.name,k[0],pal.col+" · "+pal.name,true,o[0],1400,true,1,pal.c));
 })})}
 return L;
}
function buildLoops(){
 var L=[];
 var K=[["pulse","Pulse",0],["float","Float",0],["sway","Sway",0],["shake","Shake",0],["wobble","Wobble",0],["swingL","Swing",0],["spin","Spin Around",0],["bounceL","Bounce",0],["blink","Blink",0],["heartbeat","Heartbeat",0],["jelly","Jelly",0],["breathe","Breathe",0],["wave","Letters Wave",1],["hop","Letters Hop",1],["wobbleL","Letters Wobble",1],["pulseL","Letters Pulse",1],["fadeWave","Letters Fade Wave",1]];
 K.forEach(function(k){[["Soft",.6],["Strong",1.2]].forEach(function(s){
  L.push(P("loop:"+k[0]+":"+s[0],k[1]+" · "+s[0],k[0],k[2]?"Letters":"Whole Text",!!k[2],"ltr",k[2]?1800:1500,true,s[1]));
 })});
 var M=[["cycle","Cycle",3000],["wave","Wave",2600],["flash","Flash",1200],["shimmer","Shimmer",2200]];
 ["Grading","Neon","Pastel","Nature","Fire & Ice","Luxe"].forEach(function(cl){
  PAL.filter(function(p){return p.col===cl}).forEach(function(pal){M.forEach(function(m){
   var lt=m[0]==="wave"||m[0]==="shimmer";
   L.push(P("loop:C:"+pal.name+":"+m[0],pal.name+" · "+m[1],m[0],"Colour Loop · "+cl,lt,"ltr",m[2],true,1,pal.c,m[0]));
  })});
 });
 return L;
}
var IN=build("in"),OUT=build("out"),LP=buildLoops(),REG={};
IN.concat(OUT,LP).forEach(function(p){REG[p.id]=p});
var ALLN=IN.length+OUT.length+LP.length;

/* ---------- preview engine (video ke asli time se) ---------- */
function T(){try{return typeof curT==="function"?curT():0}catch(e){return 0}}
function lineIdx(){var t=T();for(var i=0;i<FFC.L.length;i++){var l=FFC.L[i];if(t>=l.s&&t<l.e)return i}return -1}
var st=null,pv={on:false};
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.classList&&n.classList.contains("ffg"))begin(n)})})}).observe($("ffcb"),{childList:true});
function begin(n){
 var li=lineIdx();if(li<0)li=FFC.sel;
 var l=FFC.L[li];if(!l){st=null;return}
 n.style.animation="none";
 var fft=n.querySelector(".fft");
 var letter=[REG[l.ai],REG[l.ao],REG[l.al]].some(function(p){return p&&p.letter});
 st={n:n,l:l,fft:fft,letter:letter,lets:[],N:1,key:"",fp:0,base:hx(/^#[0-9a-f]{6}$/i.test(l.col||"")?l.col:"#ffffff")};
 if(letter&&fft){
  var idx=0;
  Array.prototype.forEach.call(fft.children,function(w){
   var tx=w.textContent;w.textContent="";
   Array.from(tx).forEach(function(ch){
    var e=document.createElement("i");e.textContent=ch;
    e.style.cssText="display:inline-block;font-style:normal;white-space:pre";
    w.appendChild(e);st.lets.push({el:e,i:idx++});
   });
   idx++;
  });
  st.N=Math.max(1,idx-1);
 }
}
function ap(el,xf,uw,uh){
 el.style.transform="translate("+(xf.dx*uw)+"px,"+(xf.dy*uh)+"px) rotate("+xf.rot+"deg) scale("+xf.sx+","+xf.sy+")";
 el.style.opacity=clamp01(xf.a);
}
function frame(){
 requestAnimationFrame(frame);
 var s=st;if(!s)return;
 if(!s.n.isConnected){st=null;return}
 var l=s.l,now=performance.now(),tMs,life=Math.max(300,(l.e-l.s)*1000);
 if(pv.on){if(now>pv.end){pv.on=false;s.key=""}else{tMs=(now-pv.start)%pv.life;life=pv.life}}
 if(tMs===undefined)tMs=(T()-l.s)*1000;
 var key=Math.round(tMs)+"|"+life+"|"+(l.asp||0)+"|"+l.ai+"|"+l.ao+"|"+l.al;
 if(key===s.key)return;s.key=key;
 if(!s.fp)s.fp=parseFloat(getComputedStyle(s.fft||s.n).fontSize)||16;
 var uw=s.fp*5.2,uh=s.fp*2.6,i,xf;
 if(s.letter){
  for(i=0;i<s.lets.length;i++){
   xf=ev(l,tMs,life,s.lets[i].i,s.N,s.base);ap(s.lets[i].el,xf,uw,uh);
   s.lets[i].el.style.color=xf.c?rgb(xf.c):"";
  }
 }else{
  xf=ev(l,tMs,life,-1,1,s.base);ap(s.n,xf,uw,uh);
  if(s.fft)s.fft.style.color=xf.c?rgb(xf.c):(l.col||"");
 }
}
requestAnimationFrame(frame);
function startPv(){
 var l=FFTX.cur();if(!l)return;
 if(typeof S!=="undefined"&&S.play===false){
  var a=REG[l.ai],o=REG[l.ao],sp=l.asp||0;
  var life=Math.max(2000,(a?eff(a,sp):0)+(o?eff(o,sp):0)+700);
  pv={on:true,start:performance.now(),life:life,end:performance.now()+life*2};
 }
}

/* naye captions par default: In = Pop (pehle jaisa) */
var lastL=null;
setInterval(function(){
 if(FFC.L!==lastL){
  lastL=FFC.L;
  FFC.L.forEach(function(l){
   if(l.ai===undefined&&l.ao===undefined&&l.al===undefined)l.ai="in:pop:n";
   l.an="none";
  });
 }
},300);

/* ---------- panel ---------- */
var cs=document.createElement("style");
cs.textContent=".anh{display:block;width:100%;text-align:left;background:none;color:#fff;padding:10px 2px 6px;font-weight:800;font-size:13px;letter-spacing:.5px;text-transform:uppercase}"+
".ang{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}"+
".anb{background:#17171c;border:2px solid transparent;border-radius:12px;padding:0 0 6px;display:flex;flex-direction:column;align-items:center;color:#fff;overflow:hidden}"+
".anb.on{border-color:#ff4f81}"+
".anp{height:52px;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:20px;font-weight:900;color:#fff;font-family:'Poppins',system-ui,sans-serif}"+
".ann{font-size:9px;text-align:center;line-height:1.25;opacity:.92;padding:0 4px;min-height:34px}";
document.head.appendChild(cs);

var qs="",ptab="in",openC={in:"Fade & Zoom",out:"Fade & Zoom",loop:"Whole Text"},tm=null,io=null,vis=[],raf=0;
var FIELD={in:"ai",out:"ao",loop:"al"},SPD=[0,3,5,8,10];
function upd(x,now){
 var p=x._p,els=x._els,k,xf;
 for(k=0;k<els.length;k++){
  xf=cardXf(p,x._tab,now,p.letter?k:-1,p.letter?els.length:1);
  ap(els[k],xf,104,52);
  els[k].style.color=xf.c?rgb(xf.c):"";
 }
}
function cl(){
 raf=0;
 vis=vis.filter(function(x){return x.isConnected});
 if(!vis.length)return;
 var now=performance.now();
 vis.forEach(function(x){upd(x,now)});
 raf=requestAnimationFrame(cl);
}
function animTab(b,l){
 var H=FFTX.h,F=FIELD[ptab],LST=ptab==="in"?IN:ptab==="out"?OUT:LP;
 b.style.maxHeight="48vh";
 vis=[];if(io){try{io.disconnect()}catch(e){}}io=null;
 if(window.IntersectionObserver){
  io=new IntersectionObserver(function(es){
   es.forEach(function(e){
    var x=e.target,k=vis.indexOf(x);
    if(e.isIntersecting){if(k<0)vis.push(x)}else if(k>=0)vis.splice(k,1);
   });
   if(vis.length&&!raf)raf=requestAnimationFrame(cl);
  },{root:b,rootMargin:"60px"});
 }
 var cur=H("div","tl","");b.appendChild(cur);
 var tr=FFTX.row(b);
 [["in","In"],["out","Out"],["loop","Loop"]].forEach(function(t){FFTX.chip(tr,t[1],ptab===t[0],function(){ptab=t[0];FFTX.body()})});
 FFTX.lab(b,"Speed: "+spdWord(l.asp||0));
 var sr=FFTX.row(b);
 SPD.forEach(function(v){FFTX.chip(sr,spdWord(v),(l.asp||0)===v,function(){setSpd(v)})});
 var top=H("div","tr");top.style.marginTop="8px";
 var inp=H("input","tk");inp.type="text";inp.placeholder="Search: wave, neon, letters...";inp.value=qs;inp.style.flex="1";inp.style.minWidth="0";
 var pb=H("button","tc","▶ Line dekho");
 top.appendChild(inp);top.appendChild(pb);b.appendChild(top);
 var nb=H("button","tc"+(!l[F]?" on":""),"None (no animation)");
 nb.style.margin="8px 0 2px";nb.style.padding="12px 18px";b.appendChild(nb);
 var cap=H("div","tl","");b.appendChild(cap);
 var box=H("div");b.appendChild(box);

 function curTxt(){
  var x=FFTX.cur(),a=x&&REG[x[F]];
  cur.textContent="Selected: "+(a?a.name:"None")+"   ("+ALLN+" animations in total)";
 }
 function card(p){
  var x=H("button","anb"+(l[F]===p.id?" on":""));x.dataset.id=p.id;
  var bx=H("div","anp"),els=[];
  if(p.letter){"Abc".split("").forEach(function(ch){var e=H("i","",ch);e.style.cssText="display:inline-block;font-style:normal";bx.appendChild(e);els.push(e)})}
  else{var e=H("i","","Abc");e.style.cssText="display:inline-block;font-style:normal";bx.appendChild(e);els.push(e)}
  x.appendChild(bx);x.appendChild(H("div","ann",p.name));
  x._p=p;x._els=els;x._tab=ptab;
  x.onclick=function(){setP(p.id)};
  if(io)io.observe(x);
  return x;
 }
 function list(arr){
  var g=H("div","ang");box.appendChild(g);
  var c=0,more=null;
  function next(){
   var e=Math.min(arr.length,c+60);
   for(;c<e;c++)g.appendChild(card(arr[c]));
   if(more)more.style.display=c<arr.length?"":"none";
  }
  if(arr.length>60){more=H("button","tc","Aur dikhao ("+arr.length+")");more.style.marginBottom="10px";more.onclick=next;box.appendChild(more)}
  next();
 }
 function draw(){
  box.innerHTML="";vis=[];
  var q=qs.trim().toLowerCase();
  if(q){
   var tk=q.split(/\s+/);
   var res=LST.filter(function(p){for(var i=0;i<tk.length;i++){if(p.q.indexOf(tk[i])<0)return false}return true});
   cap.textContent=res.length+" mile";
   if(res.length)list(res);
  }else{
   cap.textContent="Heading dabao ya search karo";
   var cats=[],map={};
   LST.forEach(function(p){if(!map[p.cat]){map[p.cat]={name:p.cat,list:[]};cats.push(map[p.cat])}map[p.cat].list.push(p)});
   cats.forEach(function(c){
    var hd=H("button","anh",(openC[ptab]===c.name?"▾ ":"▸ ")+c.name+" ("+c.list.length+")");
    hd.onclick=function(){openC[ptab]=openC[ptab]===c.name?null:c.name;draw()};
    box.appendChild(hd);
    if(openC[ptab]===c.name)list(c.list);
   });
  }
  curTxt();
 }
 function setP(id){
  var L=FFC.all?FFC.L:[FFTX.cur()];
  L.forEach(function(x){if(x)x[F]=id});
  startPv();FFTX.redraw();
  l=FFTX.cur()||l;
  b.querySelectorAll(".anb").forEach(function(x){x.classList.toggle("on",x.dataset.id===id)});
  nb.classList.toggle("on",!id);
  curTxt();
 }
 function setSpd(v){
  var L=FFC.all?FFC.L:[FFTX.cur()];
  L.forEach(function(x){if(x)x.asp=v});
  startPv();FFTX.redraw();FFTX.body();
 }
 nb.onclick=function(){setP("")};
 pb.onclick=function(){
  var c=FFTX.cur();if(!c)return;
  var t0=Math.max(0,c.s-.3);
  try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo(t0/S.dur*1000)}catch(e){}
  try{if(window.FFTL&&FFTL.setT)FFTL.setT(t0)}catch(e){}
  try{if(typeof S!=="undefined"&&!S.play&&typeof togglePlay==="function")togglePlay()}catch(e){}
 };
 inp.oninput=function(){qs=this.value;clearTimeout(tm);tm=setTimeout(draw,150)};
 draw();
}
FFTX.animTab=animTab;
}
})();
