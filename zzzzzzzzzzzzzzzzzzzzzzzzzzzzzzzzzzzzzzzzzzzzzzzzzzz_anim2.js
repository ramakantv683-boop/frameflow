(function(){
var q=function(id){return document.getElementById(id)};
var P=document.querySelector('#txpg .pg[data-p="anim"]');
if(!P||typeof S==="undefined")return;

var AN=["Pop","Slide Up","Fade","Zoom","Bounce","Flip X","Blur In","Shake","Spin","Drop","Slide L","Slide R","Flip Y","Rotate Pop","Spacing","Skew","Scale Y","Scale X","Wipe R","Wipe Down","Glitch","Float","Pulse","Swing","3D In","Zoom Out","Flicker","Rise","Spin Small","Bright","Spring","Jelly","Overshoot","Open Centre","Circle Reveal","Diamond","Blur Up","Blur Down","Flip Down","Drop Bounce","Spin In","Stretch","Squash","Glow In","Wobble","Rubber","Flip Card","Roll In","Swing Corner","Settle","Shake In","Rise Soft","Grow Up","Bright Slide","Neon Flicker","Glitch In","Pop Rotate","Fall Rotate","Flip X Down","Spin Pop"];
var NEW=[],KFS="";
function add(c,n,kf){var k=60+NEW.length;NEW.push({k:k,c:c,n:n});KFS+="@keyframes ta"+k+"{"+kf+"}"}
var D=[["→",1,0],["←",-1,0],["↓",0,1],["↑",0,-1],["↘",1,1],["↙",-1,1],["↗",1,-1],["↖",-1,-1]];

D.forEach(function(d){[24,60,120].forEach(function(m){[0,10].forEach(function(b){
 add("Slide","Slide "+d[0]+" "+m+(b?" blur":""),"0%{transform:translate("+d[1]*m+"px,"+d[2]*m+"px);opacity:0;filter:blur("+b+"px)}100%{transform:none;opacity:1;filter:blur(0)}");
})})});
[0,.3,1.6,3].forEach(function(s){[0,-25,25,-90,90,180,-180,360].forEach(function(r){
 add("Scale","Scale "+s+(r?" ↻"+r:""),"0%{transform:scale("+s+") rotate("+r+"deg);opacity:0}100%{transform:none;opacity:1}");
})});
var RV=[["inset(0 100% 0 0)","L→R"],["inset(0 0 0 100%)","R→L"],["inset(0 0 100% 0)","T→B"],["inset(100% 0 0 0)","B→T"],["inset(0 50% 0 50%)","Centre H"],["inset(50% 0 50% 0)","Centre V"],["circle(0% at 50% 50%)","Circle"],["circle(0% at 0% 0%)","Circle TL"],["circle(0% at 100% 0%)","Circle TR"],["circle(0% at 0% 100%)","Circle BL"],["circle(0% at 100% 100%)","Circle BR"]];
var PRE=[["","Plain"],["translateY(14px)","Rise"],["scale(.8)","Zoom"]];
RV.forEach(function(r){PRE.forEach(function(p){
 var fin=r[0].indexOf("circle")===0?r[0].replace("0%","220%"):"inset(-60px)";
 add("Reveal","Reveal "+r[1]+" "+p[1],"0%{clip-path:"+r[0]+(p[0]?";transform:"+p[0]:"")+"}100%{clip-path:"+fin+";transform:none}");
})});
["X","Y"].forEach(function(ax){[-90,90,-180,180,-270,270].forEach(function(a){[1,.6].forEach(function(s){
 add("3D","Flip "+ax+" "+a+(s<1?" zoom":""),"0%{transform:perspective(500px) rotate"+ax+"("+a+"deg) scale("+s+");opacity:0}100%{transform:none;opacity:1}");
})})});
[90,-90,180,-180].forEach(function(a){[1,.6].forEach(function(s){
 add("3D","Tilt "+a+(s<1?" zoom":""),"0%{transform:perspective(500px) rotate3d(1,1,0,"+a+"deg) scale("+s+");opacity:0}100%{transform:none;opacity:1}");
})});
[-120,-60,60,120].forEach(function(y){[["Soft",.2],["Hard",.35],["Elastic",.5]].forEach(function(t){
 add("Bounce","Bounce "+(y<0?"↓":"↑")+Math.abs(y)+" "+t[0],"0%{transform:translateY("+y+"px);opacity:0}35%{transform:translateY(0);opacity:1}55%{transform:translateY("+(y*t[1]*.5)+"px)}72%{transform:translateY(0)}86%{transform:translateY("+(y*t[1]*.2)+"px)}100%{transform:none}");
})});
[4,10,20,40].forEach(function(sp){[0,6].forEach(function(b){
 add("Spacing","Space "+sp+(b?" blur":""),"0%{letter-spacing:"+sp+"px;opacity:0;filter:blur("+b+"px)}100%{letter-spacing:normal;opacity:1;filter:blur(0)}");
})});
[-6,-10].forEach(function(sp){add("Spacing","Tight "+Math.abs(sp),"0%{letter-spacing:"+sp+"px;opacity:0;transform:scale(1.3)}100%{letter-spacing:normal;opacity:1;transform:none}")});
[-60,-30,30,60].forEach(function(k){[-60,60].forEach(function(x){
 add("Skew","Skew X "+k+" "+(x<0?"←":"→"),"0%{transform:skewX("+k+"deg) translateX("+x+"px);opacity:0}100%{transform:none;opacity:1}");
})});
[-40,40].forEach(function(k){[-40,40].forEach(function(y){
 add("Skew","Skew Y "+k+" "+(y<0?"↑":"↓"),"0%{transform:skewY("+k+"deg) translateY("+y+"px);opacity:0}100%{transform:none;opacity:1}");
})});
[180,-180,360,-360,720,-720,1080,-1080].forEach(function(r){[0,.5].forEach(function(s){
 add("Spin","Spin "+r+(s?" half":" grow"),"0%{transform:rotate("+r+"deg) scale("+s+");opacity:0}100%{transform:none;opacity:1}");
})});
function gl(n,h){var s="";for(var i=0;i<=n;i++){var p=Math.round(i/n*100),e=i===n;s+=p+"%{transform:"+(e?"none":"translate("+((i%2?1:-1)*(4+i))+"px,"+((i%3?-1:1)*2)+"px) skewX("+(i%2?8:-8)+"deg)")+";filter:"+(e?"none":"hue-rotate("+(h*(i%2?1:-1))+"deg)")+";opacity:"+(e?1:(i%2?.55:1))+"}"}return s}
[2,3,4,6].forEach(function(n){[60,120,200].forEach(function(h){add("Glitch","Glitch "+n+"/"+h,gl(n,h))})});
[1.15,1.35,1.6,1.9].forEach(function(a){[0,.5].forEach(function(s0){[0,12,-12].forEach(function(r){
 add("Spring","Spring "+a+(s0?" half":"")+(r?" ↻"+r:""),"0%{transform:scale("+s0+") rotate("+r+"deg);opacity:0}45%{transform:scale("+a+") rotate("+(-r*.3)+"deg);opacity:1}65%{transform:scale(.92)}82%{transform:scale(1.04)}100%{transform:none}");
})})});
[8,16,30].forEach(function(b){[.6,1.4,2.2].forEach(function(s){[0,30].forEach(function(y){
 add("Blur","Blur "+b+" ×"+s+(y?" ↑":""),"0%{transform:translateY("+y+"px) scale("+s+");filter:blur("+b+"px);opacity:0}100%{transform:none;filter:blur(0);opacity:1}");
})})});
[[0,1],[.2,1],[2,1],[4,1],[1,0],[1,.2],[1,2],[1,4],[0,0],[2,.5],[.5,2],[3,.3],[.3,3]].forEach(function(s){
 add("Stretch","Stretch "+s[0]+"×"+s[1],"0%{transform:scale("+s[0]+","+s[1]+");opacity:0}100%{transform:none;opacity:1}");
});
[["0% 0%","TL"],["100% 0%","TR"],["0% 100%","BL"],["100% 100%","BR"],["0% 50%","L"],["100% 50%","R"],["50% 0%","T"],["50% 100%","B"]].forEach(function(o){[-90,-45,45,90].forEach(function(a){
 add("Pivot","Pivot "+o[1]+" "+a,"0%{transform-origin:"+o[0]+";transform:rotate("+a+"deg);opacity:0}100%{transform-origin:"+o[0]+";transform:none;opacity:1}");
})});
[2,4,8].forEach(function(b){[.8,1,1.3].forEach(function(s){[0,20].forEach(function(y){
 add("Flash","Flash "+b+" ×"+s+(y?" ↑":""),"0%{filter:brightness("+b+");transform:translateY("+y+"px) scale("+s+");opacity:0}100%{filter:none;transform:none;opacity:1}");
})})});
var seed=12345;function rnd(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}
for(var i=0;i<340;i++){
 var x=Math.round((rnd()-.5)*300),y=Math.round((rnd()-.5)*240),s=(.3+rnd()*1.9).toFixed(2),r=Math.round((rnd()-.5)*360),b=Math.round(rnd()*14),sk=Math.round((rnd()-.5)*50),mid=rnd()<.5;
 var kf="0%{transform:translate("+x+"px,"+y+"px) scale("+s+") rotate("+r+"deg) skewX("+sk+"deg);opacity:0;filter:blur("+b+"px)}";
 if(mid)kf+="55%{transform:translate("+Math.round(-x*.12)+"px,"+Math.round(-y*.12)+"px) scale("+(1+rnd()*.25).toFixed(2)+") rotate("+Math.round(-r*.1)+"deg);opacity:1;filter:blur(0)}";
 kf+="100%{transform:none;opacity:1;filter:blur(0)}";
 add("Mix","Mix "+String(i+1).padStart(3,"0"),kf);
}

var LP=[];
function ladd(n,kf){var k=800+LP.length;LP.push([k,n]);KFS+="@keyframes ta"+k+"{"+kf+"}"}
D.forEach(function(d){[6,14].forEach(function(m){ladd("Float "+d[0]+" "+m,"0%,100%{transform:translate(0,0)}50%{transform:translate("+d[1]*m+"px,"+d[2]*m+"px)}")})});
[1.05,1.1,1.2,1.35].forEach(function(s){ladd("Pulse "+s,"0%,100%{transform:scale(1)}50%{transform:scale("+s+")}")});
[3,6,10,15].forEach(function(a){ladd("Wobble "+a,"0%,100%{transform:rotate("+(-a)+"deg)}50%{transform:rotate("+a+"deg)}")});
[6,12,20].forEach(function(a){ladd("Sway "+a,"0%,100%{transform:skewX("+(-a)+"deg)}50%{transform:skewX("+a+"deg)}")});
[3,6,10].forEach(function(a){ladd("Shake "+a,"0%,100%{transform:translateX(0)}25%{transform:translateX("+(-a)+"px)}75%{transform:translateX("+a+"px)}")});
ladd("Spin","from{transform:rotate(0)}to{transform:rotate(360deg)}");
[.2,.5].forEach(function(o){ladd("Blink "+o,"0%,100%{opacity:1}50%{opacity:"+o+"}")});
ladd("Heartbeat","0%,100%{transform:scale(1)}14%{transform:scale(1.2)}28%{transform:scale(1)}42%{transform:scale(1.15)}70%{transform:scale(1)}");
ladd("Hue cycle","from{filter:hue-rotate(0)}to{filter:hue-rotate(360deg)}");
ladd("Glow pulse","0%,100%{filter:brightness(1)}50%{filter:brightness(1.8)}");
ladd("Rubber","0%,100%{transform:scale(1,1)}30%{transform:scale(1.25,.8)}60%{transform:scale(.85,1.15)}");
var OLD=[7,21,22,23,26,44].map(function(k){return[k,AN[k]]});
var LOOPL=OLD.concat(LP);

var st=document.createElement("style");st.textContent=KFS;document.head.appendChild(st);

var CATS=["All","Basic","Slide","Scale","Reveal","3D","Bounce","Spacing","Skew","Spin","Glitch","Spring","Blur","Stretch","Pivot","Flash","Mix"];
var at="in",cat="All",pageN=1,PER=40,pt=null;
function tw(){var a=[];S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});return a}
function items(){
 if(at==="loop")return LOOPL;
 var a=[];
 if(cat==="All"||cat==="Basic")AN.forEach(function(n,i){a.push([i,n])});
 NEW.forEach(function(x){if(cat==="All"||cat===x.c)a.push([x.k,x.n])});
 return a;
}
function render2(){
 var ws=tw(),curK=ws.length&&ws[0].an?ws[0].an[at]:undefined;
 var h='<div id="an2"><div class="lbl" style="color:#ffd24a">'+(S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Kuch select nahi: saare captions par lagega")+'</div>';
 h+='<div class="chips">'+[["in","IN"],["out","OUT"],["loop","LOOP"]].map(function(x){return '<button type="button" class="chip'+(at===x[0]?" on":"")+'" data-t2="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>';
 if(at!=="loop")h+='<div class="chips" style="flex-wrap:nowrap;overflow-x:auto">'+CATS.map(function(c){return '<button type="button" class="chip'+(c===cat?" on":"")+'" data-c2="'+c+'" style="flex:none">'+c+'</button>'}).join("")+'</div>';
 var it=items();
 h+='<div class="lbl">'+it.length+' animation · dabane par video us shabd par chalke dikhata hai</div><div class="ang"><button type="button" class="anc'+(curK===undefined?" on":"")+'" data-a2="-1"><span>⌀</span>None</button>';
 it.slice(0,pageN*PER).forEach(function(x){h+='<button type="button" class="anc'+(curK===x[0]?" on":"")+'" data-a2="'+x[0]+'"><span style="animation:ta'+x[0]+' 1.5s infinite">Aa</span>'+x[1]+'</button>'});
 h+='</div>';
 if(it.length>pageN*PER)h+='<button type="button" class="chip" data-m2="1" style="margin-top:10px;width:100%">Aur dikhao ('+(it.length-pageN*PER)+' baaki)</button>';
 P.innerHTML=h+'<div class="lbl">IN: shabd aate waqt. OUT: jaate waqt. LOOP: bolte waqt chalta rehta hai. Export mein abhi sirf IN aati hai.</div></div>';
}
function prev(w){
 if(!w||w.ts===undefined)return;
 var t=Math.max(0,w.ts-.1);
 seekTo(Math.min(1000,t/(S.dur||1)*1000));
 if(!S.play)window.togglePlay();
 clearTimeout(pt);
 pt=setTimeout(function(){if(S.play)window.togglePlay()},((w.te||w.ts+.8)-t+.9)*1000);
}
function apply(k){
 var ws=tw();if(!ws.length)return toast("Pehle captions banao");
 ws.forEach(function(w){var a=w.an||{};if(k<0)delete a[at];else a[at]=k;w.an=a});
 render();render2();
 if(k>=0)prev(ws[0]);
}
P.addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var d=b.dataset;
 if(d.t2){at=d.t2;pageN=1;render2();return}
 if(d.c2){cat=d.c2;pageN=1;render2();return}
 if(d.m2){pageN++;var sc=P.parentNode.scrollTop;render2();P.parentNode.scrollTop=sc;return}
 if(d.a2!==undefined)apply(+d.a2);
});
var busy2=false;
new MutationObserver(function(){
 if(busy2)return;
 if(!P.querySelector("#an2")){busy2=true;render2();busy2=false}
}).observe(P,{childList:true});
})();
