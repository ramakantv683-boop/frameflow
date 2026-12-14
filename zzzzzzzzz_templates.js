(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
function lum(h){h=h.replace("#","");return(.299*parseInt(h.substr(0,2),16)+.587*parseInt(h.substr(2,2),16)+.114*parseInt(h.substr(4,2),16))/255}
function on(h){return lum(h)>.6?"#111111":"#ffffff"}
function ls(c,n){var s=[];for(var i=1;i<=n;i++)s.push(i+"px "+i+"px 0 "+c);return s.join(",")}
var PAL=[["#ffffff","#ffe600"],["#ff3b30","#ffd24a"],["#39ff14","#0a4bff"],["#00e5ff","#ff2bd6"],["#ffb300","#ff3d00"],["#c471ed","#12c2e9"],["#ffffff","#111111"],["#ff9ec7","#7b2ff7"],["#aaff00","#00b36b"]];
var LK=[
["Bold","Basic",function(a,b){return "color:"+a+";font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,.6)"}],
["Outline","Basic",function(a,b){return "color:"+a+";font-weight:900;-webkit-text-stroke:3px #000;paint-order:stroke fill"}],
["Comic","Basic",function(a,b){return "color:"+a+";font-weight:900;-webkit-text-stroke:2px #000;paint-order:stroke fill;text-shadow:3px 3px 0 "+b}],
["Soft","Basic",function(a,b){return "color:"+a+";font-weight:600;text-transform:lowercase;text-shadow:0 3px 12px rgba(0,0,0,.55)"}],
["Wide","Basic",function(a,b){return "color:"+a+";font-weight:700;text-transform:uppercase;letter-spacing:3px;text-shadow:0 2px 6px rgba(0,0,0,.6)"}],
["Double","Basic",function(a,b){return "color:"+a+";font-weight:900;text-shadow:2px 2px 0 "+b+",4px 4px 0 #000"}],
["Marker","Highlight",function(a,b){return "color:"+on(b)+";font-weight:900;background:"+b+";padding:0 8px;border-radius:6px"}],
["Name Card","Highlight",function(a,b){return "color:"+a+";font-weight:800;background:rgba(0,0,0,.65);border:2px solid "+b+";padding:0 8px;border-radius:10px"}],
["Underline","Highlight",function(a,b){return "color:"+a+";font-weight:900;background:linear-gradient(transparent 62%,"+b+" 62%);text-shadow:0 2px 6px rgba(0,0,0,.5)"}],
["Label","Highlight",function(a,b){return "color:"+on(a)+";font-weight:800;background:"+a+";padding:0 9px;border-radius:8px"}],
["Sticker","Highlight",function(a,b){return "color:"+on(a)+";font-weight:900;background:"+a+";padding:0 9px;border:3px solid "+b+";border-radius:10px;box-shadow:3px 3px 0 #000"}],
["Banner","Highlight",function(a,b){return "color:"+on(b)+";font-weight:900;font-style:italic;background:"+b+";padding:0 10px;border-radius:4px"}],
["Neon","Glow",function(a,b){return "color:#fff;font-weight:800;text-shadow:0 0 6px "+a+",0 0 14px "+a+",0 0 28px "+b}],
["Fire","Glow",function(a,b){return "color:#fff;font-weight:900;text-shadow:0 0 4px "+b+",0 -2px 10px "+a+",0 -6px 18px "+b}],
["Halo","Glow",function(a,b){return "color:"+a+";font-weight:800;text-shadow:0 0 10px "+b+",0 0 22px "+b}],
["Aura","Glow",function(a,b){return "color:#fff;font-weight:700;text-shadow:0 0 18px "+a+",0 0 36px "+a}],
["Gradient","Fancy",function(a,b){return "font-weight:900;background:linear-gradient(90deg,"+a+","+b+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent"}],
["3D","Fancy",function(a,b){return "color:"+a+";font-weight:900;text-shadow:"+ls(b,5)}],
["Retro","Fancy",function(a,b){return "color:"+a+";font-weight:900;text-shadow:3px 3px 0 "+b+",6px 6px 0 rgba(0,0,0,.35)"}],
["Glitch","Fancy",function(a,b){return "color:"+a+";font-weight:900;text-shadow:2px 0 #f0f,-2px 0 #0ff"}],
["Chrome","Fancy",function(a,b){return "font-weight:900;background:linear-gradient(#fff,#8a8a8a 50%,#fff 52%,"+a+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #000)"}],
["Hollow","Fancy",function(a,b){return "color:transparent;font-weight:900;-webkit-text-stroke:2px "+a+";text-shadow:0 0 10px "+b}],
["Long Shadow","Fancy",function(a,b){return "color:"+a+";font-weight:900;text-shadow:"+ls(b,9)}],
["Emboss","Fancy",function(a,b){return "color:"+a+";font-weight:900;text-shadow:-1px -1px 0 #fff,1px 1px 0 #000"}],
["Italic Pop","Fancy",function(a,b){return "color:"+a+";font-weight:900;font-style:italic;text-shadow:0 4px 0 "+b}]
];
var TF=[
"0%{transform:scale(0);opacity:0}70%{transform:scale(1.25)}100%{transform:scale(1)}",
"0%{transform:translateY(40px);opacity:0}100%{transform:none}",
"0%{opacity:0}100%{opacity:1}",
"0%{transform:scale(3);opacity:0}100%{transform:none}",
"0%{transform:translateY(-50px)}40%{transform:none}60%{transform:translateY(-14px)}100%{transform:none}",
"0%{transform:rotateX(90deg)}100%{transform:none}",
"0%{filter:blur(12px);opacity:0}100%{filter:none}",
"0%,100%{transform:none}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}",
"0%{transform:rotate(-270deg) scale(0)}100%{transform:none}",
"0%{transform:translateY(-70px) rotate(10deg);opacity:0}100%{transform:none}",
"0%{transform:translateX(-60px);opacity:0}100%{transform:none}",
"0%{transform:translateX(60px);opacity:0}100%{transform:none}",
"0%{transform:rotateY(90deg)}100%{transform:none}",
"0%{transform:scale(.2) rotate(-25deg);opacity:0}60%{transform:scale(1.15) rotate(4deg)}100%{transform:none}",
"0%{letter-spacing:14px;opacity:0}100%{letter-spacing:normal}",
"0%{transform:skewX(-40deg) translateX(-40px);opacity:0}100%{transform:none}",
"0%{transform:scaleY(0);transform-origin:bottom}100%{transform:scaleY(1);transform-origin:bottom}",
"0%{transform:scaleX(0)}100%{transform:scaleX(1)}",
"0%{clip-path:inset(0 100% 0 0)}100%{clip-path:inset(0 0 0 0)}",
"0%{clip-path:inset(0 0 100% 0)}100%{clip-path:inset(0)}",
"0%{transform:translate(4px,-3px);filter:hue-rotate(90deg)}30%{transform:translate(-4px,3px)}60%{transform:translate(3px,1px);filter:hue-rotate(-60deg)}100%{transform:none;filter:none}",
"0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}",
"0%,100%{transform:scale(1)}50%{transform:scale(1.18)}",
"0%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}100%{transform:rotate(0)}",
"0%{transform:perspective(300px) translateZ(-200px);opacity:0}100%{transform:none}",
"0%{transform:scale(1.8) rotate(8deg);opacity:0}100%{transform:none}",
"0%{opacity:0}20%{opacity:1}30%{opacity:.2}50%{opacity:1}60%{opacity:.4}100%{opacity:1}",
"0%{transform:translateY(24px) scale(.6);opacity:0}100%{transform:none}",
"0%{transform:rotateZ(180deg) scale(0)}100%{transform:none}",
"0%{filter:brightness(4);opacity:0}100%{filter:none}"
];
var T=[];
LK.forEach(function(l,k){PAL.forEach(function(p,j){T.push({n:l[0],g:l[1],c:"display:inline-block;"+l[2](p[0],p[1]),a:(k*7+j*3)%TF.length})})});

var st=document.createElement("style");
st.textContent=TF.map(function(k,i){return "@keyframes ta"+i+"{"+k+"}"}).join("")+".tgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.tc{background:#23262f;border-radius:10px;height:84px;display:flex;align-items:center;justify-content:center;font-size:17px;overflow:hidden;border:2px solid transparent;color:#fff;text-align:center;padding:4px}.tab{flex:0 0 auto;padding:8px 12px;font-size:13px;opacity:.6;border-bottom:2px solid transparent}.tab.on{opacity:1;font-weight:700;border-color:#ff4f81}";
document.head.appendChild(st);

ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-ttm" style="height:58%"><div class="sh"><span>Text Templates <small>('+T.length+')</small></span><button onclick="sheet()">✕</button></div><div class="chips" id="ttab" style="padding:0 14px;flex-wrap:nowrap;overflow-x:auto;margin:0 0 6px"></div><div class="sb" id="tbody"></div></div>');

var tab="All",TG=["All","Basic","Highlight","Glow","Fancy"];
function bt(){
 q("ttab").innerHTML=TG.map(function(g){return '<button class="tab'+(g===tab?" on":"")+'" data-g="'+g+'">'+g+'</button>'}).join("");
 var h='<div class="lbl" id="tinfo" style="color:#ffd24a"></div><div class="tgrid"><button class="tc" data-i="-1">⌀ None</button>';
 T.forEach(function(t,i){if(tab==="All"||t.g===tab)h+='<button class="tc" data-i="'+i+'"><span style="'+t.c+';animation:ta'+t.a+' 1.8s infinite">Night Sky</span></button>'});
 q("tbody").innerHTML=h+"</div>";
 q("tinfo").textContent=S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Saare captions par lagega";
}
q("ttab").addEventListener("click",function(e){var t=e.target.closest("[data-g]");if(t){tab=t.dataset.g;bt()}});
q("tbody").addEventListener("click",function(e){
 var b=e.target.closest(".tc");if(!b)return;
 var i=+b.dataset.i,t=i>=0?T[i]:null,a=[];
 S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});
 if(!a.length)return toast("Pehle captions banao");
 a.forEach(function(w){if(t)w.tx={c:t.c,a:t.a};else delete w.tx});
 render();toast(t?"Template: "+t.n:"Template hata diya");
});

var r0=window.render;
window.render=function(){
 r0();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),ln=S.lines[+p[0]],w=ln&&ln[+p[1]];
  if(w&&w.tx)o.firstChild.style.cssText+=";"+w.tx.c;
 }
};
var m1=window.mark;
window.mark=function(){
 m1();
 var on=document.querySelectorAll("#caps .w.on");
 for(var k=0;k<on.length;k++){
  var o=on[k],i=o.firstChild,p=o.dataset.id.split("-"),w=S.lines[+p[0]]&&S.lines[+p[0]][+p[1]];
  if(w&&w.tx&&i.dataset.ax!=="1"){i.dataset.ax="1";i.style.animation="none";void i.offsetWidth;i.style.animation="ta"+w.tx.a+" .7s both"}
 }
 var off=document.querySelectorAll("#caps .w:not(.on)");
 for(var j=0;j<off.length;j++){var f=off[j].firstChild;if(f.dataset.ax)delete f.dataset.ax}
};

var bar=document.querySelector(".bar");
[].forEach.call(bar.querySelectorAll("button"),function(b){if((b.getAttribute("onclick")||"").indexOf("'tpl'")>-1)b.style.display="none"});
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>🔥</i>Templates";nb.onclick=function(){sheet("ttm")};
bar.insertBefore(nb,bar.children[3]||null);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="ttm")bt()};
})();
