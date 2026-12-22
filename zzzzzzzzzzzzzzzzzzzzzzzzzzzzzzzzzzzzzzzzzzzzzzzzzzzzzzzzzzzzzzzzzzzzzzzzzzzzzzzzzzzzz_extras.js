(function(){
var $=function(i){return document.getElementById(i)};
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}

/* ========== 1. Home par API settings ========== */
var KEY="ff_groq";
function getK(){try{return localStorage.getItem(KEY)||""}catch(e){return ""}}
function setK(v){try{localStorage.setItem(KEY,v)}catch(e){}var k=$("ffk");if(k)k.value=v}
var st=document.createElement("style");
st.textContent="#ffgear{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:20px;z-index:60;display:none;align-items:center;justify-content:center}"+
"#ffapi{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:70;display:none;align-items:center;justify-content:center;padding:20px}"+
"#ffapi .cd{width:100%;max-width:420px;background:#1b1d25;border-radius:18px;padding:18px;color:#fff}"+
"#ffapi h3{font-size:16px;margin-bottom:4px}"+
"#ffapi .sm{font-size:11px;opacity:.65;margin:10px 0 5px}"+
"#ffapi input{width:100%;background:#2a2d38;border:0;border-radius:10px;color:#fff;padding:12px;font-size:14px}"+
"#ffapi .rw{display:flex;gap:8px;margin-top:12px}"+
"#ffapi .rw button{flex:1;padding:12px;border-radius:12px;background:#2f3340;color:#fff;font-weight:700;font-size:13px}"+
"#ffapi .rw button.pk{background:linear-gradient(135deg,#ff4f81,#c471ed)}"+
"#ffapi .ms{font-size:12px;margin-top:10px;min-height:16px}";
document.head.appendChild(st);

var g=E("button","","⚙️");g.id="ffgear";document.body.appendChild(g);
var m=E("div","");m.id="ffapi";
var cd=E("div","cd");m.appendChild(cd);
cd.appendChild(E("h3","","Settings · API"));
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
g.onclick=function(){inp.value=getK();inp.type="password";bs.textContent="👁 Dikhao";msg(getK()?"Key save hai.":"Abhi koi key nahi.");m.style.display="flex"};
bc.onclick=function(){m.style.display="none"};
m.addEventListener("click",function(e){if(e.target===m)m.style.display="none"});
bs.onclick=function(){var s=inp.type==="password";inp.type=s?"text":"password";bs.textContent=s?"🙈 Chhupao":"👁 Dikhao"};
bsave.onclick=function(){
 var v=inp.value.trim();setK(v);
 msg(v?"Save ho gaya ✅ (Text panel ke gulabi A mein ye key apne aap judi rahegi)":"Key hata di.");
};
bt.onclick=async function(){
 var k=inp.value.trim();if(!k)return msg("Pehle key likho.");
 msg("Check ho raha hai...");
 try{
  var r=await fetch("https://api.groq.com/openai/v1/models",{headers:{Authorization:"Bearer "+k}});
  msg(r.ok?"Key sahi hai ✅":(r.status===401?"Key galat hai ❌":"Groq ne error diya: "+r.status));
 }catch(e){msg("Internet ya connection check karo.")}
};
setInterval(function(){
 var h=$("home");
 g.style.display=(h&&h.classList.contains("on"))?"flex":"none";
},300);

/* ========== 2. Text panel mein Highlight / Lines tab ========== */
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
 ".lnr{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;background:#333;border:2px solid transparent;border-radius:12px;padding:11px 12px;color:#fff;font-size:13px}"+
 ".lnr.on{border-color:#ff4f81}.lnr small{opacity:.6;white-space:nowrap;font-size:10px}"+
 ".lnr i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;border:1px solid #fff5}";
 document.head.appendChild(c);
 var btn=E("button","tt","🖍️");btn.dataset.t="ln";btn.title="Lines";
 an.after(btn);
 function txt(l){return l.ws.map(function(w){return w.w}).join(" ")}
 function render(){
  var b=$("txb");b.innerHTML="";b.style.display="";
  sh.querySelectorAll(".tt[data-t]").forEach(function(x){x.classList.toggle("on",x===btn)});
  if(!FFC.L.length){b.appendChild(E("div","tl","Abhi koi caption nahi. Pehle gulabi A se AI Caption banao."));return}
  var top=E("div","tr");b.appendChild(top);
  var all=E("button","tc"+(FFC.all?" on":""),"Sabhi lines par lagao");
  all.onclick=function(){FFC.all=!FFC.all;all.classList.toggle("on",FFC.all)};
  top.appendChild(all);
  b.appendChild(E("div","tl","Line chuno, phir Colour / Font / Format / Animation tab se uski style badlo."));
  var ls=E("div","lnl");b.appendChild(ls);
  FFC.L.forEach(function(l,i){
   var r=E("button","lnr"+(i===FFC.sel?" on":""));
   var left=E("span","");
   var d=E("i","");d.style.background=l.col||"#fff";left.appendChild(d);
   left.appendChild(document.createTextNode(txt(l)+" "+(l.emo||"")));
   r.appendChild(left);
   r.appendChild(E("small","",l.s.toFixed(1)+"s · "+l.ws.length+" shabd"));
   r.onclick=function(){pick(i,ls)};
   ls.appendChild(r);
  });
 }
 function pick(i,ls){
  var l=FFC.L[i];if(!l)return;
  FFC.sel=i;
  try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo((l.s+.05)/S.dur*1000)}catch(e){}
  try{if(window.FFTL&&FFTL.setT)FFTL.setT(l.s+.05)}catch(e){}
  var t=$("txin");if(t&&document.activeElement!==t)t.value=txt(l);
  var n=$("txcn");if(n)n.textContent="Line "+(i+1)+" / "+FFC.L.length;
  Array.prototype.forEach.call(ls.children,function(x,k){x.classList.toggle("on",k===i)});
 }
 btn.onclick=render;
}
})();
