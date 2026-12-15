(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),home=q("home");
if(!ed||!home)return;

var P={
back:"M15 5l-7 7 7 7",x:"M6 6l12 12M18 6L6 18",check:"M5 12.5l4.5 4.5L19 7",plus:"M12 5v14M5 12h14",
scissors:"M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM8.2 7.8L20 19M8.2 16.2L20 5",
split:"M12 3v18M8 7l-4 5 4 5M16 7l4 5-4 5",copy:"M9 9h11v11H9zM5 15V4h10",
trash:"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
clock:"M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",crop:"M7 3v14h14M3 7h14v14",
replace:"M4 8h13l-3-3M20 16H7l3 3",left:"M15 6l-6 6 6 6",right:"M9 6l6 6-6 6",
zin:"M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.5-4.5M11 8v6M8 11h6",
zout:"M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.5-4.5M8 11h6",
cap:"M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
wave:"M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3",
select:"M4 4h16v16H4zM8 12l3 3 5-6",text:"M5 6V4h14v2M12 4v16M9 20h6",
style:"M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
spark:"M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",font:"M5 19l5-14 5 14M7 14h6M18 9v10M16 11h4",
wand:"M5 19L17 7M14 4l1-2 1 2 2 1-2 1-1 2-1-2-2-1zM19 12l.7-1.4.7 1.4 1.4.7-1.4.7-.7 1.4-.7-1.4-1.4-.7z",
filter:"M12 4a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM8 11a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM16 11a4.5 4.5 0 100 9 4.5 4.5 0 000-9z",
bolt:"M13 3L5 14h6l-1 7 8-11h-6z",blend:"M9 5a6 6 0 100 12 6 6 0 000-12zM15 7a6 6 0 100 12 6 6 0 000-12z",
trans:"M3 12h6M15 12h6M9 8l-3 4 3 4M15 8l3 4-3 4",canvas:"M4 6h16v12H4zM8 10h8v4H8z",
layers:"M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
image:"M4 5h16v14H4zM8.5 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM4 17l5-5 4 4 3-3 4 4",
emoji:"M12 21a9 9 0 100-18 9 9 0 000 18zM8.5 14a4.5 4.5 0 007 0M9 10h.01M15 10h.01",
anim:"M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5l6 3.5-6 3.5z",
person:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
film:"M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4",
export:"M12 16V4M7 9l5-5 5 5M5 20h14",play:"M8 5l11 7-11 7z",pause:"M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
undo:"M9 14L4 9l5-5M4 9h9a6 6 0 010 12h-2",redo:"M15 14l5-5-5-5M20 9h-9a6 6 0 000 12h2"
};
function ic(n,s){
 s=s||22;
 var f=(n==="play"||n==="pause")?' fill="currentColor" stroke="none"':"";
 return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+P[n]+'"'+f+'/></svg>';
}

/* ---------- font + css ---------- */
var lk=document.createElement("link");lk.rel="stylesheet";
lk.href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
document.head.appendChild(lk);
var css=document.createElement("style");
css.textContent=`
:root{--bg:#07080c;--s1:#10121a;--s2:#171a24;--s3:#1f2330;--line:rgba(255,255,255,.08);--mu:#9aa0b4;--ac1:#8b6cff;--ac2:#ff4f9a;--grad:linear-gradient(135deg,#8b6cff,#ff4f9a)}
*{font-family:"Plus Jakarta Sans","Noto Sans Devanagari",system-ui,sans-serif}
*::-webkit-scrollbar{display:none}
html,body{background:radial-gradient(900px 520px at 15% -10%,rgba(139,108,255,.2),transparent 60%),radial-gradient(700px 480px at 100% 0%,rgba(255,79,154,.14),transparent 55%),var(--bg)!important}
button{font-family:inherit;transition:transform .18s,opacity .2s,background .25s}
button:active{transform:scale(.95)}
.exp{background:var(--grad)!important;border:0;border-radius:14px!important;padding:10px 20px!important;font-weight:800!important;color:#fff!important;box-shadow:0 10px 26px rgba(139,108,255,.38)}
.top{padding:calc(12px + env(safe-area-inset-top,0px)) 16px 10px!important}
.top>button:first-child{width:40px;height:40px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;color:#fff}
.top>span{background:var(--s3);padding:6px 14px;border-radius:999px;font-size:12px!important;font-weight:700;border:1px solid var(--line);color:var(--mu)!important;opacity:1!important}
.top .exp{display:flex;align-items:center;gap:8px}
#ed .top .exp{padding:9px 16px!important}
#sw{background:#05060a!important}
#stage{border-radius:16px;box-shadow:0 24px 70px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.06)}
.ctl{padding:8px 18px!important}
#play{width:46px!important;height:46px!important;background:var(--grad)!important;color:#fff!important;box-shadow:0 10px 26px rgba(139,108,255,.45);display:flex;align-items:center;justify-content:center;padding:0}
#und,#red{color:#cfd3e4;padding:0 8px!important;display:flex;align-items:center}
#tlw{background:linear-gradient(180deg,#0e1017,#0a0b10)!important;border-top:1px solid var(--line)}
.tlb{border-radius:10px!important}
.tlcl{box-shadow:0 4px 14px rgba(0,0,0,.45)}
.tlb.on{border-color:#fff!important;box-shadow:0 0 0 2px rgba(139,108,255,.6),0 6px 20px rgba(139,108,255,.35)}
.hd{background:linear-gradient(#fff,#e6e6f4)!important;border-radius:8px!important;width:18px!important}
#tph{box-shadow:0 0 12px rgba(255,255,255,.85)!important}
.tlb[data-k]{background:var(--grad)!important}
.tlb[data-l]{background:linear-gradient(135deg,#2c3a8a,#4b2fa0)!important}
#tlbar{background:var(--s1)!important;border-top:1px solid var(--line)!important;padding:6px 8px!important}
#tlbar button{color:#dfe2ee!important;font-weight:600}
#tlbar button b{display:flex;justify-content:center;margin-bottom:3px;opacity:.95}
.bar{display:none!important}
.fabb{background:rgba(18,20,30,.82)!important;border:1px solid var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center}
.sheet{background:linear-gradient(180deg,rgba(29,32,45,.97),rgba(15,17,25,.985))!important;-webkit-backdrop-filter:blur(26px);backdrop-filter:blur(26px);border-radius:28px 28px 0 0!important;border-top:1px solid var(--line);box-shadow:0 -24px 60px rgba(0,0,0,.55)!important;transition:transform .5s cubic-bezier(.22,1,.36,1)!important}
.sheet::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:rgba(255,255,255,.2)}
.sh{padding:22px 18px 10px!important;font-size:16px!important;font-weight:800;justify-content:flex-start!important;gap:10px;align-items:center}
.sh>button{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center;color:#e8eaf4;flex:none}
.sh>button:last-child{margin-left:auto}
.sh .bk{display:none}
.sheet.fr .bk{display:flex}
.sb{padding:0 18px 18px!important}
.lbl{font-size:11.5px!important}
.chip{background:var(--s3)!important;border:1px solid var(--line);border-radius:999px!important;padding:8px 14px!important;font-weight:600;color:#dfe2ee}
.chip.on{background:var(--grad)!important;border-color:transparent;color:#fff!important}
.tab.on{border-color:var(--ac2)!important}
.card,.tc,.fc,.tpc{border-radius:16px!important;border:1px solid var(--line)!important}
.tc{background:var(--s3)!important}
.card.on,.tc.on,.fc.on,.tpc.on{border-color:var(--ac2)!important;box-shadow:0 0 0 2px rgba(255,79,154,.35)}
textarea,input[type=text]{background:var(--s3)!important;border:1px solid var(--line)!important;border-radius:12px!important;padding:11px!important;color:#fff!important}
input[type=range]{-webkit-appearance:none;appearance:none;height:6px;border-radius:6px;background:rgba(255,255,255,.14)!important}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.5),0 0 0 4px rgba(139,108,255,.38)}
.file{background:var(--s3)!important;border:1px solid var(--line);border-radius:14px!important}
#toast{top:calc(14px + env(safe-area-inset-top,0px))!important;background:rgba(24,27,38,.94)!important;border:1px solid var(--line);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-radius:999px!important;padding:10px 18px!important;font-size:13px!important;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,.45);z-index:60!important}
#dock{display:flex;align-items:flex-end;justify-content:space-around;flex:none;padding:6px 8px calc(8px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(10,11,16,0),rgba(7,8,12,.98) 30%);border-top:1px solid var(--line);position:relative;z-index:6}
#dock button{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;color:var(--mu);font-size:10.5px;font-weight:700;padding:6px 0}
#dock button i{width:42px;height:30px;border-radius:12px;display:flex;align-items:center;justify-content:center;transition:background .3s,box-shadow .3s}
#dock button.act{color:#fff}
#dock button.act i{background:linear-gradient(135deg,rgba(139,108,255,.5),rgba(255,79,154,.42));box-shadow:0 6px 18px rgba(139,108,255,.35)}
#dock .dfab{flex:0 0 62px;width:62px;height:62px;border-radius:50%;margin:-26px 4px 0;padding:0;background:var(--grad);color:#fff;justify-content:center;box-shadow:0 12px 30px rgba(139,108,255,.55),0 0 0 6px rgba(7,8,12,.92)}
#sh-fld{height:auto!important;left:10px!important;right:10px!important;bottom:12px!important;max-height:74%;border-radius:30px!important;opacity:0;pointer-events:none;transform:translateY(34px) scale(.9)!important;transform-origin:var(--ox,50%) 100%;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .3s!important}
#sh-fld.on{opacity:1;pointer-events:auto;transform:none!important}
.fg3{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;padding:8px 2px 12px}
.t3{display:flex;flex-direction:column;align-items:center;gap:8px;color:#e8eaf4;font-size:11px;font-weight:600;text-align:center}
.t3 i{width:58px;height:58px;border-radius:19px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.03));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 8px 20px rgba(0,0,0,.3);color:var(--tn,#c4b5fd)}
.sheet.on .t3{animation:tin .55s both cubic-bezier(.22,1,.36,1);animation-delay:calc(var(--i)*32ms)}
@keyframes tin{from{opacity:0;transform:translateY(14px) scale(.85)}to{opacity:1;transform:none}}
#home>.top,#home>.tiles,#home>.tools,#home>.proj,#home>#drl{display:none!important}
#home .sec{font-size:15px!important;font-weight:800;opacity:1!important;padding:20px 18px 8px!important}
#home{padding-top:env(safe-area-inset-top,0px)}
.hh{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 4px}
.hh .lg{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:800;letter-spacing:1px}
.hh .lg em{font-style:normal;background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.hh .mk{width:38px;height:38px;border-radius:12px;background:var(--grad);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 10px 24px rgba(139,108,255,.45)}
.hh .pro{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid var(--line);color:#fcd34d}
.hi{padding:18px 18px 6px}
.hi .h1{font-size:30px;line-height:1.12;font-weight:800;letter-spacing:-.5px}
.hi .h1 em{font-style:normal;background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.hi .h2{margin-top:8px;font-size:13px;color:var(--mu);font-weight:500}
.hc{display:flex;flex-direction:column;gap:12px;padding:14px 18px 4px}
.big{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;text-align:left;border-radius:26px;padding:20px 18px;color:#fff;animation:rise .7s both cubic-bezier(.22,1,.36,1);box-shadow:0 18px 40px rgba(0,0,0,.4)}
.big:after{content:"";position:absolute;right:-30px;top:-40px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.18);filter:blur(8px)}
.big.b1{background:linear-gradient(135deg,#7c5cff,#ff4f9a)}
.big.b2{background:linear-gradient(135deg,#0ea5e9,#7c5cff);animation-delay:.08s}
.big .ico{width:54px;height:54px;flex:none;border-radius:18px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;z-index:1}
.big div{z-index:1;flex:1}
.big b{display:block;font-size:19px;font-weight:800}
.big small{font-size:12px;opacity:.85}
.big .arr{font-size:26px;opacity:.8;z-index:1;flex:none}
.hs{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px 18px 0}
.hs button{display:flex;align-items:center;gap:10px;padding:16px;border-radius:20px;background:var(--s2);border:1px solid var(--line);color:#fff;font-weight:700;font-size:13.5px;text-align:left;animation:rise .7s .16s both cubic-bezier(.22,1,.36,1)}
.hs button i{width:38px;height:38px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:rgba(139,108,255,.18);color:#c4b5fd}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
#tdl button{border-radius:20px!important;border:1px solid var(--line);box-shadow:0 10px 26px rgba(0,0,0,.4)}
`;
document.head.appendChild(css);

/* ---------- chhote icon badlav ---------- */
var tb=ed.querySelector(".top");
if(tb){
 if(tb.children[0])tb.children[0].innerHTML=ic("back",22);
 var ex=tb.querySelector(".exp");if(ex)ex.innerHTML=ic("export",16)+"<span>Export</span>";
}
var u=q("und"),r=q("red");if(u)u.innerHTML=ic("undo",20);if(r)r.innerHTML=ic("redo",20);
var fd=q("fdel"),fu=q("fdup");if(fd)fd.innerHTML=ic("trash",18);if(fu)fu.innerHTML=ic("copy",18);
var pb=q("play"),pbusy=false;
function pi(){
 if(!pb||pbusy)return;
 var t=pb.textContent,k=t.indexOf("⏸")>-1?"pause":(t.indexOf("▶")>-1||t.indexOf("⏯")>-1)?"play":null;
 if(!k)return;pbusy=true;pb.innerHTML=ic(k,22);pbusy=false;
}
if(pb){new MutationObserver(pi).observe(pb,{childList:true,characterData:true,subtree:true});pi()}
var MA={add:"plus",split:"split",dup:"copy",del:"trash",time:"clock",left:"left",right:"right",rep:"replace",zi:"zin",zo:"zout"},MZ={crp:"crop",trn:"trans",lan:"anim"};
function tl(){
 [].forEach.call(document.querySelectorAll("#tlbar button"),function(b){
  if(b.dataset.ti)return;
  var k=MA[b.dataset.a]||MZ[b.dataset.z];if(!k)return;
  var bb=b.querySelector("b");if(bb)bb.innerHTML=ic(k,20);
  b.dataset.ti=1;
 });
}
tl();
if(q("tlbar"))new MutationObserver(tl).observe(q("tlbar"),{childList:true});

/* ---------- sheet header: back + close ---------- */
function hdr(sh){
 var h=sh.querySelector(".sh");if(!h||h.dataset.th)return;
 h.dataset.th=1;
 var cb=h.querySelector("button");if(cb)cb.innerHTML=ic("x",18);
 h.insertAdjacentHTML("afterbegin",'<button class="bk" type="button">'+ic("back",18)+'</button>');
}

/* ---------- folders ---------- */
var F={
 edit:{t:"Edit",ic:"scissors",tn:"#7dd3fc",it:[["Split","split","act:split"],["Copy","copy","act:dup"],["Delete","trash","act:del"],["Duration","clock","act:time"],["Crop","crop","sheet:crp"],["Replace","replace","act:rep"],["Move back","left","act:left"],["Move next","right","act:right"],["Zoom in","zin","act:zi"],["Zoom out","zout","act:zo"]]},
 cap:{t:"Captions",ic:"cap",tn:"#f0abfc",it:[["Auto Captions","wave","sheet:cap"],["Select","select","sheet:sel"],["Edit Text","text","sheet:txt"],["Style","style","sheet:sty"],["Templates","grid","sheet:ttm"],["Templates+","spark","sheet:tm2"],["Fonts","font","sheet:fnt"]]},
 look:{t:"Look & Motion",ic:"wand",tn:"#fda4af",it:[["Filters","filter","sheet:flt"],["FX","bolt","sheet:fx2"],["Blend","blend","sheet:bld"],["Transition","trans","sheet:trn"],["Canvas","canvas","sheet:cnv"],["Crop","crop","sheet:crp"]]},
 add:{t:"Layers & Add",ic:"layers",tn:"#86efac",it:[["Image / PiP","image","sheet:lay"],["Emoji & GIF","emoji","sheet:ems"],["Text","text","add:text"],["Animation","anim","sheet:lan"],["BG Remove","person","sheet:bgr"],["Media","film","sheet:media"]]}
};
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-fld"><div class="sh"><span id="fldt"></span><button type="button" onclick="sheet()">x</button></div><div class="sb"><div class="fg3" id="fldg"></div></div></div>');
[].forEach.call(document.querySelectorAll(".sheet"),hdr);

var curF=null,ret=null,viaF=false;
function openFolder(k,ox){
 var f=F[k];if(!f)return;
 curF=k;
 q("fldt").textContent=f.t;
 var g=q("fldg");g.style.setProperty("--tn",f.tn);
 g.innerHTML=f.it.map(function(x,i){return '<button class="t3" type="button" data-go="'+x[2]+'" style="--i:'+i+'"><i>'+ic(x[1],24)+'</i><span>'+x[0]+'</span></button>'}).join("");
 if(ox!==undefined)q("sh-fld").style.setProperty("--ox",ox+"px");
 window.sheet("fld");
}
q("fldg").addEventListener("click",function(e){
 var t=e.target.closest("[data-go]");if(!t)return;
 var a=t.dataset.go.split(":"),k=a[0],v=a[1];
 if(k==="sheet"){viaF=true;window.sheet(v);viaF=false}
 else if(k==="act"){window.sheet();var b=document.querySelector('#tlbar [data-a="'+v+'"]');if(b)b.click()}
 else if(k==="add"){
  window.sheet();
  var ad=document.querySelector("#lb [data-act='addtxt']");if(ad)ad.click();
  viaF=true;window.sheet("lay");viaF=false;
 }
});
document.addEventListener("click",function(e){
 if(e.target.closest(".bk")&&curF)openFolder(curF);
});

/* ---------- dock ---------- */
function db(k,n){return '<button type="button" data-f="'+k+'"><i>'+ic(F[k].ic,22)+'</i><span>'+n+'</span></button>'}
ed.insertAdjacentHTML("beforeend",'<nav id="dock">'+db("edit","Edit")+db("cap","Captions")+'<button type="button" class="dfab" id="dadd">'+ic("plus",28)+'</button>'+db("look","Look")+db("add","Layers")+'</nav>');
q("dock").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 if(b.id==="dadd"){window.sheet("media");return}
 var k=b.dataset.f;if(!k)return;
 var open=q("sh-fld").classList.contains("on")&&curF===k;
 if(open){window.sheet();return}
 var r0=b.getBoundingClientRect();
 openFolder(k,r0.left+r0.width/2-10);
});

var sh0=window.sheet;
window.sheet=function(n){
 sh0(n);
 ret=(n&&n!=="fld"&&viaF)?curF:null;
 [].forEach.call(document.querySelectorAll(".sheet"),function(s){s.classList.toggle("fr",!!ret&&s.classList.contains("on"))});
 var act=n==="fld"?curF:ret;
 [].forEach.call(document.querySelectorAll("#dock [data-f]"),function(b){b.classList.toggle("act",b.dataset.f===act)});
};

/* ---------- home ---------- */
[].forEach.call(home.querySelectorAll(".sec"),function(s){if(s.textContent.trim()!=="Drafts")s.style.display="none"});
home.insertAdjacentHTML("afterbegin",
'<div class="hh"><div class="lg"><span class="mk">'+ic("play",18)+'</span><span>FRAME<em>FLOW</em></span></div><span class="pro">'+ic("spark",14)+' PRO</span></div>'+
'<div class="hi"><div class="h1">Create something<br><em>unforgettable</em></div><div class="h2">Video, reels aur captions ek hi jagah</div></div>'+
'<div class="hc"><button type="button" class="big b1" data-h="edit:media"><span class="ico">'+ic("film",26)+'</span><div><b>New Video</b><small>Clips · transitions · effects</small></div><span class="arr">›</span></button>'+
'<button type="button" class="big b2" data-h="reel:media"><span class="ico">'+ic("anim",26)+'</span><div><b>Typography Reels</b><small>Image + audio + text animation</small></div><span class="arr">›</span></button></div>'+
'<div class="hs"><button type="button" data-h="edit:cap"><i>'+ic("cap",20)+'</i>Auto Captions</button><button type="button" data-h="edit:fx2"><i>'+ic("bolt",20)+'</i>Effects</button></div>');
home.addEventListener("click",function(e){
 var b=e.target.closest("[data-h]");if(!b)return;
 var a=b.dataset.h.split(":");window.openEd(a[0],a[1]);
});
})();
