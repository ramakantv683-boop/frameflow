(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
if(!ed||!q("sh-cap")||!q("tools2"))return;

var P={
wave:"M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3",
sel:"M5 3l14 7-6 2-2 6z",
kbd:"M4 6h16v12H4zM8 10h.01M12 10h.01M16 10h.01M8 14h8",
tpl:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
color:"M12 21a9 9 0 100-18 9 9 0 000 18zM12 3v18M3 12h18",
font:"M5 19l5-14 5 14M7 14h6M18 9v10M16 11h4",
fmt:"M4 6h16M4 12h10M4 18h14",
anim:"M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5l6 3.5-6 3.5z",
more:"M5 12h.01M12 12h.01M19 12h.01",
plus:"M12 5v14M5 12h14",
text:"M5 6V4h14v2M12 4v16M9 20h6"
};
function ic(n,s){s=s||22;return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+P[n]+'"/></svg>'}

var TABS=[["auto","Auto","wave"],["select","Select","sel"],["edit","Edit","kbd"],["tpl","Templates","tpl"],["color","Color","color"],["font","Font","font"],["fmt","Format","fmt"],["anim","Animate","anim"],["more","More","more"],["add","＋ Text","plus"]];
var cur="auto",ct="TEXT",at="in",tplWhich="tm2";

var st=document.createElement("style");
st.textContent=".sheet.moved{display:none!important}"
+"#sh-txs{height:68%;display:flex;flex-direction:column}"
+"#txtab{display:flex;overflow-x:auto;gap:4px;padding:0 10px 8px;flex:none}"
+".txb{flex:0 0 66px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:700;color:#9aa0b4;background:none;border:0;padding:2px 0}"
+".txb i{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}"
+".txb.on{color:#fff}.txb.on i{background:linear-gradient(135deg,#8b6cff,#ff4f9a);color:#fff}"
+"#txpg{flex:1;overflow-y:auto;padding:0 14px 16px;min-height:0}#txpg .pg{display:none}#txpg .pg.on{display:block}"
+"#txpg .sb,#txpg #stb{overflow:visible!important;flex:none!important;padding:0!important}"
+"#txs .lbl,#txpg .lbl{font-size:11.5px}"
+".swr{display:flex;gap:7px;overflow-x:auto;padding:6px 0}.swr .sw{flex:none;width:32px;height:32px;border-radius:9px}"
+".cpk{position:relative;overflow:hidden;background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)!important}.cpk input{position:absolute;inset:0;opacity:0;width:100%;height:100%}"
+".fnr{display:block;width:100%;text-align:center;padding:12px 6px;font-size:18px;color:#cfd3e4;border-radius:12px;background:none;border:0}.fnr.on{color:#2ee6c5;background:rgba(255,255,255,.06)}"
+".lbg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.lbc{height:56px;border-radius:12px;background:#23262f;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#fff}.lbc.on{border-color:#ff4f9a}"
+".ang{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.anc{height:74px;border-radius:14px;background:#23262f;border:2px solid transparent;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:9px}.anc span{font-size:20px;font-weight:800;display:inline-block}.anc.on{border-color:#ff4f9a}"
+".fmr{display:flex;gap:8px;margin:10px 0}.fmr button{flex:1;padding:12px 0;border-radius:12px;background:#23262f;color:#dfe2ee;font-weight:800;font-size:15px;border:2px solid transparent}.fmr button.on{border-color:#ff4f9a;color:#fff}"
+"#txpg input[type=range]{width:100%}";
document.head.appendChild(st);

ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-txs"><div class="sh"><span>Text</span><button type="button" onclick="sheet()">✕</button></div><div id="txtab"></div><div id="txpg">'
+'<div class="pg" data-p="auto"></div><div class="pg" data-p="select"></div><div class="pg" data-p="edit"></div>'
+'<div class="pg" data-p="tpl"><div class="chips" style="margin-bottom:8px"><button type="button" class="chip" data-tw="ttm">Classic · 225</button><button type="button" class="chip" data-tw="tm2">Plus · 516</button></div><div id="tpA"></div><div id="tpB"></div></div>'
+'<div class="pg" data-p="color"></div><div class="pg" data-p="font"></div><div class="pg" data-p="fmt"></div><div class="pg" data-p="anim"></div><div class="pg" data-p="more"></div></div></div>');
q("txtab").innerHTML=TABS.map(function(t){return '<button type="button" class="txb" data-t="'+t[0]+'"><i>'+ic(t[2],20)+'</i><span>'+t[1]+'</span></button>'}).join("");
function pg(n){return document.querySelector('#txpg .pg[data-p="'+n+'"]')}

/* purane panel ka saamaan yahan le aao */
function host(sheetId,dest){
 var s=q(sheetId);if(!s||!dest)return;
 [].slice.call(s.children).forEach(function(ch){
  if(ch.classList.contains("sh")||ch.classList.contains("seg"))return;
  dest.appendChild(ch);
 });
 s.classList.add("moved");
}
host("sh-cap",pg("auto"));host("sh-sel",pg("select"));host("sh-txt",pg("edit"));
host("sh-ttm",q("tpA"));host("sh-tm2",q("tpB"));host("sh-sty",pg("more"));
var fn0=q("sh-fnt");if(fn0)fn0.classList.add("moved");

/* ---------- caption ke shabd ---------- */
function tw(){var a=[];S.lines.forEach(function(l,li){l.forEach(function(w,wi){if(!S.picked.size||S.picked.has(li+"-"+wi))a.push(w)})});return a}
function setP(fn){var ws=tw();if(!ws.length)return toast("Pehle captions banao");ws.forEach(fn);render()}
function first(k,d){var a=tw();return a.length&&a[0][k]!==undefined?a[0][k]:d}
function note(){return '<div class="lbl" style="color:#ffd24a">'+(S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Kuch select nahi: saare captions par lagega")+'</div>'}
var COLS=["#ffffff","#d9d9d9","#9a9a9a","#666666","#000000","#ffd1d9","#ff8a80","#ff5252","#ff1f3d","#b01c1c","#ffe0b3","#ffcc80","#ff9a3c","#ff6a00","#ffe600","#fff59d","#b9f6ca","#4cff1f","#16a34a","#00cfff","#7dd3fc","#0a4bff","#8a2bff","#c471ed","#ff4f9a","#f9a8d4"];
function sws(attr,cur0){return '<div class="swr">'+COLS.map(function(c){return '<button type="button" class="sw" style="background:'+c+(cur0===c?";outline:2px solid #fff":"")+'" data-'+attr+'="'+c+'"></button>'}).join("")+'<label class="sw cpk"><input type="color" data-pk="'+attr+'" value="#ffffff"></label></div>'}
function rng(lbl,k,mn,mx,val){return '<div class="lbl" style="display:flex;justify-content:space-between"><span>'+lbl+'</span><span id="v_'+k+'">'+val+'</span></div><input type="range" min="'+mn+'" max="'+mx+'" value="'+val+'" data-k="'+k+'" style="accent-color:#ff4f9a">'}

/* ---------- Color ---------- */
var LBL=[
{n:"None"},
{n:"White pill",bg:"#ffffff",c:"#111111",r:"999px"},
{n:"Black box",bg:"#000000",c:"#ffffff",r:"4px"},
{n:"Black pill",bg:"#000000",c:"#ffffff",r:"999px"},
{n:"Yellow",bg:"#ffe600",c:"#111111",r:"6px"},
{n:"Yellow pill",bg:"#ffb800",c:"#111111",r:"999px",bd:"3px solid #000"},
{n:"Red slant",bg:"#ff1f3d",c:"#ffffff",r:"0",clip:"polygon(8% 0,100% 0,92% 100%,0 100%)"},
{n:"Gradient",bg:"linear-gradient(90deg,#6a5cff,#ff3d7f)",c:"#ffffff",r:"999px"},
{n:"Glass",bg:"rgba(0,0,0,.55)",c:"#ffffff",r:"12px"},
{n:"Blue",bg:"#2563eb",c:"#ffffff",r:"8px"},
{n:"Green",bg:"#16a34a",c:"#ffffff",r:"8px"},
{n:"Pink",bg:"#ff4f9a",c:"#ffffff",r:"999px"}
];
function bcolor(){
 var h=note()+'<div class="chips">'+["TEXT","BORDER","SHADOW","GLOW","LABEL","OPACITY"].map(function(n){return '<button type="button" class="chip'+(n===ct?" on":"")+'" data-ct="'+n+'">'+n+'</button>'}).join("")+'</div>';
 if(ct==="TEXT")h+='<div class="chips"><button type="button" class="chip" data-tc="auto">Auto</button></div>'+sws("tc",first("col",""));
 else if(ct==="BORDER"){var b=first("bd",null);h+='<div class="chips"><button type="button" class="chip" data-bn="1">Border hatao</button></div>'+sws("bc",b?b.c:"")+rng("Border width","bw",0,30,b?b.w:0)}
 else if(ct==="SHADOW"){var s=first("sh",null);h+='<div class="chips"><button type="button" class="chip" data-sn="1">Shadow hatao</button></div>'+sws("sc",s?s.c:"")+rng("Blur","sb",0,30,s?s.b:6)+rng("Left / Right","sx",-20,20,s?s.x:2)+rng("Upar / Neeche","sy",-20,20,s?s.y:2)}
 else if(ct==="GLOW"){var g=first("gl",null);h+='<div class="chips"><button type="button" class="chip" data-gn="1">Glow hatao</button></div>'+sws("gc",g?g.c:"")+rng("Glow size","gs",0,40,g?g.s:10)}
 else if(ct==="LABEL"){var li=first("lb",0);h+='<div class="lbg">'+LBL.map(function(x,i){var sty=x.bg?"background:"+x.bg+";color:"+x.c+";border-radius:"+(x.r==="999px"?"999px":x.r)+";padding:3px 10px;"+(x.bd?"border:"+x.bd+";":"")+(x.clip?"clip-path:"+x.clip+";":""):"";return '<button type="button" class="lbc'+(i===li?" on":"")+'" data-lb="'+i+'"><span style="'+sty+'">'+(i?"Aa":"⌀")+'</span></button>'}).join("")+'</div>'}
 else h+=rng("Opacity","o2",0,100,first("o2",100));
 pg("color").innerHTML=h;
}

/* ---------- Font ---------- */
function bfont(){
 var names=Object.keys(FONTS),curF=first("font","Sans");
 var h=note()+'<label class="file" style="margin:6px 0">＋ Add font (.ttf / .otf)<input type="file" accept=".ttf,.otf,.woff,.woff2" hidden id="txff"></label>';
 h+=names.map(function(n){return '<button type="button" class="fnr'+(n===curF?" on":"")+'" data-fnt="'+n+'" style="font-family:'+FONTS[n]+'">'+n+'</button>'}).join("");
 pg("font").innerHTML=h;
}
function addFont(f){
 var name=f.name.replace(/\.[^.]+$/,"").replace(/[^\w\- ]/g,"").trim()||("Font"+Date.now());
 f.arrayBuffer().then(function(buf){
  var ff=new FontFace(name,buf.slice(0));
  return ff.load().then(function(){
   document.fonts.add(ff);FONTS[name]="'"+name+"'";
   try{
    var r=indexedDB.open("frameflow_fonts",1);
    r.onupgradeneeded=function(){r.result.createObjectStore("f",{keyPath:"name"})};
    r.onsuccess=function(){try{r.result.transaction("f","readwrite").objectStore("f").put({name:name,buf:buf})}catch(e){}};
   }catch(e){}
   toast("Font jud gaya: "+name);bfont();
  });
 }).catch(function(){toast("Ye font nahi chala")});
}

/* ---------- Format ---------- */
function bfmt(){
 var al=first("al","center");
 var h=note()+rng("Font size","fs",8,120,first("fs",20))+rng("Line spacing","lh",0,40,first("lh",0))+rng("Letter spacing","ls",-2,20,first("ls",0));
 h+='<div class="fmr"><button type="button" data-fm="b" class="'+(first("b",false)?"on":"")+'">B</button><button type="button" data-fm="it" class="'+(first("it",false)?"on":"")+'" style="font-style:italic">I</button><button type="button" data-fm="ul" class="'+(first("ul",false)?"on":"")+'" style="text-decoration:underline">U</button><button type="button" data-fm="up" class="'+(first("tcase","none")==="upper"?"on":"")+'">AA</button></div>';
 h+='<div class="fmr"><button type="button" data-al="left" class="'+(al==="left"?"on":"")+'">Left</button><button type="button" data-al="center" class="'+(al==="center"?"on":"")+'">Center</button><button type="button" data-al="right" class="'+(al==="right"?"on":"")+'">Right</button></div>';
 h+='<div class="lbl">ABC curve abhi nahi hai.</div>';
 pg("fmt").innerHTML=h;
}

/* ---------- Animate ---------- */
var AN=["Pop","Slide Up","Fade","Zoom","Bounce","Flip X","Blur In","Shake","Spin","Drop","Slide L","Slide R","Flip Y","Rotate Pop","Spacing","Skew","Scale Y","Scale X","Wipe R","Wipe Down","Glitch","Float","Pulse","Swing","3D In","Zoom Out","Flicker","Rise","Spin Small","Bright","Spring","Jelly","Overshoot","Open Centre","Circle Reveal","Diamond","Blur Up","Blur Down","Flip Down","Drop Bounce","Spin In","Stretch","Squash","Glow In","Wobble","Rubber","Flip Card","Roll In","Swing Corner","Settle","Shake In","Rise Soft","Grow Up","Bright Slide","Neon Flicker","Glitch In","Pop Rotate","Fall Rotate","Flip X Down","Spin Pop"];
var LOOPS=[7,21,22,23,26,44];
function banim(){
 var an=first("an",null)||{},curK=an[at];
 var h=note()+'<div class="chips">'+[["in","IN"],["out","OUT"],["loop","LOOP"]].map(function(x){return '<button type="button" class="chip'+(at===x[0]?" on":"")+'" data-at="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div><div class="ang"><button type="button" class="anc'+(curK===undefined?" on":"")+'" data-an="-1"><span>⌀</span>None</button>';
 var list=at==="loop"?LOOPS:AN.map(function(_,i){return i});
 list.forEach(function(k){h+='<button type="button" class="anc'+(curK===k?" on":"")+'" data-an="'+k+'"><span style="animation:ta'+k+' 1.5s infinite">Aa</span>'+AN[k]+'</button>'});
 pg("anim").innerHTML=h+'</div><div class="lbl">IN: shabd aate waqt. OUT: jaate waqt. LOOP: bolte waqt chalta rehta hai. Har akshar alag (Single Letter) abhi nahi hai.</div>';
}

/* ---------- kholna ---------- */
function build(n){
 if(n==="color")bcolor();else if(n==="font")bfont();else if(n==="fmt")bfmt();else if(n==="anim")banim();
}
function setTab(n){
 if(n==="add"){
  window.sheet();
  var ad=document.querySelector("#lb [data-act='addtxt']");if(ad)ad.click();
  window.sheet("lay");return;
 }
 cur=n;
 [].forEach.call(document.querySelectorAll("#txtab .txb"),function(b){b.classList.toggle("on",b.dataset.t===n)});
 [].forEach.call(document.querySelectorAll("#txpg .pg"),function(p){p.classList.toggle("on",p.dataset.p===n)});
 if(n==="tpl"){
  q("tpA").style.display=tplWhich==="ttm"?"block":"none";q("tpB").style.display=tplWhich==="tm2"?"block":"none";
  [].forEach.call(document.querySelectorAll('#txpg [data-tw]'),function(b){b.classList.toggle("on",b.dataset.tw===tplWhich)});
 }
 build(n);
}
var MAP={cap:"auto",sel:"select",txt:"edit",tm2:"tpl",ttm:"tpl",sty:"more",fnt:"font"};
var sh0=window.sheet;
window.sheet=function(n){
 if(MAP[n]){
  if(n==="tm2"||n==="ttm")tplWhich=n;
  sh0(n);
  var s=q("sh-txs");if(s)s.classList.add("on");
  setTab(MAP[n]);
  return;
 }
 sh0(n);
};
q("txtab").addEventListener("click",function(e){
 var b=e.target.closest(".txb");if(!b)return;
 var t=b.dataset.t;
 if(t==="add"){setTab("add");return}
 if(t==="tpl"){window.sheet(tplWhich);return}
 var rev={auto:"cap",select:"sel",edit:"txt",font:"fnt",more:"sty"};
 if(rev[t]){window.sheet(rev[t]);return}
 sh0("txs");setTab(t);
});

/* ---------- clicks ---------- */
q("txpg").addEventListener("click",function(e){
 var t=e.target.closest("button,.sw");if(!t)return;
 var d=t.dataset;
 if(d.tw){window.sheet(d.tw);return}
 if(d.ct){ct=d.ct;bcolor();return}
 if(d.tc){setP(function(w){if(d.tc==="auto")delete w.col;else w.col=d.tc});bcolor();return}
 if(d.bc){setP(function(w){var b=w.bd||{c:d.bc,w:8};b.c=d.bc;if(!b.w)b.w=8;w.bd=b});bcolor();return}
 if(d.bn){setP(function(w){delete w.bd});bcolor();return}
 if(d.sc){setP(function(w){var s=w.sh||{c:d.sc,b:6,x:2,y:2};s.c=d.sc;w.sh=s});bcolor();return}
 if(d.sn){setP(function(w){delete w.sh});bcolor();return}
 if(d.gc){setP(function(w){var g=w.gl||{c:d.gc,s:10};g.c=d.gc;if(!g.s)g.s=10;w.gl=g});bcolor();return}
 if(d.gn){setP(function(w){delete w.gl});bcolor();return}
 if(d.lb!==undefined){setP(function(w){if(+d.lb===0)delete w.lb;else w.lb=+d.lb});bcolor();return}
 if(d.fnt){setP(function(w){w.font=d.fnt});bfont();return}
 if(d.fm){
  var k=d.fm==="up"?"tcase":d.fm,on=t.classList.contains("on");
  setP(function(w){if(d.fm==="up")w.tcase=on?"none":"upper";else w[k]=!on});
  bfmt();return;
 }
 if(d.al){setP(function(w){w.al=d.al});bfmt();return}
 if(d.at){at=d.at;banim();return}
 if(d.an!==undefined){
  setP(function(w){var a=w.an||{};if(+d.an<0)delete a[at];else a[at]=+d.an;w.an=a});
  banim();return;
 }
});
q("txpg").addEventListener("input",function(e){
 var t=e.target;
 if(t.dataset&&t.dataset.pk){
  var col=t.value,a=t.dataset.pk;
  if(a==="tc")setP(function(w){w.col=col});
  else if(a==="bc")setP(function(w){var b=w.bd||{c:col,w:8};b.c=col;if(!b.w)b.w=8;w.bd=b});
  else if(a==="sc")setP(function(w){var s=w.sh||{c:col,b:6,x:2,y:2};s.c=col;w.sh=s});
  else if(a==="gc")setP(function(w){var g=w.gl||{c:col,s:10};g.c=col;if(!g.s)g.s=10;w.gl=g});
  return;
 }
 var k=t.dataset&&t.dataset.k;if(!k)return;
 var v=+t.value,lb=q("v_"+k);if(lb)lb.textContent=v;
 if(k==="bw")setP(function(w){var b=w.bd||{c:"#000000",w:0};b.w=v;if(v>0)w.bd=b;else delete w.bd});
 else if(k==="sb")setP(function(w){var s=w.sh||{c:"#000000",b:6,x:2,y:2};s.b=v;w.sh=s});
 else if(k==="sx")setP(function(w){var s=w.sh||{c:"#000000",b:6,x:2,y:2};s.x=v;w.sh=s});
 else if(k==="sy")setP(function(w){var s=w.sh||{c:"#000000",b:6,x:2,y:2};s.y=v;w.sh=s});
 else if(k==="gs")setP(function(w){var g=w.gl||{c:"#ffffff",s:0};g.s=v;if(v>0)w.gl=g;else delete w.gl});
 else if(k==="o2")setP(function(w){w.o2=v});
 else if(k==="fs"||k==="ls")setP(function(w){w[k]=v});
 else if(k==="lh")setP(function(w){w.lh=v});
});
q("txpg").addEventListener("change",function(e){
 if(e.target.id==="txff"&&e.target.files[0])addFont(e.target.files[0]);
});
setInterval(function(){
 var s=q("sh-txs");if(!s||!s.classList.contains("on"))return;
 [].forEach.call(document.querySelectorAll("#txpg .pg.on > .lbl:first-child"),function(l){
  if(l.textContent.indexOf("shabd")>-1||l.textContent.indexOf("select")>-1)l.textContent=S.picked.size?S.picked.size+" shabd select hain, sirf unpar lagega":"Kuch select nahi: saare captions par lagega";
 });
},500);

/* ---------- caption par asar ---------- */
function wordOf(o){var p=o.dataset.id.split("-");return S.lines[+p[0]]&&S.lines[+p[0]][+p[1]]}
var r0=window.render;
window.render=function(){
 r0();
 var els=document.querySelectorAll("#caps .w");
 for(var n=0;n<els.length;n++){
  var o=els[n],w=wordOf(o);if(!w)continue;
  var i=o.firstChild;if(!i)continue;
  if(w.it)i.style.fontStyle="italic";
  if(w.ul)i.style.textDecoration="underline";
  if(w.lh)i.style.lineHeight=String(1.25+w.lh/25);
  if(w.bd&&w.bd.w>0){i.style.webkitTextStroke=(w.bd.w/6)+"px "+w.bd.c;i.style.paintOrder="stroke fill"}
  var sh=[];
  if(w.sh)sh.push(w.sh.x+"px "+w.sh.y+"px "+w.sh.b+"px "+w.sh.c);
  if(w.gl&&w.gl.s>0)sh.push("0 0 "+w.gl.s+"px "+w.gl.c,"0 0 "+(w.gl.s*2)+"px "+w.gl.c);
  if(sh.length)i.style.textShadow=sh.join(",");
  if(w.lb&&LBL[w.lb]&&LBL[w.lb].bg){
   var L=LBL[w.lb];
   i.style.background=L.bg;i.style.padding="1px 12px";i.style.borderRadius=L.r;
   i.style.setProperty("color",L.c,"important");
   i.style.setProperty("-webkit-text-fill-color",L.c,"important");
   if(L.bd)i.style.border=L.bd;
   if(L.clip)i.style.clipPath=L.clip;
  }
  if(w.o2!==undefined&&w.o2<100)i.style.opacity=String(w.o2/100);
 }
};
var m3=window.mark;
window.mark=function(){
 m3();
 var els=document.querySelectorAll("#caps .w"),t=curT();
 for(var n=0;n<els.length;n++){
  var o=els[n],w=wordOf(o);
  if(!w||!w.an)continue;
  var i=o.firstChild;if(!i)continue;
  var on=o.classList.contains("on"),a=w.an;
  if(!on){if(i.dataset.ai){delete i.dataset.ai;delete i.dataset.ao}continue}
  if(i.dataset.ai!=="1"){
   i.dataset.ai="1";
   var parts=[];
   if(a.in!==undefined)parts.push("ta"+a.in+" .6s both");
   if(a.loop!==undefined)parts.push("ta"+a.loop+" 1.4s ease-in-out "+(a.in!==undefined?".6s":"0s")+" infinite");
   i.style.animation="none";void i.offsetWidth;
   if(parts.length)i.style.animation=parts.join(",");
  }
  if(a.out!==undefined&&w.te!==undefined&&t>=w.te-.35&&i.dataset.ao!=="1"){
   i.dataset.ao="1";
   i.style.animation="none";void i.offsetWidth;
   i.style.animation="ta"+a.out+" .35s reverse both";
  }
 }
};

/* ---------- strip: ek hi Text icon ---------- */
var strip=q("tools2");
var hide=["Text","Captions","Select","Style","Templates","Fonts","Edit Text"],firstB=null;
[].forEach.call(strip.querySelectorAll(".t2"),function(b){
 var sp=b.querySelector("span");
 if(sp&&hide.indexOf(sp.textContent)>-1){if(!firstB)firstB=b;b.style.display="none"}
});
var nb=document.createElement("button");
nb.type="button";nb.className="t2";nb.dataset.mine="1";nb.dataset.s="txs,cap,sel,txt,tm2,ttm,sty,fnt";nb.style.setProperty("--c","#c4b5fd");
nb.innerHTML="<i>"+ic("text",24)+"</i><span>Text</span>";
strip.insertBefore(nb,firstB);
strip.addEventListener("click",function(e){
 var b=e.target.closest(".t2");
 if(!b||!b.dataset.mine)return;
 e.stopPropagation();
 var s=q("sh-txs");
 if(s&&s.classList.contains("on")){window.sheet();return}
 var rev={auto:"cap",select:"sel",edit:"txt",font:"fnt",more:"sty",tpl:tplWhich};
 if(rev[cur])window.sheet(rev[cur]);else{sh0("txs");setTab(cur)}
},true);
})();
