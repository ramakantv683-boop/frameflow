(function(){
var q=function(id){return document.getElementById(id)};
var tlc=q("tlc");
if(!tlc||!window.FFTL||!FFTL.draw||typeof S==="undefined")return;
var st=document.createElement("style");
st.textContent=".tlb[data-k]{touch-action:none!important;cursor:pointer;height:20px!important;top:14px!important;line-height:20px;font-size:11px;padding:0 6px!important}.tlb[data-k].cs{outline:2px solid #fff;outline-offset:-2px;opacity:1!important}";
document.head.appendChild(st);
var drag=null,moved=false,swallow=false,selLine=-1;

function idxs(){var a=[];S.lines.forEach(function(l,i){if(l[0]&&l[0].ts!==undefined)a.push(i)});return a}
function lineOf(bar){var bs=tlc.querySelectorAll(".tlb[data-k]"),ix=idxs();for(var i=0;i<bs.length;i++)if(bs[i]===bar)return ix[i];return undefined}
function ppsNow(){var w=parseFloat(tlc.style.width)||0;return w/Math.max(.5,S.dur||1)}

tlc.addEventListener("pointerdown",function(e){
 var b=e.target.closest&&e.target.closest(".tlb[data-k]");if(!b)return;
 var li=lineOf(b);if(li===undefined)return;
 var r=b.getBoundingClientRect(),x=e.clientX-r.left,mode="mv";
 if(r.width>56){if(x<18)mode="l";else if(r.width-x<18)mode="r"}
 var L=S.lines[li],a=L[0].ts,bb=L[L.length-1].te;
 if(bb===undefined)bb=a+.5;
 drag={li:li,m:mode,x:e.clientX,a:a,b:bb,pps:ppsNow()||1,bar:b,na:a,nb:bb};
 moved=false;
 try{b.setPointerCapture(e.pointerId)}catch(z){}
},true);

tlc.addEventListener("pointermove",function(e){
 if(!drag)return;
 var dx=e.clientX-drag.x;
 if(Math.abs(dx)>5)moved=true;
 if(!moved)return;
 var dt=dx/drag.pps,tot=S.dur||1,a=drag.a,b=drag.b;
 if(drag.m==="mv"){var d=b-a,na=Math.max(0,Math.min(tot-d,a+dt));drag.na=na;drag.nb=na+d}
 else if(drag.m==="l"){drag.na=Math.max(0,Math.min(b-.3,a+dt));drag.nb=b}
 else{drag.na=a;drag.nb=Math.max(a+.3,Math.min(tot,b+dt))}
 drag.bar.style.left=(drag.na*drag.pps)+"px";
 drag.bar.style.width=Math.max(8,(drag.nb-drag.na)*drag.pps)+"px";
});

function applyMove(d){
 var L=S.lines[d.li];if(!L)return;
 var a=d.a,b=d.b,na=d.na,nb=d.nb,sc=(nb-na)/((b-a)||1);
 L.forEach(function(w){
  if(w.ts!==undefined)w.ts=na+(w.ts-a)*sc;
  if(w.te!==undefined)w.te=na+(w.te-a)*sc;
 });
 (S.emojis||[]).forEach(function(m){if(Math.abs(m.ts-a)<.08){m.ts=na;m.te=nb+.25}});
 render();
 FFTL.draw();
 if(window.FFEM)FFEM.vis();
}
function tap(li){
 var L=S.lines[li];if(!L)return;
 selLine=li;S.picked.clear();
 L.forEach(function(w,wi){S.picked.add(li+"-"+wi)});
 render();
 var a=L[0].ts;
 if(S.play)window.togglePlay();
 if(a!==undefined)seekTo(Math.max(0,Math.min(1000,(a+.02)/(S.dur||1)*1000)));
 window.sheet("txt");
 setTimeout(function(){var inp=document.querySelector('#e2l input[data-i="'+li+'"]');if(inp)inp.focus()},350);
}
function up(){
 if(!drag)return;
 var d=drag;drag=null;
 if(moved){swallow=true;selLine=d.li;applyMove(d)}
 else tap(d.li);
}
tlc.addEventListener("pointerup",up);
tlc.addEventListener("pointercancel",function(){if(drag){var b=drag.bar,a=drag.a,pp=drag.pps,bb=drag.b;drag=null;b.style.left=(a*pp)+"px";b.style.width=Math.max(8,(bb-a)*pp)+"px"}});
tlc.addEventListener("click",function(e){
 if(swallow){swallow=false;e.stopPropagation();e.preventDefault()}
},true);

setInterval(function(){
 var bs=tlc.querySelectorAll(".tlb[data-k]"),ix=idxs();
 for(var i=0;i<bs.length;i++)bs[i].classList.toggle("cs",ix[i]===selLine);
},400);
})();
