(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
function lum(h){h=h.replace("#","");return(.299*parseInt(h.substr(0,2),16)+.587*parseInt(h.substr(2,2),16)+.114*parseInt(h.substr(4,2),16))/255}
function on(h){return lum(h)>.6?"#111111":"#ffffff"}
function tm(s){s=s||0;return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0")}
function selWords(){var a=[];S.picked.forEach(function(id){var p=id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];if(w)a.push(w)});return a}
var MSG="Pehle ☑️ Select se shabd ya line chuno";
var BGC=["#000000","#ffffff","#ff3b30","#ffd24a","#4cff1f","#00cfff","#8a2bff","#ff4f81"];
function bgrow(){return '<div class="chips" style="align-items:center;margin:0 0 6px"><span style="font-size:11px;opacity:.7">Background</span><button class="chip" data-bg="none">⌀ None</button><button class="chip" data-bg="auto">Auto</button>'+BGC.map(function(c){return '<button class="sw" style="background:'+c+'" data-bg="'+c+'"></button>'}).join("")+'</div>'}

var st=document.createElement("style");
st.textContent=".hw.sl{background:#ff4f81;color:#fff}";
document.head.appendChild(st);

/* ---------- background none / color ---------- */
function fixText(i){
 var c=getComputedStyle(i).color,m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c);
 if(!m)return;
 var a=m[4]===undefined?1:parseFloat(m[4]);
 if(a>.5&&(.299*m[1]+.587*m[2]+.114*m[3])/255<.35)i.style.color="#fff";
}
var r3=window.render;
window.render=function(){
 r3();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),ln=S.lines[+p[0]],w=ln&&ln[+p[1]];
  if(!w||(!w.bgn&&!w.bgc))continue;
  var i=o.firstChild;
  if(i.style.backgroundClip==="text"||i.style.webkitBackgroundClip==="text")continue;
  if(w.bgn){
   i.style.background="none";i.style.backgroundColor="transparent";i.style.border="0";i.style.boxShadow="none";
   i.style.webkitBackdropFilter="none";i.style.backdropFilter="none";
   fixText(i);
  }else{
   i.style.background=w.bgc;i.style.padding="0 10px";i.style.borderRadius="8px";i.style.color=on(w.bgc);
  }
 }
};
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-bg]");if(!b)return;
 var ws=selWords();
 if(!ws.length)return toast(MSG);
 var v=b.dataset.bg;
 ws.forEach(function(w){delete w.bgn;delete w.bgc;if(v==="none")w.bgn=1;else if(v!=="auto")w.bgc=v});
 render();
 toast(v==="none"?"Background hata diya":v==="auto"?"Background wapas":"Background laga");
});
if(q("stb"))q("stb").insertAdjacentHTML("beforebegin",'<div style="padding:0 14px">'+bgrow()+'</div>');

/* ---------- kuch select nahi to kuch na badle ---------- */
["tbody","t2body"].forEach(function(id){
 var e=q(id);if(!e)return;
 e.addEventListener("click",function(ev){
  if(ev.target.closest("[data-more]"))return;
  if(!S.picked.size){ev.stopPropagation();toast(MSG)}
 },true);
});
var sb=q("stb");
if(sb){
 ["click","input"].forEach(function(t){
  sb.addEventListener(t,function(ev){
   if(ev.target.closest("[data-ftab],[data-addfont],[data-hw]"))return;
   if(t==="click"&&!ev.target.closest("button"))return;
   if(!S.picked.size){ev.stopPropagation();ev.preventDefault();toast(MSG)}
  },true);
 });
 sb.addEventListener("pointerdown",function(ev){
  if(ev.target.closest("#pk")&&!S.picked.size){ev.stopPropagation();toast(MSG)}
 },true);
}
setInterval(function(){
 var g=q("stg"),s=q("sh-sty");
 if(g&&s&&s.classList.contains("on")&&!S.picked.size)g.textContent=MSG;
},150);

/* ---------- time par aana, ruke video mein select line dikhe ---------- */
var m2=window.mark;
window.mark=function(){
 m2();
 var els=document.querySelectorAll("#caps .w"),play=S.play;
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];
  if(w&&w.tx){
   var vis=(!play)||(+o.dataset.n<=S.act),v=vis?"1":"0";
   if(o.style.opacity!==v)o.style.opacity=v;
  }else if(o.style.opacity==="0")o.style.opacity="";
 }
 if(!play&&S.picked.size){
  var lines=document.querySelectorAll("#caps .line");
  S.picked.forEach(function(id){var li=+id.split("-")[0];if(lines[li]&&lines[li].style.display==="none")lines[li].style.display=""});
 }
};

/* ---------- Select panel ---------- */
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-sel" style="height:62%"><div class="sh"><span>Select: jin par badlav lagana hai</span><button onclick="sheet()">✕</button></div><div class="sb" id="selb"></div></div>');
function syncSel(){
 [].forEach.call(document.querySelectorAll("#caps .w"),function(x){x.classList.toggle("sel",S.picked.has(x.dataset.id))});
}
function bsel(){
 var box=q("selb"),sc=box.scrollTop;
 var h='<div class="chips"><button class="chip'+(S.sel==="word"?" on":"")+'" data-m="word">Word</button><button class="chip'+(S.sel==="line"?" on":"")+'" data-m="line">Line</button><button class="chip" data-a="all">Sab select</button><button class="chip" data-a="none">Clear</button><button class="chip" data-a="inv">Ulta</button></div>';
 h+='<div class="lbl" style="color:#ffd24a">'+S.picked.size+' select. Jo badlo sirf inpar lagega. Shabd dabao: video us time par ruk jayega, phir video par drag karke jagah badlo.</div>';
 h+='<div class="chips"><button class="chip" data-p="ttm">🔥 Templates</button><button class="chip" data-p="tm2">🌟 Templates+</button><button class="chip" data-p="sty">🎨 Style/Font/Color</button><button class="chip" data-a="bold">Bold</button><button class="chip" data-a="hl">Highlight</button><button class="chip" data-a="reset">Position reset</button><button class="chip" data-a="del">🗑 Delete</button><button class="chip" data-a="dup">⧉ Copy</button></div>';
 h+=bgrow();
 if(!S.lines.length)h+='<div class="lbl">Pehle captions banao.</div>';
 S.lines.forEach(function(l,li){
  h+='<div class="hrow"><b>'+tm(l[0]&&l[0].ts)+'</b><div>'+l.map(function(w,wi){return '<button class="hw'+(S.picked.has(li+"-"+wi)?" sl":"")+'" data-s="'+li+"-"+wi+'">'+w.t+'</button>'}).join("")+'</div></div>';
 });
 box.innerHTML=h;box.scrollTop=sc;
}
function pick(id){
 var p=id.split("-"),li=+p[0],wi=+p[1];
 if(S.sel==="line"){
  var ids=S.lines[li].map(function(_,j){return li+"-"+j});
  var all=ids.every(function(x){return S.picked.has(x)});
  ids.forEach(function(x){if(all)S.picked.delete(x);else S.picked.add(x)});
 }else{
  if(S.picked.has(id))S.picked.delete(id);else S.picked.add(id);
 }
 var w=S.lines[li][wi];
 if(w&&w.ts!==undefined){
  seekTo(Math.max(0,Math.min(1000,w.ts/S.dur*1000)));
  if(S.play)window.togglePlay();
 }
 syncSel();bsel();
}
function act(a){
 var ws=selWords();
 if(a==="all"){S.lines.forEach(function(l,li){l.forEach(function(_,wi){S.picked.add(li+"-"+wi)})});syncSel();bsel();return}
 if(a==="none"){S.picked.clear();syncSel();bsel();return}
 if(a==="inv"){
  S.lines.forEach(function(l,li){l.forEach(function(_,wi){var id=li+"-"+wi;if(S.picked.has(id))S.picked.delete(id);else S.picked.add(id)})});
  syncSel();bsel();return;
 }
 if(!ws.length)return toast(MSG);
 if(a==="bold"){var all=ws.every(function(w){return w.b});ws.forEach(function(w){w.b=!all});render()}
 if(a==="hl"){var all2=ws.every(function(w){return w.hl});ws.forEach(function(w){w.hl=!all2});render()}
 if(a==="reset"){ws.forEach(function(w){w.dx=0;w.dy=0});render()}
 if(a==="del"){var d=document.querySelector("#lb [data-act='cdel']");if(d)d.click()}
 if(a==="dup"){var u=document.querySelector("#lb [data-act='cdup']");if(u)u.click()}
 syncSel();bsel();
}
q("selb").addEventListener("click",function(e){
 var t=e.target.closest("button");if(!t)return;
 var d=t.dataset;
 if(d.m){S.sel=d.m;S.picked.clear();syncSel();bsel();return}
 if(d.p){window.sheet(d.p);return}
 if(d.a){act(d.a);return}
 if(d.s){pick(d.s)}
});
var lastSig="";
setInterval(function(){
 if(!q("sh-sel").classList.contains("on"))return;
 var sig=Array.from(S.picked).join(",")+"|"+S.lines.length;
 if(sig!==lastSig){lastSig=sig;bsel()}
},600);

/* ---------- toolbar + sheet ---------- */
var bar=document.querySelector(".bar");
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>☑️</i>Select";nb.onclick=function(){window.sheet("sel")};
bar.insertBefore(nb,bar.children[1]||null);
var sh0=window.sheet;
window.sheet=function(n){
 sh0(n);
 if(n==="sel"){lastSig="";bsel()}
 if(n==="ttm"||n==="tm2"){
  setTimeout(function(){
   if(S.picked.size)return;
   var l=n==="ttm"?q("tinfo"):document.querySelector("#t2body .lbl");
   if(l)l.textContent=MSG;
  },0);
 }
};
})();
