(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),sh=q("sh-txs");
function pg(n){return document.querySelector('#txpg .pg[data-p="'+n+'"]')}
if(!ed||!sh||!pg("edit")||typeof S==="undefined")return;

var CL=["#ffffff","#000000","#ffe600","#ff3b30","#ff9f0a","#4cff1f","#00cfff","#0a4bff","#8a2bff","#ff4f9a"];
var XF=[["Dancing Script","Dancing+Script:wght@700"],["Satisfy","Satisfy"],["Great Vibes","Great+Vibes"],["Fredoka","Fredoka:wght@600"],["Rajdhani","Rajdhani:wght@700"],["Orbitron","Orbitron:wght@800"],["Archivo Black","Archivo+Black"],["Cinzel","Cinzel:wght@800"],["Abril Fatface","Abril+Fatface"],["Press Start 2P","Press+Start+2P"],["Special Elite","Special+Elite"],["Staatliches","Staatliches"],["Russo One","Russo+One"],["Lilita One","Lilita+One"],["Luckiest Guy","Luckiest+Guy"],["Black Ops One","Black+Ops+One"],["Bungee","Bungee"],["Chewy","Chewy"],["Courgette","Courgette"],["Kaushan Script","Kaushan+Script"],["Yellowtail","Yellowtail"],["Rubik","Rubik:wght@800"]];
XF.forEach(function(f){FONTS[f[0]]="'"+f[0]+"',system-ui,sans-serif"});
setTimeout(function(){
 if(q("xfl"))return;
 var l=document.createElement("link");l.id="xfl";l.rel="stylesheet";
 l.href="https://fonts.googleapis.com/css2?"+XF.map(function(f){return "family="+f[1]}).join("&")+"&display=swap";
 document.head.appendChild(l);
},3500);

var st=document.createElement("style");
st.textContent="body.txo #ed .ctl,body.txo #tlw,body.txo #tlbar,body.txo #tlt,body.txo #tools2,body.txo #fxbar{display:none!important}"
+"body.txo #sw{flex:none!important;height:32%!important}"
+"body.txo #sh-txs{height:58%!important}"
+"body.txo #txtab .txb i{width:36px;height:36px;border-radius:12px}body.txo #txtab .txb{flex:0 0 58px;font-size:9.5px}"
+"#sh-txs .sh{padding:16px 14px 4px!important}"
+"#stab .tab[data-tab='Color'],#stab .tab[data-tab='Font'],#stab .tab[data-tab='Text'],#stab .tab[data-tab='Stroke'],#stab .tab[data-tab='Spacing']{display:none!important}"
+".e2r{display:flex;gap:8px;align-items:center;margin:6px 0}.e2r b{flex:none;width:44px;font-size:11px;color:#9aa0b4;font-weight:700}"
+".e2r input{flex:1;min-width:0;background:#23262f;border:1px solid rgba(255,255,255,.1);border-radius:12px;color:#fff;padding:10px 12px;font-size:15px}"
+".e2r.on input{border-color:#ff4f9a}"
+".e2b{display:flex;gap:8px;margin:10px 0}.e2b button{flex:1;padding:11px 6px;border-radius:12px;background:#23262f;color:#fff;font-weight:700;font-size:13px}"
+".e2s{margin-top:8px;padding:10px;border-radius:14px;background:rgba(255,255,255,.05)}";
document.head.appendChild(st);

var ep=pg("edit"),cur=-1,tmr=null;
[].forEach.call(ep.children,function(c){c.style.display="none"});
ep.insertAdjacentHTML("beforeend",'<div id="e2"><div class="lbl" id="e2n" style="color:#ffd24a"></div><div id="e2l"></div><div class="e2b"><button type="button" data-e="add">＋ Naya caption</button><button type="button" data-e="del">🗑 Ye caption hatao</button></div><div class="e2s" id="e2s"></div></div>');

function tm(s){s=Math.max(0,s||0);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0")}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}
function note(){q("e2n").textContent=cur>=0?"Caption "+(cur+1)+" chuna hai. Sirf yahi badlega.":"Caption dabao aur type karo. Sirf wahi caption badlega."}
function pick(i){
 S.picked.clear();
 (S.lines[i]||[]).forEach(function(w,wi){S.picked.add(i+"-"+wi)});
 [].forEach.call(document.querySelectorAll("#caps .w"),function(x){x.classList.toggle("sel",S.picked.has(x.dataset.id))});
}
function list(){
 var h="";
 S.lines.forEach(function(l,i){
  var txt=l.map(function(w){return w.t}).join(" ");
  h+='<div class="e2r'+(i===cur?" on":"")+'" data-i="'+i+'"><b>'+(l[0]&&l[0].ts!==undefined?tm(l[0].ts):(i+1))+'</b><input type="text" value="'+esc(txt)+'" data-i="'+i+'" autocomplete="off" autocapitalize="off"></div>';
 });
 if(!S.lines.length)h='<div class="lbl">Abhi koi caption nahi. Auto tab se captions banao ya neeche ＋ Naya caption dabao.</div>';
 q("e2l").innerHTML=h;note();
}
function sbox(){
 if(cur<0||!S.lines[cur]){q("e2s").innerHTML='<div class="lbl">Rang badalne ke liye pehle ek caption dabao.</div>';return}
 var b=S.lines[cur][0].bd,bw=b?b.w:0;
 function row(a){return CL.map(function(c){return '<button type="button" class="sw" style="background:'+c+'" data-'+a+'="'+c+'"></button>'}).join("")}
 q("e2s").innerHTML='<div class="lbl">Text colour</div><div class="swr">'+row("tc")+'<label class="sw cpk"><input type="color" data-pk="tc" value="#ffffff"></label></div>'
 +'<div class="lbl">Border (stroke) colour</div><div class="swr">'+row("bc")+'<label class="sw cpk"><input type="color" data-pk="bc" value="#000000"></label><button type="button" class="chip" data-bn="1">Hatao</button></div>'
 +'<div class="lbl" style="display:flex;justify-content:space-between"><span>Border width</span><span id="e2bw">'+bw+'</span></div><input type="range" min="0" max="30" value="'+bw+'" id="e2br" style="width:100%;accent-color:#ff4f9a">';
}
function selectLine(i,seek){
 cur=i;pick(i);
 [].forEach.call(q("e2l").querySelectorAll(".e2r"),function(r){r.classList.toggle("on",+r.dataset.i===i)});
 sbox();note();
 var w0=S.lines[i]&&S.lines[i][0];
 if(seek&&w0&&w0.ts!==undefined){if(S.play)window.togglePlay();seekTo(Math.max(0,Math.min(1000,(w0.ts+.02)/(S.dur||1)*1000)))}
}
function updateLine(i,text){
 var old=S.lines[i];if(!old||!old.length)return;
 var ws=text.trim().split(/\s+/).filter(Boolean);if(!ws.length)return;
 var same=ws.length===old.length,a=old[0].ts,b=old[old.length-1].te;
 if(a!==undefined&&b===undefined)b=a+1.5;
 var out=[];
 for(var k=0;k<ws.length;k++){
  var src=old[Math.min(k,old.length-1)],w=JSON.parse(JSON.stringify(src));
  w.t=ws[k];delete w.e;
  if(same){w.ts=src.ts;w.te=src.te}
  else if(a!==undefined){var seg=(b-a)/ws.length;w.ts=a+seg*k;w.te=a+seg*(k+1)}
  out.push(w);
 }
 var le=old[old.length-1].e;if(le)out[out.length-1].e=le;
 S.lines[i]=out;
 render();pick(i);
}
function addLine(){
 var t=curT(),w=mk("Text");w.ts=t;w.te=t+1.5;
 var pos=S.lines.length;
 for(var i=0;i<S.lines.length;i++){var f=S.lines[i][0];if(f&&f.ts!==undefined&&f.ts>t){pos=i;break}}
 S.lines.splice(pos,0,[w]);S.picked.clear();
 render();list();selectLine(pos,false);
 var inp=q("e2l").querySelector('input[data-i="'+pos+'"]');
 if(inp){inp.focus();if(inp.select)inp.select()}
}
function delLine(){
 if(cur<0||!S.lines[cur])return toast("Pehle ek caption dabao");
 S.lines.splice(cur,1);cur=-1;S.picked.clear();
 render();list();sbox();toast("Caption hata diya");
}
function setL(fn){var ws=cur>=0&&S.lines[cur]?S.lines[cur]:[];if(!ws.length)return;ws.forEach(fn);render()}

q("e2l").addEventListener("input",function(e){
 var inp=e.target;if(inp.tagName!=="INPUT")return;
 var i=+inp.dataset.i;
 if(cur!==i){cur=i}
 clearTimeout(tmr);tmr=setTimeout(function(){updateLine(i,inp.value)},350);
});
q("e2l").addEventListener("focusin",function(e){
 var inp=e.target;if(inp.tagName!=="INPUT")return;
 var i=+inp.dataset.i;if(i!==cur||!S.picked.size)selectLine(i,true);
});
q("e2l").addEventListener("click",function(e){
 var r=e.target.closest(".e2r");if(!r)return;
 var inp=r.querySelector("input");if(inp&&e.target!==inp)inp.focus();
});
q("e2").addEventListener("click",function(e){
 var b=e.target.closest("[data-e]");if(!b)return;
 if(b.dataset.e==="add")addLine();else delLine();
});
q("e2s").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var d=b.dataset;
 if(d.tc)setL(function(w){w.col=d.tc});
 else if(d.bc)setL(function(w){var x=w.bd||{c:d.bc,w:8};x.c=d.bc;if(!x.w)x.w=8;w.bd=x});
 else if(d.bn){setL(function(w){delete w.bd});sbox()}
});
q("e2s").addEventListener("input",function(e){
 var t=e.target;
 if(t.dataset&&t.dataset.pk==="tc")setL(function(w){w.col=t.value});
 else if(t.dataset&&t.dataset.pk==="bc")setL(function(w){var x=w.bd||{c:t.value,w:8};x.c=t.value;if(!x.w)x.w=8;w.bd=x});
 else if(t.id==="e2br"){
  var v=+t.value;q("e2bw").textContent=v;
  setL(function(w){if(v>0){var x=w.bd||{c:"#000000",w:0};x.w=v;w.bd=x}else delete w.bd});
 }
});

/* Auto tab: sirf Groq key, bhasha aur style */
function tidyAuto(){
 var sb=document.querySelector('#txpg .pg[data-p="auto"] .sb');if(!sb)return;
 var go=false;
 [].forEach.call(sb.children,function(c){
  if(!go&&/^Caption text/.test((c.textContent||"").trim()))go=true;
  if(go)c.style.display="none";
 });
}
/* More tab: sirf Highlight */
var mt=document.querySelector('#txtab .txb[data-t="more"] span');if(mt)mt.textContent="Highlight";

function openEdit(){list();sbox();if(S.play)window.togglePlay()}
function onSh(){
 var on=sh.classList.contains("on");
 document.body.classList.toggle("txo",on);
 if(!on)return;
 if(ep.classList.contains("on"))openEdit();
 if(pg("more").classList.contains("on")){var t=document.querySelector('#stab [data-tab="Highlight"]');if(t)t.click()}
 if(pg("auto").classList.contains("on"))tidyAuto();
}
new MutationObserver(onSh).observe(sh,{attributes:true,attributeFilter:["class"]});
["edit","more","auto"].forEach(function(n){
 new MutationObserver(function(){if(sh.classList.contains("on"))onSh()}).observe(pg(n),{attributes:true,attributeFilter:["class"]});
});
setTimeout(tidyAuto,800);
})();
