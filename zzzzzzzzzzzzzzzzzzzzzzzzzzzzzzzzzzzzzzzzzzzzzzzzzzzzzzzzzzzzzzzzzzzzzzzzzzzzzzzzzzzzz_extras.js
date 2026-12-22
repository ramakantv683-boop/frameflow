(function(){
var $=function(i){return document.getElementById(i)};
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}

/* ========== 1. Home par teen-line icon + Settings ========== */
var KEY="ff_groq";
function getK(){try{return localStorage.getItem(KEY)||""}catch(e){return ""}}
function setK(v){try{localStorage.setItem(KEY,v)}catch(e){}var k=$("ffk");if(k)k.value=v}
var st=document.createElement("style");
st.textContent="#ffmenu{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;width:44px;height:44px;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:none}"+
"#ffmenu i{display:block;width:22px;height:2.5px;border-radius:2px;background:#fff}"+
"#ffapi{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:70;display:none;align-items:center;justify-content:center;padding:20px}"+
"#ffapi .cd{width:100%;max-width:420px;background:#1b1d25;border-radius:18px;padding:18px;color:#fff}"+
"#ffapi h3{font-size:18px;margin-bottom:2px}"+
"#ffapi .sm{font-size:11px;opacity:.65;margin:14px 0 5px}"+
"#ffapi input{width:100%;background:#2a2d38;border:0;border-radius:10px;color:#fff;padding:12px;font-size:14px}"+
"#ffapi .rw{display:flex;gap:8px;margin-top:12px}"+
"#ffapi .rw button{flex:1;padding:12px;border-radius:12px;background:#2f3340;color:#fff;font-weight:700;font-size:13px}"+
"#ffapi .rw button.pk{background:linear-gradient(135deg,#ff4f81,#c471ed)}"+
"#ffapi .ms{font-size:12px;margin-top:10px;min-height:16px}";
document.head.appendChild(st);

var mb=E("button","");mb.id="ffmenu";
mb.appendChild(E("i",""));mb.appendChild(E("i",""));mb.appendChild(E("i",""));
document.body.appendChild(mb);
var m=E("div","");m.id="ffapi";
var cd=E("div","cd");m.appendChild(cd);
cd.appendChild(E("h3","","Settings"));
cd.appendChild(E("div","sm","Groq API key (Auto Captions ke liye)"));
var inp=E("input","");inp.type="password";inp.placeholder="gsk_...";inp.autocomplete="off";cd.appendChild(inp);
var r1=E("div","rw");
var bs=E("button","","👁 Dikhao"),bt=E("button","","Check karo");
r1.appendChild(bs);r1.appendChild(bt);cd.appendChild(r1);
var ms=E("div","ms","");cd.appendChild(ms);
var r2=E("div","rw");
var bsave=E("button","pk","Save"),bc=E("button","","Band karo");
r2.appendChild(bsave);r2.appendChild(bc);cd.appendChild(r2);
document.body.appendChild(m);
function msg(t){ms.textContent=t}
mb.onclick=function(){inp.value=getK();inp.type="password";bs.textContent="👁 Dikhao";msg(getK()?"Key save hai.":"Abhi koi key nahi.");m.style.display="flex"};
bc.onclick=function(){m.style.display="none"};
m.addEventListener("click",function(e){if(e.target===m)m.style.display="none"});
bs.onclick=function(){var s=inp.type==="password";inp.type=s?"text":"password";bs.textContent=s?"🙈 Chhupao":"👁 Dikhao"};
bsave.onclick=function(){
 var v=inp.value.trim();setK(v);
 msg(v?"Save ho gaya ✅":"Key hata di.");
};
bt.onclick=async function(){
 var k=inp.value.trim();if(!k)return msg("Pehle key likho.");
 msg("Check ho raha hai...");
 try{
  var r=await fetch("https://api.groq.com/openai/v1/models",{headers:{Authorization:"Bearer "+k}});
  msg(r.ok?"Key sahi hai ✅":(r.status===401?"Key galat hai ❌":"Groq ne error diya: "+r.status));
 }catch(e){msg("Internet ya connection check karo.")}
};
/* PRO ke theek bagal mein rakhna (PRO ke upar nahi) */
var pro=null;
function findPro(){
 var all=document.querySelectorAll("#home *");
 for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length===0&&/^\s*pro\s*$/i.test(e.textContent||""))return e}
 return null;
}
function place(){
 var h=$("home");
 if(!(h&&h.classList.contains("on"))){mb.style.display="none";return}
 mb.style.display="flex";
 if(!pro||!pro.isConnected)pro=findPro();
 mb.style.right="12px";mb.style.left="auto";mb.style.top="";
 if(!pro)return;
 var r=pro.getBoundingClientRect(),p=pro,pr=r;
 for(var k=0;k<3&&p.parentElement&&p.parentElement!==h;k++){
  p=p.parentElement;var q=p.getBoundingClientRect();
  if(q.width>=r.width+24&&q.height<=90){pr=q;break}
 }
 if(pr.width>0&&pr.left>56){
  mb.style.left=(pr.left-50)+"px";mb.style.right="auto";
  mb.style.top=(pr.top+(pr.height-44)/2)+"px";
 }
}
setInterval(place,400);

/* ========== 2. Text panel: Lines + manual text + patti ========== */
var wn=0;
(function wait(){
 if(window.FFC&&window.FFTX&&$("sh-fftx")&&$("txb")){try{lines()}catch(e){}return}
 if(++wn<200)setTimeout(wait,100);
})();
function lines(){
 var sh=$("sh-fftx"),an=sh.querySelector('.tt[data-t="an"]');
 if(!an)return;
 var c=document.createElement("style");
 c.textContent="#sh-fftx .txtabs .tt{width:auto;flex:1;min-width:0;padding:0}#sh-fftx .txtabs .tdv{flex:none}"+
 ".lnl{display:flex;flex-direction:column;gap:6px}"+
 ".lnr{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;background:#333;border:2px solid transparent;border-radius:12px;padding:10px 12px;color:#fff;font-size:13px}"+
 ".lnr.on{border-color:#ff4f81}.lnr small{opacity:.6;white-space:nowrap;font-size:10px}"+
 ".lnr i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;border:1px solid #fff5}"+
 ".tmw{overflow-x:auto;background:#1c1c20;border-radius:10px;margin:8px 0;-webkit-overflow-scrolling:touch}"+
 ".tmi{position:relative}"+
 ".tmt{position:absolute;top:2px;font-size:9px;opacity:.55;color:#fff;padding-left:2px;border-left:1px solid #fff3;height:12px;line-height:12px}"+
 ".tmb{position:absolute;height:28px;border-radius:8px;background:linear-gradient(135deg,#ff4f81,#c471ed);color:#fff;font-size:10px;line-height:28px;touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:border-box}"+
 ".tmb.mn{background:linear-gradient(135deg,#00b3b3,#4cc9f0)}"+
 ".tmb.on{outline:2px solid #fff}"+
 ".tmx{display:block;padding:0 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none}"+
 ".tmh{position:absolute;top:-2px;bottom:-2px;width:20px;display:flex;align-items:center;justify-content:center;touch-action:none}"+
 ".tmh.l{left:-11px}.tmh.r{right:-11px}"+
 ".tmh::after{content:'';width:5px;height:20px;border-radius:3px;background:#fff;box-shadow:0 0 0 1px #0007}"+
 ".tmp{position:absolute;top:0;bottom:0;width:2px;background:#ff3b30;pointer-events:none}";
 document.head.appendChild(c);

 var btn=E("button","tt","🖍️");btn.dataset.t="ln";btn.title="Lines";
 an.after(btn);
 var pps=36,drag=null,ph=null,tmEl=null,keepScroll=0;

 function T(){try{return typeof curT==="function"?curT():0}catch(e){return 0}}
 function DUR(){var d=(typeof S!=="undefined"&&S.dur)||0;FFC.L.forEach(function(l){if(l.e>d)d=l.e});return Math.max(d,5)}
 function txt(l){return l.ws.map(function(w){return w.w}).join(" ")}
 function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
 function seekT(t){
  try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo(t/S.dur*1000)}catch(e){}
  try{if(window.FFTL&&FFTL.setT)FFTL.setT(t)}catch(e){}
 }
 function syncInput(){
  var l=FFC.L[FFC.sel],t=$("txin");
  if(t&&l&&document.activeElement!==t)t.value=txt(l);
  var n=$("txcn");if(n)n.textContent=l?("Line "+(FFC.sel+1)+" / "+FFC.L.length):"Abhi koi caption nahi.";
 }
 function resort(l){FFC.L.sort(function(a,b){return a.s-b.s});FFC.sel=Math.max(0,FFC.L.indexOf(l))}
 function applyTime(l,ns,ne){
  var os=l.s,oe=l.e,k=(ne-ns)/Math.max(.01,oe-os);
  l.ws.forEach(function(w){w.s=ns+(w.s-os)*k;w.e=ns+(w.e-os)*k});
  l.s=ns;l.e=ne;
 }
 function addLine(text,t0,len){
  var D=DUR();
  t0=clamp(t0,0,Math.max(0,D-.5));
  var e=Math.min(D,t0+(len||2));if(e-t0<.5)e=t0+.5;
  var ws=text.trim().split(/\s+/).filter(Boolean);if(!ws.length)ws=["Text"];
  var d=(e-t0)/ws.length,b=FFC.L[FFC.sel]||{};
  var l={ws:ws.map(function(w,k){return{w:w,s:t0+d*k,e:t0+d*(k+1)}}),s:t0,e:e,emo:"",
   pos:b.pos!==undefined?b.pos:1,col:b.col||"#ffffff",font:b.font||0,bold:b.bold!==undefined?b.bold:1,
   hl:b.hl!==undefined?b.hl:"#ffd60a",an:"none",ai:b.ai!==undefined?b.ai:"in:pop:n",ao:b.ao||"",al:b.al||"",asp:b.asp||0,man:true};
  FFC.L.push(l);resort(l);
  return l;
 }
 FFTX.addManual=function(text){
  addLine(text,T(),2);
  FFTX.redraw();
  if(FFTX.sync)FFTX.sync();
  if(btn.classList.contains("on"))render();
 };

 function barEl(l,i,lane){
  var d=E("div","tmb"+(i===FFC.sel?" on":"")+(l.man?" mn":""));
  d.style.left=(l.s*pps)+"px";d.style.width=Math.max(8,(l.e-l.s)*pps)+"px";d.style.top=(16+lane*34)+"px";
  d.appendChild(E("span","tmx",txt(l)));
  d._i=i;
  d.addEventListener("pointerdown",function(e){start(e,d,"move")});
  d.addEventListener("pointermove",mv);
  d.addEventListener("pointerup",up);
  d.addEventListener("pointercancel",up);
  if(i===FFC.sel){
   ["l","r"].forEach(function(m){
    var h=E("div","tmh "+m);
    h.addEventListener("pointerdown",function(e){start(e,d,m)});
    d.appendChild(h);
   });
  }
  return d;
 }
 function start(e,d,mode){
  e.preventDefault();e.stopPropagation();
  var i=d._i,l=FFC.L[i];if(!l)return;
  drag={d:d,i:i,l:l,mode:mode,x0:e.clientX,s0:l.s,e0:l.e,ns:l.s,ne:l.e,moved:false,wasSel:i===FFC.sel};
  try{d.setPointerCapture(e.pointerId)}catch(x){}
 }
 function mv(e){
  if(!drag)return;
  if(Math.abs(e.clientX-drag.x0)>4)drag.moved=true;
  if(!drag.wasSel||!drag.moved)return;
  var dx=(e.clientX-drag.x0)/pps,D=DUR(),len=drag.e0-drag.s0,ns=drag.s0,ne=drag.e0;
  if(drag.mode==="move"){ns=clamp(drag.s0+dx,0,Math.max(0,D-len));ne=ns+len}
  else if(drag.mode==="l"){ns=clamp(drag.s0+dx,0,drag.e0-.3)}
  else{ne=clamp(drag.e0+dx,drag.s0+.3,D)}
  drag.ns=ns;drag.ne=ne;
  drag.d.style.left=(ns*pps)+"px";drag.d.style.width=Math.max(8,(ne-ns)*pps)+"px";
 }
 function up(){
  if(!drag)return;
  var g=drag;drag=null;
  if(!g.wasSel||!g.moved){
   FFC.sel=g.i;seekT(g.l.s+.05);syncInput();render();return;
  }
  applyTime(g.l,g.ns,g.ne);
  resort(g.l);
  FFTX.redraw();
  seekT(g.ns+.05);syncInput();render();
 }

 function render(){
  var b=$("txb"),sc=b.scrollTop;
  if(tmEl&&tmEl.isConnected)keepScroll=tmEl.scrollLeft;
  b.innerHTML="";b.style.display="";
  sh.querySelectorAll(".tt[data-t]").forEach(function(x){x.classList.toggle("on",x===btn)});

  var r1=E("div","tr");b.appendChild(r1);
  var add=E("button","tc","＋ Naya text");
  add.onclick=function(){
   addLine("Text",T(),2);FFTX.redraw();syncInput();render();
   var t=$("txin");if(t){t.value="Text";t.focus();t.select()}
  };
  var del=E("button","tc","🗑 Line hatao");
  del.onclick=function(){
   if(!FFC.L.length)return;
   FFC.L.splice(FFC.sel,1);FFC.sel=Math.max(0,Math.min(FFC.sel,FFC.L.length-1));
   if(FFC.L.length)FFTX.redraw();
   syncInput();render();
  };
  r1.appendChild(add);r1.appendChild(del);
  if(!FFC.L.length){b.appendChild(E("div","tl","Abhi koi caption nahi. ＋ Naya text dabao, ya gulabi A se AI Caption banao."));return}

  var r2=E("div","tr");r2.style.marginTop="7px";b.appendChild(r2);
  var zo=E("button","tc","Zoom −"),zi=E("button","tc","Zoom ＋");
  zo.onclick=function(){pps=clamp(pps/1.4,10,200);render()};
  zi.onclick=function(){pps=clamp(pps*1.4,10,200);render()};
  var all=E("button","tc"+(FFC.all?" on":""),"Sabhi lines par lagao");
  all.onclick=function(){FFC.all=!FFC.all;all.classList.toggle("on",FFC.all)};
  r2.appendChild(zo);r2.appendChild(zi);r2.appendChild(all);

  var D=DUR(),tm=E("div","tmw"),inn=E("div","tmi");
  inn.style.width=(Math.ceil(D*pps)+60)+"px";
  var step=pps>=80?1:pps>=40?2:pps>=20?5:10;
  for(var s=0;s<=D;s+=step){var tk=E("div","tmt",s+"s");tk.style.left=(s*pps)+"px";inn.appendChild(tk)}
  var laneEnd=[],lane=[];
  FFC.L.forEach(function(l,i){var k=0;while(laneEnd[k]!==undefined&&laneEnd[k]>l.s+.01)k++;laneEnd[k]=l.e;lane[i]=k});
  inn.style.height=(18+Math.max(1,laneEnd.length)*34)+"px";
  FFC.L.forEach(function(l,i){inn.appendChild(barEl(l,i,lane[i]))});
  ph=E("div","tmp");inn.appendChild(ph);
  inn.addEventListener("click",function(e){
   if(e.target!==inn&&!e.target.classList.contains("tmt"))return;
   seekT(clamp((e.clientX-inn.getBoundingClientRect().left)/pps,0,D));
  });
  tm.appendChild(inn);b.appendChild(tm);tmEl=tm;
  tm.scrollLeft=keepScroll||Math.max(0,T()*pps-80);
  b.appendChild(E("div","tl","Bar dabao = line chuno. Chuni hui bar ko khinch kar aage-peeche karo. Safed handle khinch kar chhota-bada karo. Sky-blue bar = apna likha text."));

  var ls=E("div","lnl");b.appendChild(ls);
  FFC.L.forEach(function(l,i){
   var r=E("button","lnr"+(i===FFC.sel?" on":""));
   var left=E("span","");
   var d=E("i","");d.style.background=l.col||"#fff";left.appendChild(d);
   left.appendChild(document.createTextNode(txt(l)+" "+(l.emo||"")));
   r.appendChild(left);
   r.appendChild(E("small","",l.s.toFixed(1)+"s · "+l.ws.length+" shabd"));
   r.onclick=function(){FFC.sel=i;seekT(l.s+.05);syncInput();render()};
   ls.appendChild(r);
  });
  b.scrollTop=sc;
 }
 btn.onclick=render;
 setInterval(function(){
  if(ph&&ph.isConnected&&btn.classList.contains("on"))ph.style.left=(T()*pps)+"px";
 },150);
}
})();
