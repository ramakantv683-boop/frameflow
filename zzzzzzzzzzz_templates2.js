(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
function lum(h){h=h.replace("#","");return(.299*parseInt(h.substr(0,2),16)+.587*parseInt(h.substr(2,2),16)+.114*parseInt(h.substr(4,2),16))/255}
function on(h){return lum(h)>.6?"#111111":"#ffffff"}
var PAL=[["#ffffff","#ffe600"],["#ff3b30","#ffd24a"],["#39ff14","#0a4bff"],["#00e5ff","#ff2bd6"],["#ffb300","#ff3d00"],["#c471ed","#12c2e9"],["#ff9ec7","#7b2ff7"],["#aaff00","#00b36b"],["#ffd24a","#ff4f81"],["#7ee8ff","#3a6bff"]];
var BL="-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);";
var LK=[
["Dark Glass","Dark iOS",function(a,b){return "color:"+a+";font-weight:800;background:rgba(20,20,24,.72);"+BL+"padding:2px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.18)"}],
["Dark Pill","Dark iOS",function(a,b){return "color:"+a+";font-weight:800;background:#111;padding:1px 14px;border-radius:999px"}],
["Dark Glow Box","Dark iOS",function(a,b){return "color:"+a+";font-weight:900;background:rgba(0,0,0,.55);padding:1px 12px;border-radius:10px;text-shadow:0 0 12px "+a}],
["Accent Bar","Dark iOS",function(a,b){return "color:#fff;font-weight:800;background:#111;border-left:5px solid "+a+";padding:0 10px;border-radius:4px"}],
["Mono Tag","Dark iOS",function(a,b){return "color:"+a+";font-family:ui-monospace,monospace;font-weight:700;background:#000;padding:0 8px;border:1px solid "+b}],
["Glass Glow","Dark iOS",function(a,b){return "color:"+a+";font-weight:800;background:rgba(255,255,255,.12);"+BL+"padding:1px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.3);text-shadow:0 0 12px "+a}],
["White Pill","Glass",function(a,b){return "color:#111;font-weight:800;background:rgba(255,255,255,.92);padding:1px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.35)"}],
["Capsule Border","Glass",function(a,b){return "color:"+a+";font-weight:800;border:2px solid "+a+";background:rgba(0,0,0,.35);padding:0 14px;border-radius:999px"}],
["Frosted Light","Glass",function(a,b){return "color:#fff;font-weight:800;background:rgba(255,255,255,.22);"+BL+"padding:1px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.45)"}],
["iOS Highlight","Glass",function(a,b){return "color:"+on(b)+";font-weight:800;background:"+b+";padding:0 9px;border-radius:8px;box-shadow:0 3px 10px rgba(0,0,0,.3)"}],
["iOS Glow","Glow",function(a,b){return "color:#fff;font-weight:800;text-shadow:0 0 8px "+a+",0 0 20px "+a}],
["iOS Neon Bold","Glow",function(a,b){return "color:"+a+";font-weight:900;text-shadow:0 0 4px #fff,0 0 12px "+a+",0 0 30px "+b}],
["iOS Soft Lower","Glow",function(a,b){return "color:"+a+";font-weight:700;text-transform:lowercase;text-shadow:0 0 14px rgba(255,255,255,.6)"}],
["iOS Outline Glow","Glow",function(a,b){return "color:transparent;font-weight:900;-webkit-text-stroke:2px "+a+";text-shadow:0 0 16px "+a}],
["Sunset Glow","Glow",function(a,b){return "color:#fff;font-weight:900;text-shadow:0 0 6px "+b+",0 0 16px "+a+",0 4px 20px "+a}],
["Double Glow","Glow",function(a,b){return "color:#fff;font-weight:800;text-shadow:0 0 4px "+a+",0 0 10px "+a+",0 0 22px "+b+",0 0 40px "+b}],
["Neon Box","Glow",function(a,b){return "color:#fff;font-weight:800;border:2px solid "+a+";box-shadow:0 0 10px "+a+",inset 0 0 8px "+a+";padding:0 10px;border-radius:8px"}],
["iOS Bold","Bold",function(a,b){return "color:"+a+";font-weight:900;letter-spacing:-.5px;text-shadow:0 2px 10px rgba(0,0,0,.5)"}],
["Bold Stroke","Bold",function(a,b){return "color:"+a+";font-weight:900;-webkit-text-stroke:4px #000;paint-order:stroke fill;text-shadow:0 4px 0 "+b}],
["Impact Bold","Bold",function(a,b){return "color:"+a+";font-weight:900;text-transform:uppercase;letter-spacing:1px;text-shadow:3px 3px 0 #000"}],
["Ribbon","Bold",function(a,b){return "color:"+on(a)+";font-weight:900;background:"+a+";padding:0 12px;border-radius:2px 14px 2px 14px"}],
["Bubble","Bold",function(a,b){return "color:"+on(a)+";font-weight:800;background:"+a+";padding:2px 12px;border-radius:18px;box-shadow:0 6px 0 "+b}],
["Shadow Block","Bold",function(a,b){return "color:"+a+";font-weight:900;text-shadow:4px 4px 0 "+b+",8px 8px 0 rgba(0,0,0,.4)"}],
["Chunky","Bold",function(a,b){return "color:"+a+";font-weight:900;font-size:1.15em;-webkit-text-stroke:2px "+b+";text-shadow:0 5px 0 #000"}],
["Gradient Bold","Gradient",function(a,b){return "font-weight:900;background:linear-gradient(90deg,"+a+","+b+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent"}],
["Aurora","Gradient",function(a,b){return "font-weight:900;background:linear-gradient(90deg,"+a+","+b+","+a+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 8px "+b+")"}],
["Heat","Gradient",function(a,b){return "font-weight:900;background:linear-gradient(#fff,"+a+" 60%,"+b+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 8px "+a+")"}],
["Ice Bold","Gradient",function(a,b){return "color:#e8fbff;font-weight:900;text-shadow:0 0 8px #7ee8ff,0 0 20px #3aa8ff,0 3px 0 #1b5e8a"}],
["Gold","Gradient",function(a,b){return "font-weight:900;background:linear-gradient(#fff,"+a+" 50%,"+b+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #000)"}],
["Thin Wide","Gradient",function(a,b){return "color:"+a+";font-weight:300;text-transform:uppercase;letter-spacing:4px;text-shadow:0 0 10px "+b}]
];
var TF2=[
"0%{transform:scale(.3);opacity:0}50%{transform:scale(1.12);opacity:1}70%{transform:scale(.96)}100%{transform:scale(1)}",
"0%{transform:scaleX(.4) scaleY(1.6);opacity:0}40%{transform:scaleX(1.25) scaleY(.8)}65%{transform:scaleX(.9) scaleY(1.1)}100%{transform:none}",
"0%{transform:translateX(-80px);opacity:0}60%{transform:translateX(10px)}80%{transform:translateX(-4px)}100%{transform:none}",
"0%{clip-path:inset(0 50% 0 50%)}100%{clip-path:inset(0)}",
"0%{clip-path:circle(0% at 50% 50%)}100%{clip-path:circle(75% at 50% 50%)}",
"0%{clip-path:polygon(50% 50%,50% 50%,50% 50%,50% 50%)}100%{clip-path:polygon(50% -50%,150% 50%,50% 150%,-50% 50%)}",
"0%{transform:translateY(24px);filter:blur(8px);opacity:0}100%{transform:none;filter:none}",
"0%{transform:translateY(-24px);filter:blur(8px);opacity:0}100%{transform:none;filter:none}",
"0%{transform:perspective(400px) rotateX(-70deg);opacity:0}100%{transform:none}",
"0%{transform:translateY(-90px);opacity:0}55%{transform:translateY(0);opacity:1}70%{transform:translateY(-18px)}85%{transform:translateY(0)}92%{transform:translateY(-6px)}100%{transform:none}",
"0%{transform:scale(0) rotate(180deg)}100%{transform:none}",
"0%{transform:scaleX(2.5);opacity:0}100%{transform:none}",
"0%{transform:scaleY(.2) translateY(30px);opacity:0}60%{transform:scaleY(1.2)}100%{transform:none}",
"0%{filter:brightness(2.2) drop-shadow(0 0 10px #fff);opacity:0}60%{filter:brightness(1.4) drop-shadow(0 0 6px #fff)}100%{filter:none}",
"0%{transform:translateY(0)}25%{transform:translateY(-10px) rotate(-3deg)}75%{transform:translateY(6px) rotate(3deg)}100%{transform:none}",
"0%{transform:scale(1,1)}30%{transform:scale(1.25,.75)}40%{transform:scale(.75,1.25)}50%{transform:scale(1.15,.85)}65%{transform:scale(.95,1.05)}100%{transform:none}",
"0%{transform:perspective(500px) rotateY(-180deg);opacity:0}100%{transform:none}",
"0%{transform:translateX(-120px) rotate(-360deg);opacity:0}100%{transform:none}",
"0%{transform:rotate(-40deg);transform-origin:top left;opacity:0}60%{transform:rotate(12deg)}100%{transform:none}",
"0%{transform:scale(1.5);opacity:0}30%{transform:scale(.9);opacity:1}100%{transform:scale(1)}",
"0%{transform:translateX(-20px);opacity:0}25%{transform:translateX(14px);opacity:1}50%{transform:translateX(-9px)}75%{transform:translateX(4px)}100%{transform:none}",
"0%{transform:translateY(14px);opacity:0}100%{transform:none;opacity:1}",
"0%{transform:scale(0);transform-origin:50% 100%}100%{transform:scale(1);transform-origin:50% 100%}",
"0%{filter:brightness(3);transform:translateX(-30px);opacity:0}100%{filter:none;transform:none}",
"0%{opacity:0}8%{opacity:1}12%{opacity:.1}20%{opacity:1}30%{opacity:.4}40%{opacity:1}100%{opacity:1}",
"0%{transform:translate(-5px,2px) skewX(12deg);filter:hue-rotate(120deg);opacity:0}25%{transform:translate(5px,-2px);opacity:1}50%{transform:translate(-3px,0) skewX(-8deg);filter:hue-rotate(-90deg)}100%{transform:none;filter:none}",
"0%{transform:scale(0) rotate(-10deg)}45%{transform:scale(1.3) rotate(5deg)}70%{transform:scale(.9)}100%{transform:none}",
"0%{transform:translateY(40px) rotate(10deg);opacity:0}100%{transform:none}",
"0%{transform:perspective(500px) rotateX(180deg);opacity:0}100%{transform:none}",
"0%{transform:scale(0) rotate(540deg);opacity:0}100%{transform:none}"
];
var EMS=["🔥","💖","✨","😍","🎉","⭐","💫","🌈","🍕","💥","🦋","🌸","🍑","💎","🎵","👑","🌙","😂"];
var EB=["iOS Glow","Dark Glass","White Pill","Bold Stroke","iOS Neon Bold","iOS Bold"];
function find(n){for(var i=0;i<LK.length;i++)if(LK[i][0]===n)return i;return 0}
var T=[];
LK.forEach(function(l,k){PAL.forEach(function(p,j){T.push({n:l[0],g:l[1],c:"display:inline-block;"+l[2](p[0],p[1]),a:(k*5+j*3)%60})})});
EMS.forEach(function(em,ei){EB.forEach(function(bn,bi){["b","s"].forEach(function(lay,li){
 var k=find(bn),p=PAL[ei%PAL.length];
 T.push({n:bn+" "+em,g:"Emoji BG",c:"display:inline-block;"+LK[k][2](p[0],p[1]),a:(ei*7+bi*11+li*5)%60,em:[em,lay]});
})})});

var BG="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:2.3em;font-weight:400;opacity:.4;z-index:-1;pointer-events:none;line-height:1;-webkit-text-stroke:0;text-shadow:none;letter-spacing:0;text-transform:none;font-style:normal;background:none;padding:0;border:0;box-shadow:none;border-radius:0;color:initial";
var st=document.createElement("style");
st.textContent=TF2.map(function(k,i){return "@keyframes ta"+(30+i)+"{"+k+"}"}).join("")+".tgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.tc{background:#23262f;border-radius:10px;height:84px;display:flex;align-items:center;justify-content:center;font-size:16px;overflow:hidden;border:2px solid transparent;color:#fff;text-align:center;padding:4px}.tab{flex:0 0 auto;padding:8px 12px;font-size:13px;opacity:.6;border-bottom:2px solid transparent}.tab.on{opacity:1;font-weight:700;border-color:#ff4f81}";
document.head.appendChild(st);

ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-tm2" style="height:58%"><div class="sh"><span>Templates+ <small>('+T.length+')</small></span><button onclick="sheet()">✕</button></div><div class="chips" id="t2tab" style="padding:0 14px;flex-wrap:nowrap;overflow-x:auto;margin:0 0 6px"></div><div class="sb" id="t2body"></div></div>');

var TG=["Dark iOS","Glass","Glow","Bold","Gradient","Emoji BG"],tab="Dark iOS",shown=60;
function html(t){
 var an="animation:ta"+t.a+" 1.8s infinite";
 if(t.em&&t.em[1]==="b")return '<span style="'+t.c+';position:relative;isolation:isolate;'+an+'"><b style="'+BG+'">'+t.em[0]+'</b>Night Sky</span>';
 var tx=(t.em&&t.em[1]==="s")?t.em[0]+" Night Sky "+t.em[0]:"Night Sky";
 return '<span style="'+t.c+';'+an+'">'+tx+'</span>';
}
function bt(){
 q("t2tab").innerHTML=TG.map(function(g){return '<button class="tab'+(g===tab?" on":"")+'" data-g="'+g+'">'+g+'</button>'}).join("");
 var idx=[];T.forEach(function(t,i){if(t.g===tab)idx.push(i)});
 var h='<div class="lbl" style="color:#ffd24a">'+(S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Saare captions par lagega")+' · '+idx.length+' templates</div><div class="tgrid"><button class="tc" data-i="-1">⌀ None</button>';
 idx.slice(0,shown).forEach(function(i){h+='<button class="tc" data-i="'+i+'">'+html(T[i])+'</button>'});
 h+="</div>";
 if(idx.length>shown)h+='<button class="chip" data-more="1" style="margin-top:10px;width:100%">Aur dikhao ('+(idx.length-shown)+' baaki)</button>';
 q("t2body").innerHTML=h;
}
q("t2tab").addEventListener("click",function(e){var t=e.target.closest("[data-g]");if(t){tab=t.dataset.g;shown=60;bt()}});
q("t2body").addEventListener("click",function(e){
 if(e.target.closest("[data-more]")){shown+=60;var sc=q("t2body").scrollTop;bt();q("t2body").scrollTop=sc;return}
 var b=e.target.closest(".tc");if(!b)return;
 var i=+b.dataset.i,t=i>=0?T[i]:null,a=[];
 S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});
 if(!a.length)return toast("Pehle captions banao");
 a.forEach(function(w){if(t)w.tx={c:t.c,a:t.a,em:t.em};else delete w.tx});
 render();toast(t?"Template: "+t.n:"Template hata diya");
});

var r1=window.render;
window.render=function(){
 r1();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),ln=S.lines[+p[0]],w=ln&&ln[+p[1]];
  if(!w||!w.tx||!w.tx.em)continue;
  var i=o.firstChild;
  if(w.tx.em[1]==="s"){i.textContent=w.tx.em[0]+" "+w.t+" "+w.tx.em[0]}
  else{i.style.position="relative";i.style.isolation="isolate";var s=document.createElement("b");s.textContent=w.tx.em[0];s.style.cssText=BG;i.insertBefore(s,i.firstChild)}
 }
};

var bar=document.querySelector(".bar");
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>🌟</i>Templates+";nb.onclick=function(){sheet("tm2")};
bar.insertBefore(nb,bar.children[4]||null);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="tm2")bt()};
})();
