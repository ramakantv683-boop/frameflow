(function(){
var $=function(i){return document.getElementById(i)};
var wn=0;
(function wait(){
 if(window.FFC&&window.FFTX&&window.FFTX.h&&$("ffcb")){try{init()}catch(e){}return}
 if(++wn<200)setTimeout(wait,100);
})();

function init(){
var FE=[["Smooth","cubic-bezier(.22,.8,.3,1)"],["Snap","cubic-bezier(.7,0,.2,1)"],["Soft","ease-in-out"],["Spring","cubic-bezier(.34,1.56,.64,1)"],["Linear","linear"]];
var FW=[FE[0],FE[1],FE[2],["Sharp","cubic-bezier(.9,0,.1,1)"],FE[4]];
var SP3=[["Fast",.35],["Normal",.6],["Slow",1]];
var SP2=[["Fast",.35],["Slow",.9]];
var DV=[["From Left",-1,0],["From Right",1,0],["From Top",0,-1],["From Bottom",0,1],["From Top Left",-1,-1],["From Top Right",1,-1],["From Bottom Left",-1,1],["From Bottom Right",1,1]];
var A=[];
function add(c,s,k,d,e,l){A.push({id:"a"+A.length,c:c,s:s,n:c+" · "+s,k:k,d:d,e:e,l:!!l,q:(c+" "+s).toLowerCase()})}
function ins(t,r,b,l){return "inset("+[t,r,b,l].join(" ")+")"}
var END=ins("-30%","-10%","-30%","-10%");

/* Wipe */
var WS=[
["Left",ins("-30%","110%","-30%","-10%"),END],
["Right",ins("-30%","-10%","-30%","110%"),END],
["Top",ins("-30%","-10%","130%","-10%"),END],
["Bottom",ins("130%","-10%","-30%","-10%"),END],
["Top Left","polygon(0 0,0 0,0 0)","polygon(0 0,260% 0,0 260%)"],
["Top Right","polygon(100% 0,100% 0,100% 0)","polygon(100% 0,-160% 0,100% 260%)"],
["Bottom Left","polygon(0 100%,0 100%,0 100%)","polygon(0 100%,260% 100%,0 -160%)"],
["Bottom Right","polygon(100% 100%,100% 100%,100% 100%)","polygon(100% 100%,-160% 100%,100% -160%)"],
["Centre Wide",ins("-30%","60%","-30%","60%"),END],
["Centre Tall",ins("60%","-10%","60%","-10%"),END],
["Circle","circle(0% at 50% 50%)","circle(100% at 50% 50%)"],
["Diamond","polygon(50% 50%,50% 50%,50% 50%,50% 50%)","polygon(50% -80%,180% 50%,50% 180%,-80% 50%)"]];
WS.forEach(function(w){FW.forEach(function(f){SP3.forEach(function(s){
 add("Wipe",w[0]+" · "+f[0]+" · "+s[0],"from{clip-path:"+w[1]+"}to{clip-path:"+w[2]+"}",s[1],f[1]);
})})});

/* Slide */
DV.forEach(function(d){[["Short",25],["Medium",60],["Far",120],["Off-screen",300]].forEach(function(ds){FE.forEach(function(f){SP2.forEach(function(s){
 add("Slide",d[0]+" · "+ds[0]+" · "+f[0]+" · "+s[0],"from{transform:translate("+(d[1]*ds[1])+"%,"+(d[2]*ds[1])+"%)"+(ds[1]<=60?";opacity:0":"")+"}to{transform:none;opacity:1}",s[1],f[1]);
})})})});

/* Zoom */
[["From Zero",0],["Small",.3],["Slightly Small",.6],["Slightly Big",1.5],["Big",2.5],["Huge",4]].forEach(function(z){[["Fade",1],["No Fade",0]].forEach(function(fd){FE.forEach(function(f){SP3.forEach(function(s){
 add("Zoom",z[0]+" · "+fd[0]+" · "+f[0]+" · "+s[0],"from{transform:scale("+z[1]+");opacity:"+(fd[1]?0:1)+"}to{transform:none;opacity:1}",s[1],f[1]);
})})})});

/* Blur */
[4,10,20,40].forEach(function(r){[["Still",""],["Zoom In","scale(.7)"],["Zoom Out","scale(1.4)"],["Rise","translateY(40%)"],["Drop","translateY(-40%)"]].forEach(function(m){FW.forEach(function(f){SP2.forEach(function(s){
 add("Blur","Blur "+r+" · "+m[0]+" · "+f[0]+" · "+s[0],"from{filter:blur("+r+"px);opacity:0"+(m[1]?";transform:"+m[1]:"")+"}to{filter:blur(0px);opacity:1;transform:none}",s[1],f[1]);
})})})});

/* Rotate */
[-360,-180,-90,-45,-15,15,45,90,180,360].forEach(function(a){[["From Zero",0],["Half",.5],["Same",1]].forEach(function(sc){FE.forEach(function(f){
 add("Rotate","Spin "+a+"° · "+sc[0]+" · "+f[0],"from{transform:rotate("+a+"deg) scale("+sc[1]+");opacity:0}to{transform:none;opacity:1}",.7,f[1]);
})})});

/* Flip */
["X","Y"].forEach(function(ax){[45,90,180,270].forEach(function(a){FE.forEach(function(f){SP2.forEach(function(s){
 add("Flip","Flip "+ax+" "+a+"° · "+f[0]+" · "+s[0],"from{transform:perspective(500px) rotate"+ax+"("+a+"deg);opacity:0}to{transform:perspective(500px) rotate"+ax+"(0deg);opacity:1}",s[1],f[1]);
})})})});

/* Bounce */
DV.forEach(function(d){[["Light",12],["Medium",25],["Heavy",45]].forEach(function(it){[["Fast",.5],["Normal",.8],["Slow",1.2]].forEach(function(s){
 var x=d[1],y=d[2],p=it[1];
 add("Bounce",d[0]+" · "+it[0]+" · "+s[0],
  "0%{transform:translate("+(x*100)+"%,"+(y*100)+"%);opacity:0}55%{transform:translate("+(-x*p)+"%,"+(-y*p)+"%);opacity:1}75%{transform:translate("+(x*p/2)+"%,"+(y*p/2)+"%)}90%{transform:translate("+(-x*p/4)+"%,"+(-y*p/4)+"%)}100%{transform:none;opacity:1}",s[1],"ease-out");
})})});

/* Skew */
[-60,-35,-20,-10,10,20,35,60].forEach(function(a){["X","Y"].forEach(function(ax){FE.forEach(function(f){SP2.forEach(function(s){
 add("Skew","Skew "+ax+" "+a+"° · "+f[0]+" · "+s[0],"from{transform:skew"+ax+"("+a+"deg);opacity:0}to{transform:none;opacity:1}",s[1],f[1]);
})})})});

/* Colour Grading */
[["Warm Glow","sepia(.7) saturate(2) hue-rotate(-15deg) brightness(1.3)"],["Cool Breeze","saturate(1.6) hue-rotate(160deg) brightness(1.2)"],["Teal Orange","hue-rotate(150deg) saturate(2.2) contrast(1.3)"],["Sepia","sepia(1) brightness(1.4)"],["Noir Reveal","grayscale(1) contrast(2) brightness(.3)"],["Vintage","sepia(.5) contrast(.8) brightness(1.3) saturate(.6)"],["Neon Night","saturate(4) contrast(1.6) hue-rotate(280deg)"],["Pastel","saturate(.4) brightness(1.8)"],["Cyber","hue-rotate(200deg) saturate(3) contrast(1.4)"],["Golden Hour","sepia(.8) saturate(2.4) hue-rotate(-30deg) brightness(1.2)"],["Moonlight","grayscale(.6) hue-rotate(190deg) brightness(.6)"],["Sunset","hue-rotate(-40deg) saturate(3) brightness(1.1)"],["Ocean","hue-rotate(170deg) saturate(2.5)"],["Forest","hue-rotate(80deg) saturate(2.2) brightness(.9)"],["Candy","hue-rotate(300deg) saturate(3) brightness(1.3)"],["Matrix","hue-rotate(90deg) saturate(4) contrast(1.5) brightness(.8)"],["Overexposed","brightness(4) contrast(.5)"],["Underexposed","brightness(.1) contrast(2)"],["Invert Flash","invert(1)"],["Inverted Hue","invert(1) hue-rotate(180deg)"],["High Contrast","contrast(4)"],["Faded Film","grayscale(.5) contrast(.6) brightness(1.5)"],["Rose","hue-rotate(320deg) saturate(2.5) brightness(1.2)"],["Lime Burst","hue-rotate(60deg) saturate(5) contrast(1.4)"]].forEach(function(g){FW.forEach(function(f){SP3.forEach(function(s){
 add("Colour Grading",g[0]+" · "+f[0]+" · "+s[0],"from{filter:"+g[1]+";opacity:0}to{filter:none;opacity:1}",s[1],f[1]);
})})});

/* Colourful */
[30,60,90,120,150,180,210,240,270,300,330,360].forEach(function(a){[["Soft",1.5],["Rich",2.5],["Wild",4]].forEach(function(sa){SP2.forEach(function(s){
 add("Colourful","Rainbow "+a+"° "+sa[0]+" · "+s[0],"from{filter:hue-rotate("+a+"deg) saturate("+sa[1]+");opacity:0}to{filter:none;opacity:1}",s[1],FE[0][1]);
})})});
[.8,1.2,2,3,5,8].forEach(function(p){[["Soft",1.5],["Rich",2.5],["Wild",4]].forEach(function(sa){
 add("Colourful","Colour Cycle "+sa[0]+" · "+p+"s","0%{filter:hue-rotate(0deg) saturate("+sa[1]+")}100%{filter:hue-rotate(360deg) saturate("+sa[1]+")}",p,"linear",1);
 add("Colourful","Colour Swing "+sa[0]+" · "+p+"s","0%,100%{filter:hue-rotate(0deg) saturate("+sa[1]+")}50%{filter:hue-rotate(180deg) saturate("+sa[1]+")}",p,"ease-in-out",1);
})});

/* Shake & Glitch */
function shf(ax,v){return ax==="H"?"translateX("+v+"%)":ax==="V"?"translateY("+v+"%)":ax==="D"?"translate("+v+"%,"+v+"%)":"rotate("+(v*2)+"deg)"}
var PT=[["Settle",[1,-.8,.6,-.4,.25,-.1,0]],["Constant",[1,-1,1,-1,1,-1,0]],["Burst",[1,-1,.8,-.8,0,0,0]]];
[["Tiny",1],["Small",2],["Medium",4],["Big",7]].forEach(function(am){[["Horizontal","H"],["Vertical","V"],["Diagonal","D"],["Rotate","R"]].forEach(function(ax){PT.forEach(function(pt){[["Fast",.4],["Slow",.8]].forEach(function(s){
 var k="",n=pt[1].length;
 pt[1].forEach(function(m,i){k+=Math.round(i/(n-1)*100)+"%{transform:"+shf(ax[1],am[1]*m)+"}"});
 add("Shake & Glitch","Shake "+ax[0]+" "+am[0]+" · "+pt[0]+" · "+s[0],k,s[1],"linear");
})})})});
[["Red Cyan","#f00","#0ff"],["Magenta Green","#f0f","#0f0"],["Blue Yellow","#00f","#ff0"],["Orange Blue","#f80","#08f"],["Pink Teal","#f4a","#0c9"],["White Red","#fff","#f00"]].forEach(function(c){[["Small",2],["Medium",5],["Big",9]].forEach(function(o){[["Fast",.5],["Slow",.9]].forEach(function(s){
 var a=o[1];
 function f(sg){return "filter:drop-shadow("+(sg*a)+"px 0 "+c[1]+") drop-shadow("+(-sg*a)+"px 0 "+c[2]+")"}
 add("Shake & Glitch","Glitch "+c[0]+" "+o[0]+" · "+s[0],"0%{"+f(-1)+";transform:translateX(-1.5%)}25%{"+f(1)+";transform:translateX(1.5%)}50%{"+f(-1)+";transform:translateX(-1%)}75%{"+f(1)+";transform:translateX(.8%)}100%{filter:none;transform:none}",s[1],"steps(1,end)");
})})});

/* Loop */
[["3%",3],["6%",6],["10%",10],["18%",18],["30%",30]].forEach(function(am){[.4,.6,.9,1.4].forEach(function(p){
 var a=am[1];
 add("Loop","Beat "+am[0]+" · "+p+"s","0%,100%{transform:scale(1)}50%{transform:scale("+(1+a/100)+")}",p,"ease-in-out",1);
 add("Loop","Float "+am[0]+" · "+p+"s","0%,100%{transform:translateY(0)}50%{transform:translateY("+(-a*.8)+"%)}",p,"ease-in-out",1);
 add("Loop","Wobble "+am[0]+" · "+p+"s","0%,100%{transform:rotate("+(-a/4)+"deg)}50%{transform:rotate("+(a/4)+"deg)}",p,"ease-in-out",1);
 add("Loop","Glow "+am[0]+" · "+p+"s","0%,100%{filter:brightness(1)}50%{filter:brightness("+(1+a/25)+")}",p,"ease-in-out",1);
})});

/* Tracking */
[["Squeeze",-1],["Open S",1],["Open M",2],["Open L",4],["Open XL",7],["Open XXL",12]].forEach(function(t){[["Clean",0],["Blur",1]].forEach(function(bl){FE.forEach(function(f){SP2.forEach(function(s){
 add("Tracking",t[0]+" · "+bl[0]+" · "+f[0]+" · "+s[0],"from{letter-spacing:calc(var(--u,3px)*"+t[1]+");opacity:0"+(bl[1]?";filter:blur(6px)":"")+"}to{letter-spacing:0px;opacity:1"+(bl[1]?";filter:blur(0px)":"")+"}",s[1],f[1]);
})})})});

/* Mix */
DV.forEach(function(d){[["Shrunk",.6],["Grown",1.3],["Huge",1.8]].forEach(function(sc){[["Tilt L",-25],["Straight",0],["Tilt R",25]].forEach(function(r){[FE[0],FE[3]].forEach(function(f){
 add("Mix",d[0]+" · "+sc[0]+" · "+r[0]+" · "+f[0],"from{transform:translate("+(d[1]*35)+"%,"+(d[2]*35)+"%) scale("+sc[1]+") rotate("+r[1]+"deg);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:blur(0px)}",.6,f[1]);
})})})});

/* Elastic */
[.3,.6,1.6,2.4].forEach(function(sx){[.3,.6,1.6,2.4].forEach(function(sy){[FE[3],FE[0],FE[2]].forEach(function(f){SP2.forEach(function(s){
 add("Elastic","Stretch X"+sx+" Y"+sy+" · "+f[0]+" · "+s[0],"from{transform:scale("+sx+","+sy+");opacity:0}to{transform:none;opacity:1}",s[1],f[1]);
})})})});

/* Neon */
[["Pink","#ff2bd6"],["Cyan","#00e5ff"],["Lime","#7cff6b"],["Yellow","#ffe600"],["Orange","#ff8a00"],["Red","#ff2d2d"],["Purple","#b36bff"],["Blue","#3b6bff"],["Mint","#2affc2"],["White","#ffffff"],["Gold","#ffc83d"],["Rose","#ff6b9a"]].forEach(function(c){[["Soft",4],["Medium",10],["Strong",22]].forEach(function(r){
 [["Fast",.4],["Slow",.9]].forEach(function(s){
  add("Neon",c[0]+" · "+r[0]+" · Flash · "+s[0],"from{filter:drop-shadow(0 0 "+r[1]+"px "+c[1]+") brightness(3);opacity:0}30%{opacity:1}to{filter:drop-shadow(0 0 0px "+c[1]+") brightness(1);opacity:1}",s[1],"ease-out");
 });
 [["Fast",1],["Slow",1.8]].forEach(function(s){
  add("Neon",c[0]+" · "+r[0]+" · Breathe · "+s[0],"0%,100%{filter:drop-shadow(0 0 "+r[1]+"px "+c[1]+")}50%{filter:drop-shadow(0 0 "+(r[1]*2.2)+"px "+c[1]+") brightness(1.25)}",s[1],"ease-in-out",1);
 });
})});

/* Typewriter */
[4,6,8,12,16,24].forEach(function(n){WS.slice(0,4).forEach(function(w){SP3.forEach(function(s){
 add("Typewriter",w[0]+" · "+n+" steps · "+s[0],"from{clip-path:"+w[1]+"}to{clip-path:"+w[2]+"}",s[1],"steps("+n+",end)");
})})});

var REG={},CATS=[],seen={};
A.forEach(function(a){REG[a.id]=a;if(!seen[a.c]){seen[a.c]={name:a.c,list:[]};CATS.push(seen[a.c])}seen[a.c].list.push(a)});

/* keyframes ek-ek karke jodte hain (insertRule), taaki chalti animation restart na ho */
var ks=document.createElement("style");ks.id="ffan";document.head.appendChild(ks);
var have={};
function ensureKF(a){
 if(have[a.id])return;have[a.id]=1;
 var r="@keyframes ffc-"+a.id+"{"+a.k+"}";
 try{ks.sheet.insertRule(r,ks.sheet.cssRules.length)}catch(e){try{ks.appendChild(document.createTextNode(r))}catch(x){}}
}
var cs=document.createElement("style");
cs.textContent=".anh{display:block;width:100%;text-align:left;background:none;color:#fff;padding:10px 2px 6px;font-weight:800;font-size:14px;letter-spacing:.5px;text-transform:uppercase}"+
".ang{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}"+
".anb{background:#17171c;border:2px solid transparent;border-radius:14px;padding:12px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:9px;min-height:84px;color:#fff;overflow:hidden}"+
".anb.on{border-color:#ff4f81}"+
".anp{font-size:21px;font-weight:900;color:#fff;font-family:'Poppins',system-ui,sans-serif;line-height:1.2}"+
".ann{font-size:10px;text-align:center;line-height:1.25;opacity:.9;max-width:100%}";
document.head.appendChild(cs);

function T(){try{return typeof curT==="function"?curT():0}catch(e){return 0}}
function lineAt(){var t=T();for(var i=0;i<FFC.L.length;i++){var l=FFC.L[i];if(t>=l.s&&t<l.e)return i}return -1}

/* preview mein line ke asli time par us line ki animation lagana (video seek nahi hota) */
new MutationObserver(function(ms){
 ms.forEach(function(m){m.addedNodes.forEach(function(n){
  if(!n.classList||!n.classList.contains("ffg"))return;
  var l=FFC.L[lineAt()],a=l&&REG[l.an];
  if(!a)return;
  ensureKF(a);
  n.style.animation="ffc-"+a.id+" "+a.d+"s "+a.e+" "+(a.l?"infinite":"both");
 })});
}).observe($("ffcb"),{childList:true});

var qs="",openC="Wipe",tm=null,io=null;
function animTab(b,l){
 b.style.maxHeight="48vh";
 var H=FFTX.h;
 if(io){try{io.disconnect()}catch(e){}}
 io=null;
 if(window.IntersectionObserver){
  io=new IntersectionObserver(function(es){es.forEach(function(e){
   var x=e.target,p=x._p,a=x._a;if(!p||!a)return;
   if(e.isIntersecting){ensureKF(a);p.style.animation="ffc-"+a.id+" "+a.d+"s "+a.e+(a.l?" infinite":" infinite alternate")}
   else p.style.animation="none";
  })},{root:b,rootMargin:"80px"});
 }
 var cur=H("div","tl","");b.appendChild(cur);
 var top=H("div","tr");
 var inp=H("input","tk");inp.type="text";inp.placeholder="Search: wipe, blur, neon...";inp.value=qs;inp.style.flex="1";inp.style.minWidth="0";
 var pv=H("button","tc","▶ Line dekho");
 top.appendChild(inp);top.appendChild(pv);b.appendChild(top);
 var nb=H("button","tc"+(l.an==="none"?" on":""),"None (no animation)");
 nb.style.margin="8px 0 2px";nb.style.padding="12px 18px";b.appendChild(nb);
 var cap=H("div","tl","");b.appendChild(cap);
 var box=H("div");b.appendChild(box);

 function curName(){
  var x=FFTX.cur(),a=x&&REG[x.an];
  cur.textContent="Selected: "+(a?a.n:"None")+"   ("+A.length+" animations in total)";
 }
 function card(a,full){
  var x=H("button","anb"+(l.an===a.id?" on":""));
  x.dataset.id=a.id;
  var p=H("div","anp","Abc");x.appendChild(p);
  x.appendChild(H("div","ann",full?a.n:a.s));
  x._p=p;x._a=a;
  x.onclick=function(){setAn(a.id)};
  if(io)io.observe(x);
  return x;
 }
 function list(arr,full){
  var g=H("div","ang");box.appendChild(g);
  var c=0,more=null;
  function next(){
   var e=Math.min(arr.length,c+60);
   for(;c<e;c++)g.appendChild(card(arr[c],full));
   if(more)more.style.display=c<arr.length?"":"none";
  }
  if(arr.length>60){
   more=H("button","tc","Aur dikhao ("+arr.length+")");
   more.style.marginBottom="10px";more.onclick=next;
   box.appendChild(more);
  }
  next();
 }
 function draw(){
  box.innerHTML="";
  var q=qs.trim().toLowerCase();
  if(q){
   var tk=q.split(/\s+/);
   var res=A.filter(function(a){for(var i=0;i<tk.length;i++){if(a.q.indexOf(tk[i])<0)return false}return true});
   cap.textContent=res.length+" mile";
   if(res.length)list(res,true);
  }else{
   cap.textContent="Heading dabao ya search karo";
   CATS.forEach(function(c){
    var hd=H("button","anh",(openC===c.name?"▾ ":"▸ ")+c.name+" ("+c.list.length+")");
    hd.onclick=function(){openC=openC===c.name?null:c.name;draw()};
    box.appendChild(hd);
    if(openC===c.name)list(c.list,false);
   });
  }
  curName();
 }
 function mark(id){
  b.querySelectorAll(".anb").forEach(function(x){x.classList.toggle("on",x.dataset.id===id)});
  nb.classList.toggle("on",id==="none");
  curName();
 }
 function setAn(id){
  var a=REG[id];if(a)ensureKF(a);
  var L=FFC.all?FFC.L:[FFTX.cur()];
  L.forEach(function(x){if(x)x.an=id});
  FFTX.redraw();
  l=FFTX.cur()||l;
  mark(id);
 }
 nb.onclick=function(){setAn("none")};
 pv.onclick=function(){
  var c=FFTX.cur();if(!c)return;
  try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo(Math.max(0,c.s-.3)/S.dur*1000)}catch(e){}
  try{if(window.FFTL&&FFTL.setT)FFTL.setT(Math.max(0,c.s-.3))}catch(e){}
  try{if(typeof S!=="undefined"&&!S.play&&typeof togglePlay==="function")togglePlay()}catch(e){}
 };
 inp.oninput=function(){qs=this.value;clearTimeout(tm);tm=setTimeout(draw,150)};
 draw();
}
FFTX.animTab=animTab;
}
})();
