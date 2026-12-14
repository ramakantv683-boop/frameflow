(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),mw=q("mw");

/* ---------- effects data ---------- */
var MP=[["Zoom In","scale(1)","scale(1.3)"],["Zoom Out","scale(1.3)","scale(1)"],["Pan Left","scale(1.25) translateX(7%)","scale(1.25) translateX(-7%)"],["Pan Right","scale(1.25) translateX(-7%)","scale(1.25) translateX(7%)"],["Pan Up","scale(1.25) translateY(7%)","scale(1.25) translateY(-7%)"],["Pan Down","scale(1.25) translateY(-7%)","scale(1.25) translateY(7%)"],["Tilt","rotate(-3deg) scale(1.12)","rotate(3deg) scale(1.12)"],["Pulse","scale(1)","scale(1.12)"],["Spin","rotate(0) scale(1.4)","rotate(10deg) scale(1.55)"],["Float","translateY(0) scale(1.1)","translateY(-6%) scale(1.1)"],["Drift","scale(1.15) translate(-4%,3%)","scale(1.15) translate(4%,-3%)"],["Flip Y","perspective(600px) rotateY(-14deg) scale(1.15)","perspective(600px) rotateY(14deg) scale(1.15)"],["Flip X","perspective(600px) rotateX(12deg) scale(1.15)","perspective(600px) rotateX(-12deg) scale(1.15)"],["Breathe","scale(1.05) rotate(-1deg)","scale(1.2) rotate(1deg)"],["Slide Up","translateY(5%) scale(1.15)","translateY(-5%) scale(1.15)"],["Slide Down","translateY(-5%) scale(1.15)","translateY(5%) scale(1.15)"],["Skew","scale(1.1) skewX(-5deg)","scale(1.1) skewX(5deg)"]];
var TM=[["Slow","4s ease-in-out"],["Punch",".9s cubic-bezier(.3,1.6,.6,1)"]];
var OV=["Clean","Vignette","Scanlines","Light Leak","Film Grain","Snow","Rain","Sparkle","Flash","Cinema Bars","Cyan Tint","Pink Tint","Bokeh","Dust","Fire Glow","VHS"];
var GR=["","saturate(1.6) contrast(1.1)","grayscale(1) contrast(1.2)","sepia(.8)","sepia(.3) saturate(1.5) hue-rotate(-10deg)","hue-rotate(160deg) saturate(1.2)","grayscale(1) contrast(1.5) brightness(.9)","contrast(.85) brightness(1.15) saturate(.7)","brightness(1.1) saturate(1.3)","contrast(1.3) saturate(1.5)","hue-rotate(40deg) saturate(1.4)","hue-rotate(-40deg) saturate(1.4)","hue-rotate(90deg)","hue-rotate(200deg) saturate(1.3)","invert(.9) hue-rotate(180deg)","sepia(.5) hue-rotate(300deg) saturate(2)","brightness(.8) contrast(1.4)","saturate(2.2)","contrast(1.6) grayscale(.6)","brightness(1.3) contrast(.9) saturate(1.1)"];
var NM=34,TOTAL=OV.length*NM;
function anim(m){return "mv"+(m%17)+" "+TM[Math.floor(m/17)][1]+" infinite alternate"}
function grade(o,m){return GR[(m*3+o*7)%GR.length]}
function nm(e){var o=Math.floor(e/NM),m=e%NM;return OV[o]+" · "+MP[m%17][0]+" "+TM[Math.floor(m/17)][0]}
var SVG="<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='120' height='120' filter='url(#n)' opacity='.6'/></svg>";
var DOTS="radial-gradient(3px 3px at 20px 30px,#fff,transparent),radial-gradient(2px 2px at 60px 70px,#fff,transparent),radial-gradient(4px 4px at 110px 20px,#fff,transparent),radial-gradient(2px 2px at 150px 120px,#fff,transparent)";
var css="";
MP.forEach(function(p,i){css+="@keyframes mv"+i+"{from{transform:"+p[1]+"}to{transform:"+p[2]+"}}"});
css+="@keyframes fsc{to{background-position:0 60px}}@keyframes flk{from{background-position:100% 0}to{background-position:0 0}}@keyframes fgr{0%{transform:translate(0,0)}33%{transform:translate(-8px,6px)}66%{transform:translate(6px,-8px)}100%{transform:translate(0,0)}}@keyframes fsn{to{background-position:30px 150px}}@keyframes frn{to{background-position:-40px 100px}}@keyframes ftw{from{opacity:.15}to{opacity:1}}@keyframes fls{0%,70%,100%{opacity:0}75%{opacity:.55}85%{opacity:.1}90%{opacity:.4}}@keyframes fdr{from{transform:translateY(0)}to{transform:translateY(-30px)}}@keyframes fpl{from{opacity:.5}to{opacity:1}}@keyframes fvh{0%{transform:translateX(0)}50%{transform:translateX(3px)}100%{transform:translateX(-2px)}}@keyframes fdu{to{background-position:20px -180px}}";
css+=".fo{position:absolute;inset:0;pointer-events:none;overflow:hidden}"
+".o1{background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(0,0,0,.8) 100%)}"
+".o2{background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px 3px);animation:fsc 5s linear infinite}"
+".o3{background:linear-gradient(115deg,rgba(255,120,40,0) 20%,rgba(255,150,60,.6) 45%,rgba(255,60,130,.4) 60%,rgba(255,120,40,0) 80%);background-size:260% 100%;mix-blend-mode:screen;animation:flk 3s ease-in-out infinite alternate}"
+".o4{inset:-12px;background-image:url(\"data:image/svg+xml,"+encodeURIComponent(SVG)+"\");opacity:.4;mix-blend-mode:overlay;animation:fgr .4s steps(3) infinite}"
+".o5{background-image:"+DOTS+";background-size:170px 150px;animation:fsn 4s linear infinite}"
+".o6{background:repeating-linear-gradient(100deg,transparent 0 12px,rgba(200,220,255,.45) 12px 13px);background-size:40px 100px;animation:frn .45s linear infinite}"
+".o7{background-image:radial-gradient(3px 3px at 25px 35px,#ffe27a,transparent),radial-gradient(2px 2px at 75px 85px,#fff,transparent),radial-gradient(3px 3px at 120px 30px,#ffd24a,transparent),radial-gradient(2px 2px at 160px 110px,#fff,transparent);background-size:180px 140px;animation:ftw 1.4s ease-in-out infinite alternate}"
+".o8{background:#fff;animation:fls 2.4s infinite}"
+".o9{box-shadow:inset 0 46px 0 #000,inset 0 -46px 0 #000}"
+".o10{background:rgba(0,220,255,.3);mix-blend-mode:color}"
+".o11{background:rgba(255,60,160,.32);mix-blend-mode:color}"
+".o12{inset:-30px;background:radial-gradient(circle at 20% 70%,rgba(255,220,150,.5) 0 9%,transparent 10%),radial-gradient(circle at 70% 30%,rgba(255,150,200,.45) 0 12%,transparent 13%),radial-gradient(circle at 85% 80%,rgba(150,220,255,.45) 0 7%,transparent 8%),radial-gradient(circle at 40% 20%,rgba(255,255,255,.4) 0 5%,transparent 6%);filter:blur(2px);animation:fdr 4s ease-in-out infinite alternate}"
+".o13{background-image:radial-gradient(1.5px 1.5px at 20px 40px,rgba(255,255,255,.8),transparent),radial-gradient(1px 1px at 70px 90px,rgba(255,255,255,.7),transparent),radial-gradient(2px 2px at 120px 20px,rgba(255,255,255,.6),transparent);background-size:140px 200px;animation:fdu 6s linear infinite}"
+".o14{background:linear-gradient(0deg,rgba(255,90,0,.7),rgba(255,160,0,.15) 45%,transparent 60%);animation:fpl 1.1s ease-in-out infinite alternate}"
+".o15{background:linear-gradient(90deg,rgba(255,0,60,.18),transparent 7% 93%,rgba(0,200,255,.18)),repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px);animation:fvh .15s steps(2) infinite}"
+".fc{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#000;border:2px solid transparent;padding:0}.fc.on{border-color:#ff4f81}.fi{position:absolute;inset:0;background:var(--t,linear-gradient(135deg,#f6d365,#fda085 40%,#5f72bd 70%,#9b23ea));background-size:cover;background-position:center}.fc span{position:absolute;bottom:2px;left:0;right:0;font-size:8px;color:#fff;text-shadow:0 0 3px #000;text-align:center;z-index:3}.fgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}"
+".eg{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.eg button{font-size:28px;padding:6px 0}.fabb{width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.65);font-size:18px;color:#fff}"
+".tab{flex:0 0 auto;padding:8px 12px;font-size:13px;opacity:.6;border-bottom:2px solid transparent}.tab.on{opacity:1;font-weight:700;border-color:#ff4f81}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

var ov=document.createElement("div");ov.className="fo";
mw.insertAdjacentElement("afterend",ov);

var emojis={
"😀 Chehre":"😀😃😄😁😆😅😂🤣😊😇🙂😉😍🥰😘😋😛😜🤪🤩😎🥳😏😒😞😔😢😭😤😡🤯😱🤔🤗🤫😴🥺😳🙄",
"👍 Haath":"👍👎👏🙌🙏💪👌✌️🤞🤟🤘👋🤝✋🖐️☝️👆👇👉👈🫶🫰",
"❤️ Dil":"❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💯",
"🐶 Janwar":"🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦄🐝🦋🐢🐍🐙🐬🐳",
"🍕 Khana":"🍕🍔🍟🌭🍿🍩🍪🎂🍰🍫🍬🍭🍎🍌🍉🍓🍒🥭☕🍺🥤",
"🚗 Safar":"🚗🚕🚌🏍️🚲✈️🚀🚁⛵🏝️🌋🏔️🌅🌃🏠🏰",
"🎉 Masti":"⚽🏏🏀🎮🎬🎤🎧🎵🎶🎉🎊🎁🏆🥇🔥✨⭐🌟💥💫🌈☀️🌙⚡❄️💧🌸🌹",
"✅ Nishaan":"✅❌⚠️❓❗💬💭🔔📌🔗📷📱💻⏰💰👑💎"
};

ed.insertAdjacentHTML("beforeend",
'<div class="sheet" id="sh-fx2" style="height:60%"><div class="sh"><span>Effects <small>('+TOTAL+')</small></span><button onclick="sheet()">✕</button></div><div class="chips" id="otab" style="padding:0 14px;flex-wrap:nowrap;overflow-x:auto;margin:0 0 6px"></div><div class="sb" id="fbody"></div></div>'+
'<div class="sheet" id="sh-ems" style="height:58%"><div class="sh"><span>Emoji / GIF</span><button onclick="sheet()">✕</button></div><div class="chips" id="etab" style="padding:0 14px;flex-wrap:nowrap;overflow-x:auto;margin:0 0 6px"></div><div class="sb" id="ebody"></div></div>');
q("sw").style.position="relative";
q("sw").insertAdjacentHTML("beforeend",'<div style="position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:8px;z-index:6"><button class="fabb" id="fdel">🗑</button><button class="fabb" id="fdup">⧉</button></div>');

/* ---------- effects panel ---------- */
var ot=0,cur=-1;
function thumb(){
 if(S.hasVid){try{var c=document.createElement("canvas");c.width=120;c.height=120;var x=c.getContext("2d"),v=q("vid"),vw=v.videoWidth,vh=v.videoHeight;if(vw){var s=Math.min(vw,vh);x.drawImage(v,(vw-s)/2,(vh-s)/2,s,s,0,0,120,120);return c.toDataURL("image/jpeg",.7)}}catch(e){}}
 return S.img||"";
}
function bfx(){
 q("otab").innerHTML=OV.map(function(n,i){return '<button class="tab'+(i===ot?" on":"")+'" data-o="'+i+'">'+n+'</button>'}).join("");
 var h='<div class="fgrid"><button class="fc" data-e="-1" style="background:#23262f;color:#fff;font-size:13px">⌀ None</button>';
 for(var m=0;m<NM;m++){
  var e=ot*NM+m;
  h+='<button class="fc'+(cur===e?" on":"")+'" data-e="'+e+'"><div class="fi" style="animation:'+anim(m)+';filter:'+grade(ot,m)+'"></div><div class="fo o'+ot+'"></div><span>'+MP[m%17][0]+" "+TM[Math.floor(m/17)][0]+'</span></button>';
 }
 q("fbody").innerHTML=h+"</div>";
 var t=thumb();if(t)q("fbody").style.setProperty("--t","url("+t+")");else q("fbody").style.removeProperty("--t");
}
q("otab").addEventListener("click",function(e){var t=e.target.closest("[data-o]");if(t){ot=+t.dataset.o;bfx()}});
q("fbody").addEventListener("click",function(ev){
 var b=ev.target.closest(".fc");if(!b)return;
 var e=+b.dataset.e;cur=e;
 if(e<0){mw.style.animation="none";mw.style.filter="";ov.className="fo";toast("Effect hata diya")}
 else{var o=Math.floor(e/NM),m=e%NM;mw.style.animation=anim(m);mw.style.filter=grade(o,m);ov.className="fo o"+o;toast("Effect: "+nm(e))}
 [].forEach.call(q("fbody").querySelectorAll(".fc"),function(x){x.classList.toggle("on",x===b)});
});

/* ---------- emoji / gif ---------- */
var et="Emoji",ec=Object.keys(emojis)[0];
function addEmoji(em){
 var add=document.querySelector("#lb [data-act='addtxt']");
 if(!add)return toast("Layers panel taiyaar nahi hua");
 add.click();
 var t=document.querySelector("#lb input[data-k='text']");
 if(t){t.value=em;t.dispatchEvent(new Event("input",{bubbles:true}));
  var s=document.querySelector("#lb input[data-k='size']");if(s){s.value=64;s.dispatchEvent(new Event("input",{bubbles:true}))}}
 toast("Emoji jud gaya. Video par ungli se hilao");
}
function bem(){
 q("etab").innerHTML=["Emoji","GIF"].map(function(n){return '<button class="tab'+(n===et?" on":"")+'" data-t="'+n+'">'+n+'</button>'}).join("");
 if(et==="Emoji"){
  var h='<div class="chips">'+Object.keys(emojis).map(function(k){return '<button class="chip'+(k===ec?" on":"")+'" data-c="'+k+'">'+k+'</button>'}).join("")+'</div><div class="eg">';
  Array.from(emojis[ec].replace(/\uFE0F/g,"").match(/\p{Extended_Pictographic}/gu)||[]).forEach(function(x){h+='<button data-em="'+x+'">'+x+'</button>'});
  q("ebody").innerHTML=h+"</div>";
 }else{
  q("ebody").innerHTML='<label class="file">🎞️ GIF ya sticker chuno (phone se)<input type="file" accept="image/gif,image/png,image/webp" hidden id="gfin"></label><div class="lbl">GIF chalti hui layer ban jati hai. Ungli se hilao, size aur ghumana Layers/PiP mein milega. Online GIF library ke liye alag key chahiye, wo baad mein jodenge.</div>';
  q("gfin").onchange=function(){
   var f=this.files[0];if(!f)return;
   var inp=document.querySelector("#lb input[data-add='img']");
   if(!inp)return toast("Layers panel taiyaar nahi hua");
   var dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;
   inp.dispatchEvent(new Event("change",{bubbles:true}));
  };
 }
}
q("etab").addEventListener("click",function(e){var t=e.target.closest("[data-t]");if(t){et=t.dataset.t;bem()}});
q("ebody").addEventListener("click",function(e){
 var c=e.target.closest("[data-c]");if(c){ec=c.dataset.c;bem();return}
 var m=e.target.closest("[data-em]");if(m)addEmoji(m.dataset.em);
});

/* ---------- delete / duplicate ---------- */
q("fdel").onclick=function(){
 if(S.picked.size){var b=document.querySelector("#lb [data-act='cdel']");if(b)b.click();return}
 var d=document.querySelector("#lb [data-act='del']");
 if(d)d.click();else toast("Pehle caption shabd ya layer select karo");
};
q("fdup").onclick=function(){
 if(S.picked.size){var b=document.querySelector("#lb [data-act='cdup']");if(b)b.click();return}
 var d=document.querySelector("#lb [data-act='dup']");
 if(d)d.click();else toast("Pehle caption shabd ya layer select karo");
};

/* ---------- toolbar ---------- */
var bar=document.querySelector(".bar");
[].forEach.call(bar.querySelectorAll("button"),function(b){var t=b.textContent;if(t.indexOf("Effects")>-1&&t.indexOf("FX")<0)b.style.display="none"});
function tb(ic,t,n){var b=document.createElement("button");b.className="hot";b.innerHTML="<i>"+ic+"</i>"+t;b.onclick=function(){sheet(n)};return b}
var ref=bar.children[4]||null;
bar.insertBefore(tb("🎞️","FX "+TOTAL,"fx2"),ref);
bar.insertBefore(tb("😀","Emoji/GIF","ems"),ref);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="fx2")bfx();if(n==="ems")bem()};
setTimeout(function(){sh0("lay");sh0()},500);
})();
