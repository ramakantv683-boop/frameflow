(function(){
var $=function(i){return document.getElementById(i)};
var ed=$("ed");if(!ed)return;

var css=document.createElement("style");
css.textContent=[
"html,body,#ed{background:#1f1f1f!important}",
/* upar ki bar */
"#ed>.top{background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding:8px 14px!important;order:0}",
"#ed>.top button{background:none!important;box-shadow:none!important;border:0!important}",
"#ed>.top button:first-child{width:auto!important;height:auto!important;min-width:0!important;font-size:26px!important;padding:4px 8px!important}",
"#ed>.top .exp{color:#fff!important;font-weight:800!important;font-size:17px!important;padding:8px 6px!important;border-radius:0!important}",
"#ed>.top span{background:none!important;border:0!important;font-size:11px!important;opacity:.5}",
/* bada preview */
"#sw{order:1;flex:1 1 auto!important;min-height:0;background:none!important}",
"#stage{max-height:none!important}",
/* undo / play / redo wali row */
"#ed>.ctl{order:2;position:relative;display:flex!important;align-items:center;justify-content:center;height:54px;padding:0 14px!important;background:none!important;flex:none}",
"#ed>.ctl #seek,#ed>.ctl #tm{display:none!important}",
"#ed>.ctl #play{width:50px!important;height:50px!important;background:none!important;color:#fff!important;font-size:28px!important;box-shadow:none!important;border:0!important;margin:0 auto}",
"#ed>.ctl #und,#ed>.ctl #red{position:absolute!important;top:50%;transform:translateY(-50%);background:none!important;border:0!important;box-shadow:none!important;color:#fff!important;font-size:24px!important;width:44px!important;height:44px!important}",
"#ed>.ctl #und{left:10px}#ed>.ctl #red{left:58px}",
/* tools upar, timeline neeche */
"#tools2{order:3}",
"#tlw{order:4;height:112px!important;background:#1f1f1f!important}",
"#fftimes{order:5;position:relative;height:24px;flex:none;display:flex;justify-content:center;align-items:center;font-size:12px;font-weight:700;color:#fff}",
"#fftimes i{position:absolute;right:16px;font-style:normal;opacity:.65;font-weight:600}",
"#tlbar{order:6;display:none!important;background:#1f1f1f!important}#tlbar.ffshow{display:flex!important}",
"#tlt{order:7}",
"#ffplus{position:absolute;left:10px;bottom:12px;width:48px;height:48px;border-radius:12px;background:#ff3b5c;color:#fff;font-size:30px;font-weight:300;z-index:8;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px #0008}",
"#ffzoom{position:absolute;right:8px;top:6px;z-index:8;display:flex;gap:6px}",
"#ffzoom button{width:28px;height:28px;border-radius:8px;background:#0008;color:#fff;font-size:15px}",
/* text panel: input, phir tab row, phir options */
"#sh-fftx .txt{order:1}#sh-fftx .txc{order:2}#sh-fftx .txtabs{order:3}#sh-fftx #txb{order:4}",
/* text panel khula ho to baaki sab chhupao, preview bada */
"#ed.fftxt>.top,#ed.fftxt>.ctl,#ed.fftxt #tools2,#ed.fftxt #tlw,#ed.fftxt #fftimes,#ed.fftxt #tlbar,#ed.fftxt #tlt{display:none!important}",
/* caption par safed box + lal ✕ */
"#ffsel{position:absolute;border:1.5px solid #fff;z-index:9;pointer-events:none;display:none}",
"#ffselx{position:absolute;left:-15px;top:-15px;width:30px;height:30px;border-radius:50%;background:#e53935;color:#fff;font-size:15px;font-weight:800;pointer-events:auto;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px #0008}"
].join("");
document.head.appendChild(css);

/* ---------- bada preview: jagah ke hisaab se size ---------- */
function fit(){
 var sw=$("sw"),s=$("stage");if(!sw||!s)return;
 var ar=getComputedStyle(s).aspectRatio,m=/([\d.]+)\s*\/\s*([\d.]+)/.exec(ar||"");
 if(!m)return;
 var r=m[1]/m[2],cs=getComputedStyle(sw);
 var W=sw.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-12;
 var H=sw.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 if(W<=0||H<=0)return;
 var h=Math.floor(Math.min(H,W/r));
 if(s.style.height!==h+"px")s.style.setProperty("height",h+"px","important");
}
if(window.ResizeObserver&&$("sw"))new ResizeObserver(fit).observe($("sw"));
if($("stage"))new MutationObserver(fit).observe($("stage"),{attributes:true,attributeFilter:["style"]});
window.addEventListener("resize",fit);
fit();

/* ---------- text panel khule to preview uske upar rahe ---------- */
function adjust(on){
 var sw=$("sw"),sh=$("sh-fftx");if(!sw)return;
 var pad=0;
 if(on&&sh){
  var sr=sh.getBoundingClientRect(),wr=sw.getBoundingClientRect();
  pad=Math.max(0,Math.round(wr.bottom-sr.top))+4;
 }
 var v=pad?(pad+6)+"px":"";
 if(sw.style.paddingBottom!==v)sw.style.paddingBottom=v;
}

/* ---------- timeline ke neeche time ---------- */
var tt=document.createElement("div");tt.id="fftimes";
var t1=document.createElement("span"),t2=document.createElement("i");
tt.appendChild(t1);tt.appendChild(t2);
function f(t){t=Math.max(0,t||0);return Math.floor(t/60)+":"+("0"+Math.floor(t%60)).slice(-2)+"."+Math.floor((t*10)%10)}
function times(){
 var c=(typeof curT==="function")?curT():0,d=(typeof S!=="undefined"&&S.dur)||0;
 var a=f(c),b=f(d);
 if(t1.textContent!==a)t1.textContent=a;
 if(t2.textContent!==b)t2.textContent=b;
}

/* ---------- + button, zoom, tlbar sirf chunne par ---------- */
var done=0;
function setup(){
 var tlw=$("tlw"),tlc=$("tlc"),tb=$("tlbar");
 if(!tlw||!tlc||!tb)return false;
 if(!$("ffplus")){
  var p=document.createElement("button");p.id="ffplus";p.textContent="+";
  p.onclick=function(){if(typeof sheet==="function")sheet("media")};
  tlw.appendChild(p);
  var z=document.createElement("div");z.id="ffzoom";
  [["＋","zi"],["－","zo"]].forEach(function(x){
   var b=document.createElement("button");b.textContent=x[0];
   b.onclick=function(){var t=document.querySelector('#tlbar [data-a="'+x[1]+'"]');if(t)t.click()};
   z.appendChild(b);
  });
  tlw.appendChild(z);
  tlw.after(tt);
  new MutationObserver(function(){tb.classList.toggle("ffshow",!!tlc.querySelector(".on"))}).observe(tlc,{childList:true});
 }
 var t2b=$("tools2");
 if(t2b&&t2b.nextElementSibling!==tlw&&t2b.parentElement===tlw.parentElement)tlw.parentElement.insertBefore(t2b,tlw);
 var ctl=document.querySelector("#ed>.ctl");
 if(ctl)["und","red"].forEach(function(id){var e=$(id);if(e&&e.parentElement!==ctl)ctl.appendChild(e)});
 return true;
}
var tries=0,ti=setInterval(function(){setup();if(++tries>40)clearInterval(ti)},300);

/* ---------- caption par box + ✕ ---------- */
var sel=document.createElement("div");sel.id="ffsel";
var x=document.createElement("button");x.id="ffselx";x.textContent="✕";sel.appendChild(x);
if($("stage"))$("stage").appendChild(sel);
x.onclick=function(e){
 e.stopPropagation();
 if(!window.FFC||!FFC.L.length)return;
 FFC.L.splice(FFC.sel,1);
 FFC.sel=Math.max(0,Math.min(FFC.sel,FFC.L.length-1));
 if(FFC.L.length&&window.FFTX&&FFTX.redraw)FFTX.redraw();
 if(window.FFTX){if(FFTX.sync)FFTX.sync();if(FFTX.body)FFTX.body()}
 sel.style.display="none";
};
function selbox(){
 var g=$("ffcb"),gg=g&&g.querySelector(".ffg"),stg=$("stage");
 if(!gg||!stg||g.style.display==="none"){sel.style.display="none";return}
 var a=gg.getBoundingClientRect(),b=stg.getBoundingClientRect();
 if(!a.width){sel.style.display="none";return}
 sel.style.display="block";
 sel.style.left=(a.left-b.left-8)+"px";sel.style.top=(a.top-b.top-6)+"px";
 sel.style.width=(a.width+16)+"px";sel.style.height=(a.height+12)+"px";
}

var wasOn=false;
setInterval(function(){
 var edOn=ed.classList.contains("on");
 if(!edOn){
  wasOn=false;
  if(ed.classList.contains("fftxt")){ed.classList.remove("fftxt");adjust(false);sel.style.display="none"}
  return;
 }
 times();
 var sh=$("sh-fftx"),on=!!(sh&&sh.classList.contains("on"));
 ed.classList.toggle("fftxt",on);
 if(on){adjust(true);fit();selbox()}
 else if(wasOn){
  adjust(false);fit();sel.style.display="none";
  if(window.FFTL&&FFTL.setT&&typeof curT==="function")FFTL.setT(curT());
 }
 wasOn=on;
},150);
})();
