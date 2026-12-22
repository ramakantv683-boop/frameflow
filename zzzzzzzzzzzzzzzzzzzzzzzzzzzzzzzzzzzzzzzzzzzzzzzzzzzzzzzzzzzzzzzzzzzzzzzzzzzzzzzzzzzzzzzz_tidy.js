(function(){
var $=function(i){return document.getElementById(i)};

/* ---------- 1. Home se PRO hatana ---------- */
var pill=null,miss=0;
function ownText(e){var s="";e.childNodes.forEach(function(n){if(n.nodeType===3)s+=n.textContent});return s.trim()}
function hidePro(){
 var h=$("home");if(!h)return;
 if(pill){
  if(pill.isConnected){if(pill.style.display!=="none")pill.style.setProperty("display","none","important");return}
  pill=null;
 }
 if(miss>30||!h.classList.contains("on"))return;
 var all=h.querySelectorAll("*"),el=null;
 for(var i=0;i<all.length;i++){if(/^pro$/i.test(ownText(all[i]))){el=all[i];break}}
 if(!el){miss++;return}
 var r=el.getBoundingClientRect();if(!r.width){miss++;return}
 var best=el,p=el,maxW=window.innerWidth*0.45;
 for(var k=0;k<4;k++){
  p=p.parentElement;
  if(!p||p===h)break;
  var q=p.getBoundingClientRect();
  if(q.width>maxW||q.height>72)break;
  best=p;
 }
 pill=best;
 pill.style.setProperty("display","none","important");
}
setInterval(hidePro,500);

/* ---------- 2. Cool mode (phone garam hone par) ---------- */
var KEY="ff_cool",on=true;
try{if(localStorage.getItem(KEY)==="0")on=false}catch(e){}
var cs=document.createElement("style");cs.id="ffcool";document.head.appendChild(cs);
var U="var(--u,3px)";
var CSS="*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}"+
".sheet{box-shadow:none!important}"+
".fft{text-shadow:calc("+U+"*.4) calc("+U+"*.4) 0 #000,calc("+U+"*-.4) calc("+U+"*.4) 0 #000,calc("+U+"*.4) calc("+U+"*-.4) 0 #000,calc("+U+"*-.4) calc("+U+"*-.4) 0 #000!important}";
function apply(){cs.textContent=on?CSS:""}
apply();

var oraf=window.requestAnimationFrame.bind(window),nid=1,canc={};
window.requestAnimationFrame=function(cb){
 var id=nid++,born=performance.now();
 (function go(){
  oraf(function(t){
   if(canc[id]){delete canc[id];return}
   if(on&&performance.now()-born<28){go();return}
   cb(t);
  });
 })();
 return id;
};
window.cancelAnimationFrame=function(id){canc[id]=1};

var wn=0;
(function wait(){
 var cd=document.querySelector("#ffapi .cd");
 if(cd){try{ui(cd)}catch(e){}return}
 if(++wn<100)setTimeout(wait,100);
})();
function ui(cd){
 var rows=cd.querySelectorAll(".rw"),last=rows[rows.length-1];
 var sec=document.createElement("div");
 var lb=document.createElement("div");lb.className="sm";lb.textContent="Cool mode (phone garam ho to ON rakho)";
 var rw=document.createElement("div");rw.className="rw";
 var bOn=document.createElement("button"),bOff=document.createElement("button");
 bOn.textContent="Cool ON";bOff.textContent="Normal";
 function paint(){bOn.className=on?"pk":"";bOff.className=on?"":"pk"}
 bOn.onclick=function(){on=true;try{localStorage.setItem(KEY,"1")}catch(e){}apply();paint()};
 bOff.onclick=function(){on=false;try{localStorage.setItem(KEY,"0")}catch(e){}apply();paint()};
 paint();
 rw.appendChild(bOn);rw.appendChild(bOff);
 sec.appendChild(lb);sec.appendChild(rw);
 cd.insertBefore(sec,last);
}
})();
