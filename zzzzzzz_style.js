(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),tab="Color",ftab="Presets";
var TABS=["Color","Font","Text","Stroke","Spacing","Highlight"];
var PRE=["Sans","Serif","Mono","Script","Impact"];
var GF={
Hindi:[["Hind","Hind:wght@700"],["Teko","Teko:wght@600"],["Mukta","Mukta:wght@800"],["Baloo 2","Baloo+2:wght@800"],["Kalam","Kalam:wght@700"],["Khand","Khand:wght@700"],["Martel","Martel:wght@900"],["Noto Sans Devanagari","Noto+Sans+Devanagari:wght@800"],["Yatra One","Yatra+One"],["Rozha One","Rozha+One"],["Amita","Amita:wght@700"],["Sahitya","Sahitya:wght@700"]],
English:[["Poppins","Poppins:wght@700"],["Montserrat","Montserrat:wght@800"],["Bebas Neue","Bebas+Neue"],["Oswald","Oswald:wght@700"],["Anton","Anton"],["Pacifico","Pacifico"],["Lobster","Lobster"],["Playfair Display","Playfair+Display:wght@800"],["Caveat","Caveat:wght@700"],["Permanent Marker","Permanent+Marker"],["Bangers","Bangers"],["Righteous","Righteous"]]
};
var GN={};
[].concat(GF.Hindi,GF.English).forEach(function(f){
 GN[f[0]]=1;
 FONTS[f[0]]="'"+f[0]+"',system-ui,sans-serif";
 var l=document.createElement("link");l.rel="stylesheet";
 l.href="https://fonts.googleapis.com/css2?family="+f[1]+"&display=swap";
 document.head.appendChild(l);
});
var SW=["#ffffff","#ff3b30","#ff9f0a","#ffe600","#4cff1f","#2dffff","#0a4bff","#8a2bff","#dddddd","#000000"];

var st=document.createElement("style");
st.textContent=".in[data-c]{color:var(--wc)!important}.tab{flex:0 0 auto;padding:8px 12px;font-size:13px;opacity:.6;border-bottom:2px solid transparent}.tab.on{opacity:1;font-weight:700;border-color:#ff4f81}.fb{background:#23262f;border-radius:10px;padding:14px 6px;font-size:16px;text-align:center;border:2px solid transparent;color:#fff}.fb.on{border-color:#ff4f81}.big{background:#23262f;border-radius:10px;padding:16px 6px;font-size:18px;border:2px solid transparent;color:#fff;flex:1}.big.on{border-color:#ff4f81}input[type=range]{width:100%;accent-color:#ff4f81}.hrow{display:flex;gap:8px;align-items:center;margin-bottom:10px}.hrow b{font-size:12px;opacity:.7;width:42px;flex:none}.hrow div{display:flex;gap:6px;flex-wrap:wrap}.hw{background:#23262f;border-radius:10px;padding:7px 10px;font-size:15px;color:#fff;border-bottom:3px solid transparent}.hw.on{border-bottom-color:#ff4f81}";
document.head.appendChild(st);

function h2r(h){h=h.replace("#","");return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function hsv(h,s,v){var f=function(n){var k=(n+h/60)%6;return v-v*s*Math.max(Math.min(k,4-k,1),0)};return "#"+[f(5),f(3),f(1)].map(function(x){return Math.round(x*255).toString(16).padStart(2,"0")}).join("")}
function tm(s){s=s||0;return String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0")}

/* render ke baad extra style lagao */
var r0=window.render;
window.render=function(){r0();dec()};
function dec(){
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],p=o.dataset.id.split("-"),ln=S.lines[+p[0]],w=ln&&ln[+p[1]];if(!w)continue;
  var i=o.firstChild;
  if(!w.hl&&(w.col||w.br!==undefined||w.op!==undefined)){
   var c=h2r(w.col||"#ffffff"),b=(w.br===undefined?100:w.br)/100,a=(w.op===undefined?100:w.op)/100;
   i.setAttribute("data-c","1");
   i.style.setProperty("--wc","rgba("+Math.round(c[0]*b)+","+Math.round(c[1]*b)+","+Math.round(c[2]*b)+","+a+")");
  }
  if(w.tcase)i.style.textTransform={upper:"uppercase",lower:"lowercase",title:"capitalize",none:"none"}[w.tcase]||"none";
  if(w.fs)i.style.fontSize=w.fs+"px";
  if(w.ls)i.style.letterSpacing=w.ls+"px";
  if(w.sc!==undefined){
   if(w.sc==="none"){i.style.webkitTextStroke="0";i.style.textShadow="none"}
   else{i.style.webkitTextStroke=((w.sw===undefined?8:w.sw)/6)+"px "+w.sc;i.style.paintOrder="stroke fill";i.style.textShadow="none"}
  }
  if(w.hl&&w.hc)i.style.background=w.hc;
 }
 var lines=document.querySelectorAll("#caps .line");
 for(var li=0;li<lines.length;li++){
  var f=S.lines[li]&&S.lines[li][0];
  if(f&&f.al){lines[li].style.width="100%";lines[li].style.justifyContent={left:"flex-start",center:"center",right:"flex-end"}[f.al]}
 }
}

/* kis par lagega */
function tg(){var a=[];S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});return a}
function set(k,v){tg().forEach(function(w){w[k]=v});render()}
function first(k,d){var a=tg();return a.length&&a[0][k]!==undefined?a[0][k]:d}
function sl(lbl,k,mn,mx,val){return '<div class="lbl" style="display:flex;justify-content:space-between"><span>'+lbl+'</span><span id="v_'+k+'">'+val+'</span></div><input type="range" min="'+mn+'" max="'+mx+'" value="'+val+'" data-k="'+k+'">'}
function sws(attr,cur,extra){return '<div class="chips">'+(extra||"")+SW.map(function(c){return '<button class="sw" style="background:'+c+(cur===c?";border-color:#ff4f81":"")+'" data-'+attr+'="'+c+'"></button>'}).join("")+'</div>'}

/* panel */
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-sty" style="height:58%"><div class="sh"><span>Style</span><button onclick="sheet()">✕</button></div><div class="chips" id="stab" style="padding:0 14px;flex-wrap:nowrap;overflow-x:auto;margin:0"></div><div class="lbl" id="stg" style="padding:0 14px;color:#ffd24a"></div><div class="sb" id="stb"></div></div>');
var bar=document.querySelector(".bar");
var sb=document.createElement("button");sb.className="hot";sb.innerHTML="<i>🎨</i>Style";sb.onclick=function(){sheet("sty")};
bar.insertBefore(sb,bar.children[2]||null);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="sty")ren()};

function ren(){
 q("stab").innerHTML=TABS.map(function(t){return '<button class="tab'+(t===tab?" on":"")+'" data-tab="'+t+'">'+t+'</button>'}).join("");
 stg();
 var h="";
 if(tab==="Color"){
  h+='<div id="pk" style="height:120px;border-radius:12px;position:relative;touch-action:none;background:linear-gradient(to bottom,rgba(255,255,255,0),#fff),linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)"></div><div class="lbl">Ya ready rang</div>'+sws("col",first("col","")) +sl("Brightness","br",0,100,first("br",100))+sl("Opacity","op",0,100,first("op",100));
 }
 if(tab==="Font"){
  var cust=Object.keys(FONTS).filter(function(k){return PRE.indexOf(k)<0&&!GN[k]});
  h+='<div class="chips">'+["Custom","Presets","Hindi","English"].map(function(t){return '<button class="chip'+(ftab===t?" on":"")+'" data-ftab="'+t+'">'+t+'</button>'}).join("")+'</div>';
  var list=ftab==="Custom"?cust:ftab==="Presets"?PRE:GF[ftab].map(function(f){return f[0]});
  var cur=first("font","Sans");
  h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">'+list.map(function(n){return '<button class="fb'+(cur===n?" on":"")+'" data-fnt="'+n+'" style="font-family:'+FONTS[n]+'">'+n+'</button>'}).join("")+'</div>';
  if(ftab==="Custom"){h+=(cust.length?"":'<div class="lbl">Abhi koi apna font nahi jora.</div>')+'<button class="chip" style="margin-top:10px" data-addfont="1">➕ Font file jodo (.ttf / .otf)</button>'}
 }
 if(tab==="Text"){
  var tc=first("tcase","none");
  h+='<div class="chips" style="gap:8px">'+[["none","—"],["upper","AA"],["lower","aa"],["title","Aa"]].map(function(c){return '<button class="big'+(tc===c[0]?" on":"")+'" data-case="'+c[0]+'">'+c[1]+'</button>'}).join("")+'</div><div class="lbl">None / UPPERCASE / lowercase / Title Case</div>'+sl("Font Size","fs",10,60,first("fs",20));
 }
 if(tab==="Stroke"){
  var sc=first("sc","none");
  h+=sws("sc",sc,'<button class="sw'+'" style="background:#23262f;color:#fff;font-size:14px'+(sc==="none"?";border-color:#ff4f81":"")+'" data-sc="none">⌀</button>');
  h+='<div class="chips" style="gap:8px">'+[["Small",8],["Medium",16],["Large",24]].map(function(c){return '<button class="big" data-sz="'+c[1]+'">'+c[0]+'</button>'}).join("")+'</div>'+sl("Stroke Weight","sw",0,30,first("sw",8));
 }
 if(tab==="Spacing"){
  var al=first("al","center");
  h+='<div class="lbl">Text Align (line ke pehle shabd se chalta hai)</div><div class="chips" style="gap:8px">'+[["left","⬅ Left"],["center","⬌ Center"],["right","Right ➡"]].map(function(c){return '<button class="big'+(al===c[0]?" on":"")+'" data-al="'+c[0]+'" style="font-size:13px">'+c[1]+'</button>'}).join("")+'</div>'+sl("Letter spacing","ls",-2,12,first("ls",0));
 }
 if(tab==="Highlight"){
  var hc=first("hc","#ffd24a");
  h+='<div class="lbl">Highlight ka rang</div>'+sws("hc",hc)+'<div class="lbl">Shabd dabao, highlight on ya off hoga</div>';
  S.lines.forEach(function(l,li){
   h+='<div class="hrow"><b>'+tm(l[0]&&l[0].ts)+'</b><div>'+l.map(function(w,wi){return '<button class="hw'+(w.hl?" on":"")+'" data-hw="'+li+"-"+wi+'">'+w.t+'</button>'}).join("")+'</div></div>';
  });
  if(!S.lines.length)h+='<div class="lbl">Pehle captions banao.</div>';
 }
 q("stb").innerHTML=h;
 var pk=q("pk");
 if(pk){
  var go=function(e){var r=pk.getBoundingClientRect();var x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));set("col",hsv(x*360,1-y,1))};
  var dn=false;
  pk.addEventListener("pointerdown",function(e){dn=true;try{pk.setPointerCapture(e.pointerId)}catch(x){}go(e)});
  pk.addEventListener("pointermove",function(e){if(dn)go(e)});
  pk.addEventListener("pointerup",function(){dn=false});
 }
}
function stg(){q("stg").textContent=S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Kuch select nahi: saare captions par lagega"}
setInterval(function(){if(q("sh-sty").classList.contains("on"))stg()},500);

var body=q("stb"),tabs=q("stab");
tabs.addEventListener("click",function(e){var t=e.target.closest("[data-tab]");if(t){tab=t.dataset.tab;ren()}});
body.addEventListener("click",function(e){
 var t=e.target.closest("button");if(!t)return;
 var d=t.dataset,sc=body.scrollTop,did=true;
 if(d.ftab)ftab=d.ftab;
 else if(d.col)set("col",d.col);
 else if(d.fnt)set("font",d.fnt);
 else if(d.case)set("tcase",d.case);
 else if(d.sc)set("sc",d.sc);
 else if(d.sz){set("sw",+d.sz);if(first("sc","none")==="none")set("sc","#000000")}
 else if(d.al)set("al",d.al);
 else if(d.hc){S.lines.forEach(function(l){l.forEach(function(w){w.hc=d.hc})});render()}
 else if(d.hw){var p=d.hw.split("-"),w=S.lines[+p[0]][+p[1]];w.hl=!w.hl;render()}
 else if(d.addfont){sheet("fnt");return}
 else did=false;
 if(did){ren();body.scrollTop=sc}
});
body.addEventListener("input",function(e){
 var t=e.target,k=t.dataset.k;if(!k)return;
 set(k,+t.value);
 var v=q("v_"+k);if(v)v.textContent=t.value;
});
})();
