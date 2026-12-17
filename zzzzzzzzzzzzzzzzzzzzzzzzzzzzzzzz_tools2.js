(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");if(!ed)return;

var P={
clip:"M4 6h16v12H4zM12 9v6M9 12h6",
canvas:"M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4M8 9h8v6H8z",
audio:"M9 17.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM19 15.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM9 17.5V6l10-2v11.5",
sticker:"M12 21a9 9 0 100-18 9 9 0 000 18zM8.5 14a4.5 4.5 0 007 0M9 10h.01M15 10h.01",
text:"M5 6V4h14v2M12 4v16M9 20h6",
effect:"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
filter:"M12 4a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM8 11a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM16 11a4.5 4.5 0 100 9 4.5 4.5 0 000-9z",
pip:"M4 5h16v14H4zM12 12h6v5h-6z",
cap:"M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
select:"M5 3l14 7-6 2-2 6z",
style:"M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
tpl:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
trans:"M3 12h6M15 12h6M9 8l-3 4 3 4M15 8l3 4-3 4",
anim:"M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5l6 3.5-6 3.5z",
blend:"M9 5a6 6 0 100 12 6 6 0 000-12zM15 7a6 6 0 100 12 6 6 0 000-12z",
crop:"M7 3v14h14M3 7h14v14",
person:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
font:"M5 19l5-14 5 14M7 14h6M18 9v10M16 11h4",
pen:"M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"
};
function ic(n,s){s=s||24;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+P[n]+'"/></svg>'}

/* [naam, icon, rang, kaam, kaun sa panel khula ho to active] */
var T=[
["Clip","clip","#a78bfa","sheet:media","media"],
["Canvas","canvas","#7dd3fc","sheet:cnv","cnv"],
["Audio","audio","#f9a8d4","sheet:aud","aud"],
["Sticker","sticker","#fde047","sheet:ems","ems"],
["Text","text","#ffffff","fn:addtext",""],
["Effect","effect","#fb923c","sheet:fx2","fx2"],
["Filter","filter","#f472b6","sheet:flt","flt"],
["PIP","pip","#86efac","sheet:lay","lay"],
["Captions","cap","#c4b5fd","sheet:cap","cap"],
["Select","select","#67e8f9","sheet:sel","sel"],
["Style","style","#fca5a5","sheet:sty","sty"],
["Templates","tpl","#f0abfc","sheet:tm2","tm2,ttm"],
["Transition","trans","#5eead4","sheet:trn","trn"],
["Animation","anim","#fdba74","sheet:lan","lan"],
["Blend","blend","#a5b4fc","sheet:bld","bld"],
["Crop","crop","#bef264","sheet:crp","crp"],
["BG Remove","person","#fda4af","sheet:bgr","bgr"],
["Fonts","font","#93c5fd","sheet:fnt","fnt"],
["Edit Text","pen","#d8b4fe","sheet:txt","txt"]
];

var st=document.createElement("style");
st.textContent="#dock{display:none!important}"
+"#tools2{display:flex;gap:4px;overflow-x:auto;padding:8px 8px calc(10px + env(safe-area-inset-bottom,0px));flex:none;background:linear-gradient(180deg,rgba(10,11,16,.0),rgba(7,8,12,.98) 26%);border-top:1px solid rgba(255,255,255,.08);position:relative;z-index:6;scroll-snap-type:x proximity}"
+".t2{flex:0 0 68px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#9aa0b4;font-size:10.5px;font-weight:700;scroll-snap-align:start;padding:2px 0;background:none;border:0}"
+".t2 i{width:48px;height:48px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,rgba(255,255,255,.11),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 6px 16px rgba(0,0,0,.35);color:var(--c);transition:transform .25s,background .25s,color .25s}"
+".t2.on{color:#fff}.t2.on i{background:var(--c);color:#0b0c10;transform:translateY(-3px);box-shadow:0 10px 24px rgba(0,0,0,.5)}"
+".seg{display:flex;gap:6px;margin:0 18px 8px;padding:4px;background:rgba(255,255,255,.06);border-radius:14px}"
+".seg button{flex:1;padding:8px 6px;border-radius:11px;font-weight:700;font-size:12.5px;color:#aab0c4;background:none;border:0}"
+".seg button.on{background:linear-gradient(135deg,#8b6cff,#ff4f9a);color:#fff}"
+".sheet.nt{transition:none!important}";
document.head.appendChild(st);

var html='<div id="tools2">'+T.map(function(t,i){
 return '<button class="t2" type="button" data-i="'+i+'" data-s="'+t[4]+'" style="--c:'+t[2]+'"><i>'+ic(t[1],24)+'</i><span>'+t[0]+'</span></button>';
}).join("")+'</div>';
var dk=q("dock");
if(dk)dk.insertAdjacentHTML("beforebegin",html);else ed.insertAdjacentHTML("beforeend",html);

/* ---------- text jodo ---------- */
function addText(){
 window.sheet();
 var ad=document.querySelector("#lb [data-act='addtxt']");if(ad)ad.click();
 window.sheet("lay");
}

/* ---------- Audio panel ---------- */
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-aud" style="height:46%"><div class="sh"><span>Audio</span><button type="button" onclick="sheet()">✕</button></div><div class="sb" id="aub"></div></div>');
var aname="";
function baud(){
 var has=!!S.aud,vol=has?Math.round((S.aud.volume===undefined?1:S.aud.volume)*100):100;
 var h='<div class="lbl" style="color:#ffd24a">'+(has?"Music laga hai"+(aname?": "+aname:""):"Abhi koi music nahi")+'</div>';
 h+='<label class="file">'+ic("audio",18)+' Music chuno<input type="file" accept="audio/*" hidden id="aufi"></label>';
 if(has){
  h+='<div class="lbl" style="display:flex;justify-content:space-between"><span>Music volume</span><span id="avn">'+vol+'%</span></div><input type="range" id="avr" min="0" max="100" value="'+vol+'" style="width:100%;accent-color:#ff4f9a">';
  h+='<div class="chips" style="margin-top:10px"><button class="chip" type="button" id="aurm">Music hatao</button></div>';
  h+='<div class="lbl">Music poori video mein dohrayi jati hai (loop). Export mein bhi isi volume par judti hai.</div>';
 }
 q("aub").innerHTML=h;
}
q("aub").addEventListener("change",function(e){
 if(e.target.id!=="aufi")return;
 var f=e.target.files[0];if(!f)return;
 aname=f.name;
 window.setAud({files:[f]});
 [400,1200,2500].forEach(function(ms){setTimeout(function(){try{FFTL.draw()}catch(x){}},ms)});
 setTimeout(baud,300);
 toast("Music jud gaya");
});
q("aub").addEventListener("input",function(e){
 if(e.target.id!=="avr"||!S.aud)return;
 var v=+e.target.value;S.aud.volume=v/100;q("avn").textContent=v+"%";
});
q("aub").addEventListener("click",function(e){
 if(e.target.id!=="aurm")return;
 try{S.aud.pause()}catch(x){}
 S.aud=null;aname="";baud();toast("Music hata diya");
});

/* ---------- Templates: ek icon, andar Classic aur Plus ---------- */
function seg(id,title,count){
 var sh=q("sh-"+id);if(!sh)return;
 var h=sh.querySelector(".sh");if(!h)return;
 var sp=h.querySelector("span");if(sp)sp.innerHTML="Templates";
 if(sh.querySelector(".seg"))return;
 h.insertAdjacentHTML("afterend",'<div class="seg"><button type="button" data-sw="ttm">Classic · 225</button><button type="button" data-sw="tm2">Plus · 516</button></div>');
}
seg("ttm");seg("tm2");
function segOn(n){
 [].forEach.call(document.querySelectorAll(".seg button"),function(b){b.classList.toggle("on",b.dataset.sw===n)});
}
document.addEventListener("click",function(e){
 var b=e.target.closest(".seg button");if(!b)return;
 var to=b.dataset.sw,cur=q("sh-ttm")&&q("sh-ttm").classList.contains("on")?"ttm":"tm2";
 if(to===cur)return;
 var a=q("sh-ttm"),c=q("sh-tm2");
 if(a)a.classList.add("nt");if(c)c.classList.add("nt");
 window.sheet(to);
 setTimeout(function(){if(a)a.classList.remove("nt");if(c)c.classList.remove("nt")},120);
});

/* ---------- strip ka click aur active ---------- */
q("tools2").addEventListener("click",function(e){
 var b=e.target.closest(".t2");if(!b)return;
 var t=T[+b.dataset.i],a=t[3].split(":"),k=a[0],v=a[1];
 if(k==="fn"){if(v==="addtext")addText();return}
 var sh=q("sh-"+v);
 if(sh&&sh.classList.contains("on")){window.sheet();return}
 if(v==="tm2"&&q("sh-ttm")&&q("sh-ttm").classList.contains("on")){window.sheet();return}
 window.sheet(v);
});
function mark(n){
 [].forEach.call(document.querySelectorAll("#tools2 .t2"),function(b){
  b.classList.toggle("on",!!n&&b.dataset.s.split(",").indexOf(n)>-1);
 });
 if(n==="tm2"||n==="ttm")segOn(n);
}
var sh0=window.sheet;
window.sheet=function(n){
 sh0(n);
 if(n==="aud")baud();
 mark(n);
};

/* ---------- timeline ke button ke naam ---------- */
var NM={"Clip":"Add","Peeche":"Back","Aage":"Next","Time":"Duration","＋":"Zoom In","－":"Zoom Out","Trans":"Transition","Anim":"Animate"};
[].forEach.call(document.querySelectorAll("#tlbar button"),function(b){
 for(var i=0;i<b.childNodes.length;i++){
  var n=b.childNodes[i];
  if(n.nodeType===3){var t=n.nodeValue.trim();if(NM[t])n.nodeValue=NM[t]}
 }
});
})();
