(function(){
var $=function(i){return document.getElementById(i)};
var ed=$("ed");if(!ed)return;
var wn=0;
(function wait(){
 if(window.FFC&&$("ffem")&&$("ffte")&&$("ffg")){try{init()}catch(e){}return}
 if(++wn<150)setTimeout(wait,100);
})();

function init(){
var tab="k",lastL=null;
var COLS=["#ffffff","#ffd60a","#ff4d6d","#4cc9f0","#7cff6b","#c77dff","#ff8a00","#00e5a8","#ff2bd6","#ffe9a8","#9aa0ff","#000000"];
var FN=[["Poppins","'Poppins',system-ui,sans-serif"],["Impact","'Anton',Impact,sans-serif"],["Baloo","'Baloo 2','Poppins',sans-serif"],["Script","'Pacifico',cursive"],["Serif","Georgia,serif"]];
var PN=["Upar","Beech","Niche"];
var ANS=[["Koi nahi","none"],["Pop","pop"],["Slide","slide"],["Bounce","bounce"],["Fade","fade"],["Zoom","zoom"]];

var st=document.createElement("style");
st.textContent="#ffab{display:none!important}"+
"#sh-fftx{height:auto!important;max-height:64%;background:#262626;z-index:35;border-radius:16px 16px 0 0}"+
".txt{display:flex;gap:8px;align-items:center;padding:12px 12px 4px}"+
".txi{flex:1;position:relative}"+
".txi input{width:100%;background:#333;border:0;border-radius:10px;color:#fff;padding:13px 44px 13px 14px;font-size:17px;font-weight:700;outline:0}"+
".txx{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;background:#9a9a9f;color:#222;font-size:14px;font-weight:800}"+
".txn{width:38px;height:44px;background:#333;border-radius:10px;font-size:20px;color:#fff}"+
".txc{padding:2px 16px 4px;font-size:11px;opacity:.6}"+
"#txb{padding:6px 14px 8px;overflow-y:auto;max-height:210px;min-height:96px}"+
".txtabs{display:flex;align-items:center;justify-content:space-between;padding:6px 6px calc(env(safe-area-inset-bottom,0px) + 10px)}"+
".tt{width:46px;height:48px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;background:none}"+
".tt.on{background:#363636}"+
".tt.ai{font-size:28px;font-weight:900}"+
".tt.ai b{background:linear-gradient(135deg,#ff4f81,#c471ed);-webkit-background-clip:text;background-clip:text;color:transparent}"+
".tt.wh span{display:block;width:30px;height:30px;border-radius:50%;background:conic-gradient(#f33,#fb0,#7f3,#0cf,#63f,#f3c,#f33)}"+
".tdv{width:1px;height:26px;background:#555}"+
".tl{font-size:11px;opacity:.65;margin:8px 0 5px;color:#fff}"+
".tr{display:flex;flex-wrap:wrap;gap:7px}"+
".tc{background:#363636;border-radius:16px;padding:8px 13px;font-size:13px;color:#fff}"+
".tc.on{background:#ff4f81}"+
".ts{width:32px;height:32px;border-radius:50%;border:2px solid #fff4;padding:0}"+
".ts.on{border-color:#fff;box-shadow:0 0 0 2px #ff4f81}"+
".ts.off{background:repeating-linear-gradient(45deg,#333 0 4px,#555 4px 6px)}"+
".tg{width:100%;margin:12px 0 4px;padding:13px;border-radius:14px;color:#fff;font-weight:800;font-size:14px;background:linear-gradient(135deg,#ff4f81,#c471ed)}";
document.head.appendChild(st);

var sh=document.createElement("div");sh.className="sheet";sh.id="sh-fftx";
sh.innerHTML='<div class="txt"><button class="txn" id="txp">‹</button><div class="txi"><input id="txin" type="text" placeholder="Caption text"><button class="txx" id="txcl">✕</button></div><button class="txn" id="txnx">›</button></div>'+
'<div class="txc" id="txcn"></div><div id="txb"></div>'+
'<div class="txtabs"><button class="tt" id="txX" style="font-size:26px">✕</button>'+
'<button class="tt" data-t="k">⌨️</button>'+
'<button class="tt ai" data-t="ai"><b>A</b></button><div class="tdv"></div>'+
'<button class="tt wh" data-t="col"><span></span></button>'+
'<button class="tt" data-t="font" style="font-weight:800">Aa</button>'+
'<button class="tt" data-t="fmt">☰</button>'+
'<button class="tt" data-t="an">✨</button>'+
'<button class="tt" id="txV" style="font-size:26px">✓</button></div>';
ed.appendChild(sh);

function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function lab(p,t){p.appendChild(h("div","tl",t))}
function row(p){var r=h("div","tr");p.appendChild(r);return r}
function chip(p,t,on,fn,font){var b=h("button","tc"+(on?" on":""),t);if(font)b.style.fontFamily=font;b.onclick=fn;p.appendChild(b);return b}
function swatch(p,c,on,fn){var b=h("button","ts"+(on?" on":""));if(c)b.style.background=c;else b.classList.add("off");b.onclick=fn;p.appendChild(b)}
function T(){try{return typeof curT==="function"?curT():0}catch(e){return 0}}
function curL(){return FFC.L[FFC.sel]}
function lineAt(t){for(var i=0;i<FFC.L.length;i++){var l=FFC.L[i];if(t>=l.s&&t<l.e)return i}return -1}
function redraw(){var e=$("ffem"),l=curL();if(l){e.value=l.emo||"";e.oninput()}}
function ap(f){var L=FFC.all?FFC.L:[curL()];L.forEach(function(l){if(l)f(l)});redraw();body()}
function hideKB(){var i=$("txin");if(i&&document.activeElement===i)i.blur()}
function sync(){
 var l=curL(),i=$("txin");
 if(document.activeElement!==i)i.value=l?l.ws.map(function(w){return w.w}).join(" "):"";
 $("txcn").textContent=l?("Line "+(FFC.sel+1)+" / "+FFC.L.length):"Abhi koi caption nahi. AI Caption se banao ya yahan text likho.";
}
function go(d){
 var i=FFC.sel+d,l=FFC.L[i];if(!l)return;
 FFC.sel=i;
 try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo((l.s+.05)/S.dur*1000)}catch(e){}
 try{if(window.FFTL&&FFTL.setT)FFTL.setT(l.s+.05)}catch(e){}
 sync();body();
}
function allbar(b){var r=row(b);chip(r,"Sabhi lines par lagao",FFC.all,function(){FFC.all=!FFC.all;body()})}

function body(){
 var b=$("txb");b.innerHTML="";
 document.querySelectorAll("#sh-fftx .tt[data-t]").forEach(function(x){x.classList.toggle("on",x.dataset.t===tab)});
 if(tab==="k"){b.style.display="none";return}
 hideKB();
 b.style.display="";
 var l=curL();
 if(tab==="ai"){
  lab(b,"Language");var r=row(b);
  ["Hindi","English","Hinglish"].forEach(function(x){chip(r,x,FFC.lang===x,function(){FFC.lang=x;body()})});
  var g=h("button","tg","AI Caption banao");
  var s=h("div","tl",$("ffs").textContent);s.id="txs";
  g.onclick=function(){
   var k="";try{k=localStorage.getItem("ff_groq")||""}catch(e){}
   if(!k){var s0=$("txs");if(s0)s0.textContent="Pehle Home ke ≡ Settings mein Groq key daalo.";return}
   $("ffk").value=k;$("ffg").click();
  };
  b.appendChild(g);b.appendChild(s);
  return;
 }
 if(!l){b.appendChild(h("div","tl","Pehle gulabi A se AI Caption banao, ya 🖍️ tab mein ＋ Naya text dabao."));return}
 allbar(b);
 if(tab==="col"){
  lab(b,"Text colour");var r1=row(b);
  COLS.forEach(function(c){swatch(r1,c,l.col===c,function(){ap(function(x){x.col=c})})});
  lab(b,"Highlight (jo shabd bol raha hai)");var r2=row(b);
  swatch(r2,null,!l.hl,function(){ap(function(x){x.hl=null})});
  COLS.slice(1,11).forEach(function(c){swatch(r2,c,l.hl===c,function(){ap(function(x){x.hl=c})})});
 }else if(tab==="font"){
  lab(b,"Font");var r3=row(b);
  FN.forEach(function(f,i){chip(r3,f[0],l.font===i,function(){ap(function(x){x.font=i})},f[1])});
 }else if(tab==="fmt"){
  lab(b,"Jagah");var r4=row(b);
  PN.forEach(function(p,i){chip(r4,p,l.pos===i,function(){ap(function(x){x.pos=i})})});
  lab(b,"Bold");var r5=row(b);
  chip(r5,"Bold",l.bold===1,function(){ap(function(x){x.bold=1})});
  chip(r5,"Patla",l.bold!==1,function(){ap(function(x){x.bold=0})});
  lab(b,"Emoji (text ke neeche)");var r6=row(b);
  chip(r6,FFC.emo?"Emoji ON":"Emoji OFF",!!FFC.emo,function(){FFC.emo=FFC.emo?0:1;redraw();body()});
  b.appendChild(h("div","tl","Font size sabhi lines mein ek jaisa rehta hai (rule)."));
 }else if(tab==="an"){
  if(window.FFTX&&FFTX.animTab){FFTX.animTab(b,l)}
  else{
   lab(b,"Animation");var r7=row(b);
   ANS.forEach(function(a){chip(r7,a[0],l.an===a[1],function(){ap(function(x){x.an=a[1]})})});
  }
 }
}
function openP(){
 var i=lineAt(T());if(i>=0)FFC.sel=i;
 if(FFC.sel>=FFC.L.length)FFC.sel=0;
 try{if(typeof sheet==="function")sheet("fftx")}catch(e){}
 sh.classList.add("on");
 var o=$("sh-ffc");if(o)o.classList.remove("on");
 if(tab!=="k")hideKB();
 sync();body();
}
function closeP(){hideKB();try{if(typeof sheet==="function")sheet()}catch(e){}sh.classList.remove("on")}
window.FFTX={ap:ap,cur:curL,redraw:redraw,body:body,sync:sync,h:h,chip:chip,lab:lab,row:row,swatch:swatch,open:openP,close:closeP};

$("txX").onclick=closeP;$("txV").onclick=closeP;
$("txp").onclick=function(){go(-1)};$("txnx").onclick=function(){go(1)};
$("txcl").onclick=function(){var i=$("txin");i.value="";if(tab==="k")i.focus()};
$("txin").onfocus=function(){if(tab!=="k"){tab="k";body()}};
$("txin").oninput=function(){
 var v=this.value;if(!v.trim())return;
 if(!FFC.L.length&&window.FFTX&&FFTX.addManual){FFTX.addManual(v.trim());return}
 var t=$("ffte");t.value=v;t.oninput();
};
$("txin").onblur=function(){sync()};
sh.querySelectorAll(".tt[data-t]").forEach(function(x){
 x.onclick=function(){tab=x.dataset.t;body();if(tab==="k")$("txin").focus();else hideKB()};
});

document.addEventListener("click",function(e){
 var tg=e.target;if(!tg||!tg.closest)return;
 if(tg.closest("#ffcb")){
  if(!FFC.L.length)return;
  e.stopImmediatePropagation();e.preventDefault();openP();return;
 }
 var s=tg.closest("#tools2");
 if(s){
  var it=tg;
  while(it.parentElement&&it.parentElement!==s&&it.parentElement.children.length<3)it=it.parentElement;
  var lb=(it.textContent||"").replace(/[^A-Za-z ]/g,"").replace(/\s+/g," ").trim().toLowerCase();
  if(lb==="text"){e.stopImmediatePropagation();e.preventDefault();openP()}
 }
},true);

setInterval(function(){
 var s=$("txs");if(s)s.textContent=$("ffs").textContent;
 if(FFC.L!==lastL){lastL=FFC.L;FFC.sel=0;sync();if(sh.classList.contains("on"))body()}
},400);
sync();body();
}
})();
