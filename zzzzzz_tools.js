(function(){
var q=function(id){return document.getElementById(id)};
var v=q("vid"),bgI=q("bg"),stage=q("stage");
var R=9/16,cnt=0,sel=null,L=[],UF=[];
var M={type:"main",mask:"none",cl:0,ct:0,cr:0,cb:0,flt:null,eff:null};
function get(id){if(id==="main")return M;for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function n2(x){return x.toFixed(2)}

/* masks */
function poly(p){return "polygon("+p.map(function(a){return a[0].toFixed(1)+"% "+a[1].toFixed(1)+"%"}).join(",")+")"}
function heart(){var p=[];for(var i=0;i<60;i++){var t=i/60*2*Math.PI,x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);p.push([50+x/16*50,50-(y+2.5)/14.5*50])}return poly(p)}
function star(){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?22:50;p.push([50+r*Math.cos(a),50+r*Math.sin(a)])}return poly(p)}
function hexa(){var p=[];for(var i=0;i<6;i++){var a=i*Math.PI/3;p.push([50+50*Math.cos(a),50+50*Math.sin(a)])}return poly(p)}
var MASKS={none:"none",circle:"circle(closest-side at 50% 50%)",rounded:"inset(0 round 18%)",heart:heart(),star:star(),diamond:"polygon(50% 0,100% 50%,50% 100%,0 50%)",triangle:"polygon(50% 0,100% 100%,0 100%)",hexagon:hexa()};
var MN=[["none","None"],["circle","Circle"],["rounded","Rounded"],["heart","Heart"],["star","Star"],["diamond","Diamond"],["triangle","Triangle"],["hexagon","Hexagon"]];

/* filters: 12 x 3 = 36 */
var FB=[
["Vivid",function(s){return "saturate("+n2(1+.6*s)+") contrast("+n2(1+.1*s)+")"}],
["Mono",function(s){return "grayscale(1) contrast("+n2(1+.2*s)+") brightness("+n2(1+.05*s)+")"}],
["Sepia",function(s){return "sepia("+n2(Math.min(1,.2+.4*s))+") saturate("+n2(1+.2*s)+")"}],
["Warm",function(s){return "sepia("+n2(.2*s)+") saturate("+n2(1+.3*s)+") hue-rotate("+n2(-8*s)+"deg)"}],
["Cool",function(s){return "hue-rotate("+n2(150+20*s)+"deg) saturate("+n2(1+.2*s)+")"}],
["Noir",function(s){return "grayscale(1) contrast("+n2(1+.4*s)+") brightness("+n2(1-.1*s)+")"}],
["Fade",function(s){return "contrast("+n2(1-.12*s)+") brightness("+n2(1+.1*s)+") saturate("+n2(1-.2*s)+")"}],
["Dream",function(s){return "brightness("+n2(1+.06*s)+") saturate("+n2(1+.25*s)+") blur("+n2(.4*s)+"px)"}],
["Pop",function(s){return "contrast("+n2(1+.2*s)+") saturate("+n2(1+.5*s)+")"}],
["Sunset",function(s){return "sepia("+n2(.3*s)+") saturate("+n2(1+.4*s)+") hue-rotate("+n2(-15*s)+"deg)"}],
["Mint",function(s){return "hue-rotate("+n2(60*s)+"deg) saturate("+n2(1+.2*s)+")"}],
["Retro",function(s){return "sepia("+n2(.35*s)+") contrast("+n2(1+.1*s)+") hue-rotate("+n2(-10*s)+"deg)"}]
];
var SL=[["Light",.6],["Normal",1],["Strong",1.5]];
var FLT=[];FB.forEach(function(b){SL.forEach(function(s){FLT.push({n:b[0]+" "+s[0],css:b[1](s[1])})})});

/* effects: 12 x 9 = 108 */
var KF=[
"from{transform:scale(1)}to{transform:scale(1.35)}",
"from{transform:scale(1.35)}to{transform:scale(1)}",
"from{transform:scale(1.2) translateX(6%)}to{transform:scale(1.2) translateX(-6%)}",
"from{transform:scale(1.2) translateX(-6%)}to{transform:scale(1.2) translateX(6%)}",
"0%,100%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(3%,-2%)}75%{transform:translate(-2%,-3%)}",
"0%,100%{transform:scale(1)}50%{transform:scale(1.12)}",
"from{transform:rotate(0)}to{transform:rotate(360deg)}",
"from{transform:rotate(-8deg)}to{transform:rotate(8deg)}",
"0%,100%{transform:translateY(0)}50%{transform:translateY(-8%)}",
"0%,100%{transform:translate(0,0)}33%{transform:translate(2%,-3%)}66%{transform:translate(-2%,2%)}",
"0%,100%{filter:blur(0)}50%{filter:blur(6px)}",
"0%,100%{opacity:1}20%{opacity:.4}40%{opacity:1}60%{opacity:.6}"];
var EN=["Zoom In","Zoom Out","Pan Left","Pan Right","Shake","Pulse","Spin","Swing","Bounce","Float","Blur Focus","Flicker"];
var SP=[["Slow",4],["Normal",2.4],["Fast",1.2]];
var MD=[["Smooth","ease-in-out","alternate"],["Linear","linear","alternate"],["Loop","ease-in-out","normal"]];
var EFF=[];
EN.forEach(function(nm,b){SP.forEach(function(s){MD.forEach(function(m){EFF.push({n:nm+" "+s[0]+" "+m[0],css:"ek"+b+" "+s[1]+"s "+m[1]+" infinite "+m[2]})})})});
function fltCss(i){return(typeof i==="number"&&i>=0&&FLT[i])?FLT[i].css:""}
function effCss(i){return(typeof i==="number"&&i>=0&&EFF[i])?EFF[i].css:"none"}

var st=document.createElement("style");
st.textContent=KF.map(function(k,i){return "@keyframes ek"+i+"{"+k+"}"}).join("")+".ly{pointer-events:auto;cursor:grab}.ly *{pointer-events:none}.card .pv{background-position:center}";
document.head.appendChild(st);

/* layer container */
var lay=document.createElement("div");
lay.id="lay";lay.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none";
stage.appendChild(lay);

/* sheets */
var ed=q("ed");
ed.insertAdjacentHTML("beforeend",
'<div class="sheet" id="sh-lay"><div class="sh">Layers / PiP / Text<button onclick="sheet()">✕</button></div><div class="sb" id="lb"></div></div>'+
'<div class="sheet" id="sh-cnv"><div class="sh">Canvas<button onclick="sheet()">✕</button></div><div class="sb"><div class="lbl">Ratio</div><div class="chips" id="cr"></div><div class="lbl">Video / image ka fit</div><div class="chips" id="cf"></div><div class="lbl">Background color</div><div class="chips" id="cbg"></div></div></div>'+
'<div class="sheet" id="sh-flt"><div class="sh"><span>Filters <small>(36)</small></span><button onclick="sheet()">✕</button></div><div class="sb" id="fb"></div></div>'+
'<div class="sheet" id="sh-eff"><div class="sh"><span>Effects <small>(108)</small></span><button onclick="sheet()">✕</button></div><div class="sb" id="eb"></div></div>'+
'<div class="sheet" id="sh-fnt"><div class="sh">Fonts<button onclick="sheet()">✕</button></div><div class="sb" id="nb"></div></div>');

/* toolbar */
var bar=document.querySelector(".bar");
[].forEach.call(bar.querySelectorAll("button"),function(b){if((b.getAttribute("onclick")||"").indexOf("'fx'")>-1)b.style.display="none"});
var tpl=[].filter.call(bar.querySelectorAll("button"),function(b){return(b.getAttribute("onclick")||"").indexOf("'tpl'")>-1})[0];
function tb(ic,t,n){var b=document.createElement("button");b.className="hot";b.innerHTML="<i>"+ic+"</i>"+t;b.onclick=function(){sheet(n)};return b}
var ref=tpl?tpl.nextSibling:null;
[tb("🧩","Layers/PiP","lay"),tb("📐","Canvas","cnv"),tb("🎨","Filters","flt"),tb("🎞️","Effects","eff"),tb("🔤","Fonts","fnt")].forEach(function(b){bar.insertBefore(b,ref)});

var sh0=window.sheet;
window.sheet=function(n){
 if(n==="fx")n="flt";
 sh0(n);
 if(n==="lay")ui();
 if(n==="flt")bflt();
 if(n==="eff")beff();
 if(n==="fnt")bfnt();
};

/* canvas */
function fit(){
 var sw=q("sw"),W=sw.clientWidth-12,H=Math.min(sw.clientHeight-12,innerHeight*.5);
 if(W<=0||H<=0)return;
 var w=W,h=w/R;if(h>H){h=H;w=h*R}
 stage.style.maxHeight="none";stage.style.aspectRatio="auto";
 stage.style.width=w+"px";stage.style.height=h+"px";
}
if(window.ResizeObserver)new ResizeObserver(fit).observe(q("sw"));
addEventListener("resize",fit);
setTimeout(fit,50);
var RATIOS=[["9:16",9/16],["16:9",16/9],["1:1",1],["4:5",.8],["4:3",4/3],["3:4",.75],["21:9",21/9],["2:3",2/3]];
chips("cr",RATIOS.map(function(a){return{label:a[0],v:a[1]}}),function(a){return R===a.v},function(a){R=a.v;fit()});
var FITV="cover";
chips("cf",[{label:"Fill (kaat kar bharo)",v:"cover"},{label:"Fit (poora dikhao)",v:"contain"}],function(a){return FITV===a.v},function(a){FITV=a.v;v.style.objectFit=a.v;bgI.style.objectFit=a.v});
var BGC=["#000000","#ffffff","#1a1c23","#ff4f81","#2b5876","#c471ed","#11998e"];
q("cbg").innerHTML=BGC.map(function(c){return '<button class="sw" style="background:'+c+'" data-c="'+c+'"></button>'}).join("");
q("cbg").onclick=function(e){var c=e.target.dataset.c;if(c)stage.style.background=c};

/* main paint */
function paintMain(){
 var mw=q("mw");
 mw.style.clipPath="inset("+M.ct+"% "+M.cr+"% "+M.cb+"% "+M.cl+"%)";
 if(M.flt!==null)mw.style.filter=fltCss(M.flt);
 [v,bgI].forEach(function(e){e.style.clipPath=MASKS[M.mask]||"none";if(M.eff!==null)e.style.animation=effCss(M.eff)});
}

/* layers */
function build(l){
 var d=document.createElement("div");d.className="ly";d.dataset.id=l.id;d.style.position="absolute";d.style.touchAction="none";
 var c=document.createElement("div"),m;
 if(l.type==="txt"){m=document.createElement("div")}
 else if(l.type==="vid"){m=document.createElement("video");m.muted=true;m.loop=true;m.setAttribute("playsinline","");m.src=l.src;var p=m.play();if(p&&p.catch)p.catch(function(){})}
 else{m=document.createElement("img");m.src=l.src;m.draggable=false}
 c.appendChild(m);d.appendChild(c);lay.appendChild(d);l.el=d;l.c=c;l.m=m;
}
function paint(l){
 if(!l||!l.el)return;
 var d=l.el,c=l.c,m=l.m,tx=l.type==="txt";
 d.style.left=l.x+"%";d.style.top=l.y+"%";
 d.style.transform="translate(-50%,-50%) rotate("+l.rot+"deg)";
 d.style.opacity=l.op/100;
 d.style.width=tx?"auto":l.w+"%";
 d.style.filter=fltCss(l.flt);
 d.style.outline=(l.id===sel)?"2px dashed #ffd24a":"none";
 c.style.clipPath="inset("+l.ct+"% "+l.cr+"% "+l.cb+"% "+l.cl+"%)";
 m.style.animation=effCss(l.eff);
 if(tx){
  m.textContent=l.text;m.style.color=l.color;m.style.fontFamily=FONTS[l.font]||"system-ui";
  m.style.fontSize=l.size+"px";m.style.fontWeight=l.b?"900":"600";m.style.whiteSpace="nowrap";
  m.style.textShadow="0 2px 6px rgba(0,0,0,.6)";m.style.padding="2px 6px";
 }else{
  m.style.width="100%";m.style.display="block";
  m.style.clipPath=MASKS[l.mask]||"none";
  if(l.mask!=="none"&&l.mask!=="rounded"){m.style.aspectRatio="1/1";m.style.objectFit="cover"}
  else{m.style.aspectRatio="auto";m.style.objectFit="fill"}
 }
}
function paintAll(){L.forEach(paint)}
function paintFor(id){if(id==="main")paintMain();else paint(get(id))}
function newL(type,u){
 var l={id:"L"+(++cnt),type:type,src:u||"",x:50,y:50,w:40,rot:0,op:100,mask:"none",cl:0,ct:0,cr:0,cb:0,flt:null,eff:null,text:"Text",font:"Sans",color:"#ffffff",size:30,b:true};
 if(type==="vid"){l.x=72;l.y=28;l.w=34}
 L.push(l);build(l);sel=l.id;paintAll();ui();return l;
}
function addFile(kind,f){
 if(!f)return;
 f.arrayBuffer().then(function(b){
  var u=URL.createObjectURL(new Blob([b],{type:f.type||(kind==="vid"?"video/mp4":"image/png")}));
  newL(kind,u);toast("Layer jud gayi");
 }).catch(function(e){toast("File nahi padh paya")});
}
function dup(){
 var o=get(sel);if(!o||sel==="main")return;
 var n=Object.assign({},o,{id:"L"+(++cnt),x:o.x+6,y:o.y+6});
 n.el=n.c=n.m=null;L.push(n);build(n);sel=n.id;paintAll();ui();toast("Copy ban gayi");
}
function del(){
 if(sel==="main"){
  try{v.pause()}catch(e){}
  v.removeAttribute("src");v.load();v.style.display="none";bgI.style.display="none";bgI.removeAttribute("src");
  S.hasVid=false;S.img="";sel=null;ui();toast("Main media hata diya");return;
 }
 var o=get(sel);if(!o)return;
 if(o.el&&o.el.parentNode)o.el.parentNode.removeChild(o.el);
 L=L.filter(function(x){return x!==o});sel=null;ui();toast("Hata diya");
}
function rep(f){
 if(!f)return;
 var o=get(sel);if(!o)return;
 if(sel==="main"){
  if(/^video/.test(f.type))window.setVid({files:[f]});else window.setImg({files:[f]});
  toast("Main badal diya");return;
 }
 f.arrayBuffer().then(function(b){
  o.src=URL.createObjectURL(new Blob([b],{type:f.type}));
  if(o.el&&o.el.parentNode)o.el.parentNode.removeChild(o.el);
  build(o);paintAll();toast("Replace ho gaya");
 });
}
/* caption words delete / duplicate */
function cdel(){
 if(!S.picked.size)return toast("Pehle caption word select karo");
 var pk=S.picked;
 S.lines=S.lines.map(function(ln,li){return ln.filter(function(w,wi){return !pk.has(li+"-"+wi)})}).filter(function(ln){return ln.length});
 S.picked.clear();render();syncTa();toast("Caption hata diya");
}
function cdup(){
 if(!S.picked.size)return toast("Pehle caption word select karo");
 var pk=S.picked;
 S.lines=S.lines.map(function(ln,li){var o=[];ln.forEach(function(w,wi){o.push(w);if(pk.has(li+"-"+wi))o.push(JSON.parse(JSON.stringify(w)))});return o});
 S.picked.clear();render();syncTa();toast("Caption ki copy ban gayi");
}

/* drag */
var dg=null;
lay.addEventListener("pointerdown",function(e){
 var d=e.target.closest(".ly");if(!d)return;
 sel=d.dataset.id;dg={id:sel,x:e.clientX,y:e.clientY};
 try{d.setPointerCapture(e.pointerId)}catch(x){}
 paintAll();ui();
});
lay.addEventListener("pointermove",function(e){
 if(!dg)return;var l=get(dg.id);if(!l)return;
 var r=stage.getBoundingClientRect();
 l.x+=(e.clientX-dg.x)/r.width*100;l.y+=(e.clientY-dg.y)/r.height*100;
 dg.x=e.clientX;dg.y=e.clientY;paint(l);
});
addEventListener("pointerup",function(){dg=null});
addEventListener("pointercancel",function(){dg=null});
setInterval(function(){
 L.forEach(function(l){
  if(l.type==="vid"&&l.m){
   if(S.play&&l.m.paused){var p=l.m.play();if(p&&p.catch)p.catch(function(){})}
   else if(!S.play&&!l.m.paused)l.m.pause();
  }
 });
},400);

/* layers panel */
function sl(lbl,k,mn,mx,val){return '<div class="lbl">'+lbl+'</div><input type="range" min="'+mn+'" max="'+mx+'" value="'+val+'" data-k="'+k+'" style="width:100%;accent-color:#ff4f81">'}
function ui(){
 var lb=q("lb");if(!lb)return;
 var h='<div class="chips"><label class="chip">＋ Image<input type="file" accept="image/*" hidden data-add="img"></label><label class="chip">＋ Video (PiP)<input type="file" accept="video/*" hidden data-add="vid"></label><button class="chip" data-act="addtxt">＋ Text</button></div>';
 h+='<div class="lbl">Select karo (ya video par layer dabao)</div><div class="chips"><button class="chip'+(sel==="main"?" on":"")+'" data-sel="main">Main</button>';
 L.forEach(function(l,i){h+='<button class="chip'+(sel===l.id?" on":"")+'" data-sel="'+l.id+'">'+(l.type==="txt"?"Text":l.type==="vid"?"PiP":"Image")+" "+(i+1)+'</button>'});
 h+='</div>';
 var o=sel?get(sel):null;
 if(o){
  var tx=o.type==="txt",mn=sel==="main";
  h+='<div class="lbl" style="color:#ffd24a">'+(mn?"Main media select hai":"Layer select hai")+'</div><div class="chips">';
  if(!tx)h+='<label class="chip">🔄 Replace<input type="file" accept="'+(mn?"image/*,video/*":(o.type==="vid"?"video/*":"image/*"))+'" hidden data-rep="1"></label>';
  if(!mn)h+='<button class="chip" data-act="dup">⧉ Duplicate</button>';
  h+='<button class="chip" data-act="del">🗑 Delete</button></div>';
  if(tx){
   h+='<div class="lbl">Text likho</div><input type="text" data-k="text" value="'+String(o.text).replace(/"/g,"&quot;")+'">';
   h+='<div class="lbl">Font</div><div class="chips">'+Object.keys(FONTS).map(function(f){return '<button class="chip'+(o.font===f?" on":"")+'" data-font="'+f+'">'+f+'</button>'}).join("")+'</div>';
   h+='<div class="lbl">Color</div><div class="chips">'+COLS.map(function(c){return '<button class="sw" style="background:'+c+'" data-col="'+c+'"></button>'}).join("")+'</div>';
  }
  if(!mn){
   h+=tx?sl("Size","size",12,90,o.size):sl("Size","w",10,100,o.w);
   h+=sl("Rotate","rot",-180,180,o.rot)+sl("Opacity","op",10,100,o.op);
  }
  if(!tx){
   h+='<div class="lbl">Mask</div><div class="chips">'+MN.map(function(m){return '<button class="chip'+(o.mask===m[0]?" on":"")+'" data-mask="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div>';
   h+='<div class="lbl" style="color:#ffd24a">Crop (kinaare kaato)</div>'+sl("Left","cl",0,45,o.cl)+sl("Top","ct",0,45,o.ct)+sl("Right","cr",0,45,o.cr)+sl("Bottom","cb",0,45,o.cb);
  }
 }
 h+='<div class="lbl" style="margin-top:14px">Caption ke select kiye shabd</div><div class="chips"><button class="chip" data-act="cdel">🗑 Delete</button><button class="chip" data-act="cdup">⧉ Duplicate</button></div>';
 lb.innerHTML=h;
}
var lbx=q("lb");
lbx.addEventListener("click",function(e){
 var t=e.target.closest("[data-sel],[data-act],[data-mask],[data-font],[data-col]");if(!t)return;
 var d=t.dataset,o=sel?get(sel):null;
 if(d.sel){sel=d.sel;paintAll();ui();return}
 if(d.act==="addtxt"){newL("txt");return}
 if(d.act==="cdel"){cdel();return}
 if(d.act==="cdup"){cdup();return}
 if(!o)return;
 if(d.act==="del"){del();return}
 if(d.act==="dup"){dup();return}
 if(d.mask)o.mask=d.mask;
 if(d.font)o.font=d.font;
 if(d.col)o.color=d.col;
 paintFor(sel);ui();
});
lbx.addEventListener("change",function(e){
 var t=e.target;
 if(t.dataset.add)addFile(t.dataset.add,t.files[0]);
 else if(t.dataset.rep)rep(t.files[0]);
});
lbx.addEventListener("input",function(e){
 var t=e.target,k=t.dataset.k;if(!k)return;
 var o=get(sel);if(!o)return;
 o[k]=(k==="text")?t.value:+t.value;
 paintFor(sel);
});

/* filter + effect cards */
function thumb(){
 var o=sel&&sel!=="main"?get(sel):null;
 if(o&&o.type==="img")return o.src;
 if(!o){
  if(S.hasVid){
   try{var c=document.createElement("canvas");c.width=96;c.height=96;var x=c.getContext("2d"),vw=v.videoWidth,vh=v.videoHeight;
    if(vw){var s=Math.min(vw,vh);x.drawImage(v,(vw-s)/2,(vh-s)/2,s,s,0,0,96,96);return c.toDataURL("image/jpeg",.7)}}catch(e){}
  }else if(S.img)return S.img;
 }
 return "";
}
function bflt(){
 var t=thumb(),bg=t?"background-image:url("+t+");":"";
 var tg=get(sel||"main"),cur=tg?tg.flt:null;
 var h='<div class="lbl">'+(sel&&sel!=="main"?"Layer par":"Main par")+' lagega. Card dabao.</div><div class="grid"><button class="card'+(cur===-1?" on":"")+'" data-k="-1"><div class="pv" style="'+bg+'"></div><span>Original</span></button>';
 FLT.forEach(function(f,i){h+='<button class="card'+(cur===i?" on":"")+'" data-k="'+i+'"><div class="pv" style="'+bg+'filter:'+f.css+'"></div><span>'+f.n+'</span></button>'});
 q("fb").innerHTML=h+'</div>';
}
q("fb").onclick=function(e){
 var c=e.target.closest(".card");if(!c)return;
 var id=sel||"main",o=get(id);
 if(!o||o.type==="txt")return toast("Text par filter nahi lagta");
 o.flt=+c.dataset.k;paintFor(id);
 [].forEach.call(q("fb").querySelectorAll(".card"),function(x){x.classList.toggle("on",x===c)});
 toast("Filter: "+(o.flt<0?"Original":FLT[o.flt].n));
};
function beff(){
 var t=thumb(),bg=t?"background-image:url("+t+");":"";
 var tg=get(sel||"main"),cur=tg?tg.eff:null;
 var h='<div class="lbl">'+(sel&&sel!=="main"?"Layer par":"Main par")+' lagega. Card dabao.</div><div class="grid"><button class="card'+(cur===-1?" on":"")+'" data-k="-1"><div class="pv" style="'+bg+'"></div><span>None</span></button>';
 EFF.forEach(function(f,i){h+='<button class="card'+(cur===i?" on":"")+'" data-k="'+i+'"><div class="pv" style="'+bg+'animation:'+f.css+'"></div><span>'+f.n+'</span></button>'});
 q("eb").innerHTML=h+'</div>';
}
q("eb").onclick=function(e){
 var c=e.target.closest(".card");if(!c)return;
 var id=sel||"main",o=get(id);
 if(!o)return;
 o.eff=+c.dataset.k;paintFor(id);
 if(id==="main"&&o.eff<0){v.style.animation="none";bgI.style.animation="none"}
 [].forEach.call(q("eb").querySelectorAll(".card"),function(x){x.classList.toggle("on",x===c)});
 toast("Effect: "+(o.eff<0?"None":EFF[o.eff].n));
};

/* fonts */
var fdb=null;
function fopen(){return new Promise(function(res,rej){
 if(fdb)return res(fdb);
 var r=indexedDB.open("frameflow_fonts",1);
 r.onupgradeneeded=function(){r.result.createObjectStore("f",{keyPath:"name"})};
 r.onsuccess=function(){fdb=r.result;res(fdb)};
 r.onerror=function(){rej(r.error)};
})}
function ftx(mode,fn){return fopen().then(function(d){return new Promise(function(res,rej){
 var t=d.transaction("f",mode),rq=fn(t.objectStore("f"));
 t.oncomplete=function(){res(rq&&rq.result)};
 t.onerror=function(){rej(t.error)};
})})}
function refreshFonts(){
 chips("fonts",Object.keys(FONTS),function(a){return false},function(a){
  if(!S.picked.size)return toast("Pehle word ya line select karo");
  each(function(w){w.font=a});render();
 });
 bfnt();
}
function addFont(name,buf){
 var ff=new FontFace(name,buf.slice(0));
 return ff.load().then(function(){
  document.fonts.add(ff);FONTS[name]="'"+name+"'";
  if(UF.indexOf(name)<0)UF.push(name);
  refreshFonts();
 });
}
function bfnt(){
 var h='<label class="file">➕ Font file chuno (.ttf / .otf)<input type="file" accept=".ttf,.otf,.woff,.woff2" hidden id="fin"></label>';
 h+='<div class="lbl">Jo font tumne jode:</div><div class="chips">'+(UF.length?UF.map(function(n){return '<span class="chip" style="font-family:\''+n+'\'">'+n+'</span>'}).join(""):'<span style="opacity:.5;font-size:12px">Abhi koi nahi.</span>')+'</div>';
 h+='<div class="lbl">Caption ka word select karo, phir Captions mein Font chips mein naya font milega. Hindi ke liye Devanagari wala font chuno.</div>';
 q("nb").innerHTML=h;
 q("fin").onchange=function(){
  var f=this.files[0];if(!f)return;
  var name=f.name.replace(/\.[^.]+$/,"").replace(/[^\w\- ]/g,"").trim()||("Font"+Date.now());
  f.arrayBuffer().then(function(buf){
   return addFont(name,buf).then(function(){return ftx("readwrite",function(s){return s.put({name:name,buf:buf})})}).then(function(){toast("Font jud gaya: "+name)});
  }).catch(function(e){toast("Font nahi chala: "+(e&&e.message?e.message:e))});
 };
}
ftx("readonly",function(s){return s.getAll()}).then(function(a){
 (a||[]).forEach(function(r){addFont(r.name,r.buf).catch(function(){})});
}).catch(function(){});
})();
