(function(){
var q=function(id){return document.getElementById(id)};
var sty=q("sh-sty"),stb=q("stb");
if(!sty||!stb)return;
var TC=["#ffffff","#000000","#ff3b30","#ff9f0a","#ffe600","#4cff1f","#00cfff","#0a4bff","#8a2bff","#ff4f9a"];
var st=document.createElement("style");
st.textContent="#sh-sty{height:72%!important;overflow-y:auto!important;display:block!important}#sh-sty .sh{position:sticky;top:0;z-index:3;background:#141722}#sh-sty #stb{overflow:visible!important;flex:none}#cx2 .chips{align-items:center}#cx2 .tl2{font-size:11px;opacity:.7;width:76px;flex:none}#cx2 .cpk{position:relative;overflow:hidden;background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)!important}#cx2 .cpk input{position:absolute;inset:0;opacity:0;width:100%;height:100%}";
document.head.appendChild(st);

var html='<div id="cx2" style="padding:0 14px"><div class="lbl" id="cxl" style="color:#ffd24a"></div>'
+'<div class="chips" style="margin:0 0 6px"><span class="tl2">Text colour</span><button class="chip" type="button" data-tc="auto">Auto</button>'
+TC.map(function(c){return '<button class="sw" type="button" style="background:'+c+'" data-tc="'+c+'"></button>'}).join("")
+'<label class="sw cpk"><input type="color" id="cxp" value="#ffffff"></label></div>'
+'<div class="chips" style="margin:0 0 8px"><span class="tl2">Background shape</span><button class="chip" type="button" data-sh="sq">▢ Chaukor</button><button class="chip" type="button" data-sh="soft">▢ Halka gol</button><button class="chip" type="button" data-sh="pill">⬭ Gol</button><button class="chip" type="button" data-sh="auto">Auto</button></div></div>';
var host=stb.previousElementSibling;
(host&&host.id!=="stg"?host:stb).insertAdjacentHTML("beforebegin",html);

function tw(){
 var a=[];
 S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});
 return a;
}
function setCol(v){
 var ws=tw();if(!ws.length)return toast("Pehle captions banao");
 ws.forEach(function(w){if(v==="auto")delete w.col;else w.col=v});
 render();toast(v==="auto"?"Text colour wapas":"Text colour laga");
}
function setShape(v){
 var ws=tw();if(!ws.length)return toast("Pehle captions banao");
 ws.forEach(function(w){if(v==="auto")delete w.bgs;else w.bgs=v});
 render();toast(v==="auto"?"Shape wapas":"Background shape laga");
}
q("cx2").addEventListener("click",function(e){
 var b=e.target.closest("[data-tc],[data-sh]");if(!b)return;
 if(b.dataset.tc)setCol(b.dataset.tc);else setShape(b.dataset.sh);
});
q("cxp").addEventListener("input",function(){setCol(this.value)});
setInterval(function(){
 if(!sty.classList.contains("on"))return;
 q("cxl").textContent=S.picked.size?S.picked.size+" shabd select hain: text colour aur shape sirf unpar":"Kuch select nahi: saare captions par lagega (select karne ko ☑️ Select dabao)";
},400);

var R={sq:"0px",soft:"10px",pill:"999px"};
var r0=window.render;
window.render=function(){
 r0();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];
  if(!w)continue;
  var i=o.firstChild;if(!i)continue;
  if(w.col){
   i.style.setProperty("-webkit-text-fill-color",w.col,"important");
   i.style.setProperty("color",w.col,"important");
   var bc=i.style.webkitBackgroundClip||i.style.backgroundClip||"";
   if(bc==="text"){i.style.background="none";i.style.webkitBackgroundClip="border-box";i.style.backgroundClip="border-box"}
  }
  if(w.bgs&&R[w.bgs])i.style.borderRadius=R[w.bgs];
 }
};
})();
