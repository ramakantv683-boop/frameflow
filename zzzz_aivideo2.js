(function(){
if(window.FFV2)return;window.FFV2=1;
var W=1080,H=1920,FPS=20;
var T=[["AI Video jaisa"],["Yellow box","sans-serif","#fff","#ffd60a","box"],["Neon glow","sans-serif","#fff","#39f5ff","glow"],["Red punch","Impact,sans-serif","#fff","#ff2d55","box"],["Gold cinema","serif","#fff8e1","#ffb300","color"],["Green pop","sans-serif","#fff","#3dff7a","color"],["Pink underline","cursive","#fff","#ff5fb0","line"],["Purple pill","sans-serif","#fff","#8b5cf6","pill"],["Outline bold","Impact,sans-serif","#111","#ff7a00","white"],["Minimal","sans-serif","#f4f4f4","#9ad1ff","color"],["Typewriter","monospace","#fff","#c6ff00","box"]];
var TR=["Auto (badalta rahe)","Fade","Slide upar","Slide niche","Slide left","Slide right","Push left","Push upar","Zoom in","Zoom out","Circle","Diamond","Wipe side","Wipe tircha","Blinds","Beech se khule","Spin","Flip","Blur dissolve","Boxes","Flash white"].map(function(n){return[n]});
var FX=[["Auto filter"],["Premium warm","dot","","leak"],["Cinema bars","","rgba(0,40,60,.18)","bars"],["Black & White","","","bw"],["Neon night","bokeh","rgba(140,0,255,.22)",""],["Snow","snow","rgba(90,150,255,.14)",""],["Rain","rain","rgba(0,20,60,.3)",""],["Love hearts","heart","rgba(255,40,120,.12)",""],["Bokeh dream","bokeh","rgba(255,200,120,.12)",""],["Vintage","dot","rgba(150,90,20,.28)","bars"],["Golden light","dot","rgba(255,170,0,.14)","leak"]];
var FONTS=["Poppins","Anton","Bebas Neue","Bangers","Lobster","Pacifico","Permanent Marker","Kalam","Playfair Display","serif","monospace","cursive"];
var COL=[["Template wala",""],["Safed","#ffffff"],["Kala","#111111"],["Peela","#ffd60a"],["Laal","#ff2d55"],["Gulabi","#ff5fb0"],["Narangi","#ff8a00"],["Hara","#3dff7a"],["Aasmani","#39f5ff"],["Neela","#3b82f6"],["Baingani","#a855f7"],["Sunehra","#ffb300"]];
var EMO="😀 😂 🤣 😊 😍 🥰 😘 😎 🤔 😅 😢 😭 😡 😳 🙈 🥺 😴 🤗 👍 👏 🙏 👉 💪 ❤️ 💔 💕 🔥 ✨ ⭐ 🎉 🌹 🎶 💯 😇".split(" ");
var VPOS=[["Purani jagah",0],["Sabse upar",.09],["Upar",.25],["Beech me",.5],["Niche",.72],["Sabse niche",.84]],SIDE=[["Center"],["Left side"],["Right side"]];
var SIZE=[["Bahut chhota",.5],["Chhota",.65],["Thoda chhota",.82],["Normal",1],["Bada",1.25],["Bahut bada",1.5],["Sabse bada",1.8]],MODE=[["Shabd awaaz ke saath"],["Pura caption ek saath"]],LAY=[["Purana (upar-niche)"],["Line wala"]];
var items=[],lines=[],scenes=[],buf=null,ac=null,src=null,t0=0,raf=0,on=false,busy=false,media0=null,now=0,G=[0,0],P=[0,0,3,0,0];
var fl=document.createElement("link");fl.rel="stylesheet";
fl.href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;900&family=Anton&family=Bebas+Neue&family=Bangers&family=Lobster&family=Pacifico&family=Permanent+Marker&family=Kalam:wght@700&family=Playfair+Display:wght@900&display=swap";
document.head.appendChild(fl);
function loadFonts(){if(!document.fonts)return Promise.resolve();return Promise.all(FONTS.slice(0,9).map(function(f){return document.fonts.load('900 80px "'+f+'"').catch(function(){})}))}
function famOf(i){var f=FONTS[i-1];return f==="serif"||f==="monospace"||f==="cursive"?f:'"'+f+'",sans-serif'}
function styleOf(l){var st=l.st||[0,0],c=st[0]||G[0],f=st[1]||G[1];return{c:c?COL[c][1]:"",f:f?famOf(f):""}}
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
var IN="width:100%;box-sizing:border-box;min-height:44px;border-radius:12px;border:1px solid #384052;background:#1b202b;color:#fff;padding:8px;margin:5px 0";
var BT="width:100%;min-height:48px;border:0;border-radius:14px;background:#5ee0c1;color:#0b2a23;font-weight:700;margin:5px 0";
function inp(type,ph){var e=el("input",IN);e.type=type;if(ph)e.placeholder=ph;return e}
function sel(arr){var s=el("select",IN);arr.forEach(function(a,i){s.add(new Option(a[0],i))});return s}
function add(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p}
var fab=el("button","position:fixed;right:10px;top:65%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#5ee0c1;color:#0b2a23;font-weight:800","AI Video 2");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#12151c;color:#fff;overflow:auto;padding:14px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BT,"✕ Band karo"),pics=inp("file"),media=inp("file"),logo=inp("text","Logo naam"),key=inp("password","Groq key");
pics.accept="image/*";pics.multiple=true;media.accept="audio/*,video/*";
var go=el("button",BT,"Captions banao"),msg=el("div","color:#ffd66b;font-size:14px;margin:8px 0"),ed=el("div","display:none");
var cv=el("canvas","display:block;width:100%;max-width:300px;margin:0 auto;border-radius:14px");cv.width=W;cv.height=H;
var play=el("button",BT,"▶ Play / Stop"),bar=inp("range"),strip=el("div","display:flex;gap:2px;height:56px;margin:4px 0");
var tpl=sel(T),trAll=sel(TR),fxAll=sel(FX),quality=sel([["4K (2160x3840)"],["1080p (tez)"]]);
var tick=el("input","width:22px;height:22px;vertical-align:middle");tick.type="checkbox";
var tickRow=add(el("label","display:block;padding:10px 0"),tick,el("span",""," Colour filter aur effects lagao"));fxAll.style.display="none";
var tabI=el("button",BT,"🖼 Images"),tabW=el("button",BT,"✏️ Words"),pI=el("div"),pW=el("div","display:none");
var save=el("button",BT+";background:#ffd60a","⬇ Video save karo"),pick=inp("file");pick.accept="image/*";
bar.min=0;bar.step=.05;
add(ed,cv,play,bar,strip,el("div","","Caption style"),tpl,el("div","","Transition (sab par)"),trAll,tickRow,fxAll,el("div","","Export quality"),quality,save,add(el("div","display:flex;gap:8px"),tabI,tabW),pI,pW);
add(box,close,el("div","","Images"),pics,el("div","","Audio ya video (3 minute tak)"),media,logo,key,go,msg,ed);
add(document.body,fab,box);
var g=cv.getContext("2d");
function say(t){msg.textContent=t}
function stop(){on=false;cancelAnimationFrame(raf);if(src){src.onended=null;try{src.stop()}catch(e){}src=null}}
fab.onclick=function(){box.style.display="block";try{key.value=key.value||localStorage.getItem("ff_groq")||"";logo.value=logo.value||localStorage.getItem("ff_logo")||""}catch(e){}};
close.onclick=function(){stop();box.style.display="none"};
function wav(p){
 var n=p.length,d=new DataView(new ArrayBuffer(44+n*2));
 function s(o,t){for(var i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");d.setUint32(4,36+n*2,true);s(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
 d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,"data");d.setUint32(40,n*2,true);
 for(var i=0;i<n;i++)d.setInt16(44+i*2,Math.max(-1,Math.min(1,p[i]))*32767,true);
 return new Blob([d.buffer],{type:"audio/wav"});
}
var IV={"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri"};
var MA={"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri"};
var CO={"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"};
function tr(s){
 if(!/[ऀ-ॿ]/.test(s))return s;
 var c=Array.from(s.normalize("NFD").replace(/़/g,"").replace(/।/g,"")),o="";
 for(var i=0;i<c.length;i++){var h=c[i],n=c[i+1];
  if(CO[h]){o+=CO[h];if(MA[n]){o+=MA[n];i++}else if(n==="्")i++;else if(n&&/[ऀ-ॿ]/.test(n))o+="a"}
  else if(IV[h])o+=IV[h];else if(h==="ं"||h==="ँ")o+="n";else o+=h}
 return o.replace(/aa$/,"a");
}
async function groq(path,body,json){
 var h={Authorization:"Bearer "+key.value.replace(/[^\x21-\x7e]/g,"")};if(json)h["Content-Type"]="application/json";
 var r=await fetch("https://api.groq.com/openai/v1/"+path,{method:"POST",headers:h,body:body});
 if(!r.ok)throw new Error("Groq "+r.status+" "+(await r.text()).slice(0,140));
 return r.json();
}
function img(f){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error("Image nahi khuli"))};i.src=URL.createObjectURL(f)})}

go.onclick=async function(){
 if(busy)return;
 var m=media.files[0];
 if(!pics.files.length||!m||!key.value.trim())return say("Images, audio/video aur Groq key teeno chahiye.");
 busy=true;stop();ed.style.display="none";
 try{
  try{localStorage.setItem("ff_groq",key.value.trim());localStorage.setItem("ff_logo",logo.value)}catch(e){}
  say("Audio nikal raha hai...");
  var imgs=await Promise.all(Array.from(pics.files).map(img));
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  buf=await ac.decodeAudioData(await m.arrayBuffer());media0=m;
  if(buf.duration>185)throw new Error("3 minute se chhoti file chuno.");
  var off=new OfflineAudioContext(1,Math.ceil(buf.duration*16000),16000),s=off.createBufferSource();
  s.buffer=buf;s.connect(off.destination);s.start();
  var pcm=(await off.startRendering()).getChannelData(0);
  say("Captions ban rahe hain...");
  var fd=new FormData();fd.append("file",wav(pcm),"a.wav");
  [["model","whisper-large-v3"],["response_format","verbose_json"],["timestamp_granularities[]","word"]].forEach(function(a){fd.append(a[0],a[1])});
  var words=((await groq("audio/transcriptions",fd)).words||[]).map(function(w){return{w:tr(w.word.trim()),s:w.start,e:w.end}});
  if(!words.length)throw new Error("Koi shabd nahi mila.");
  lines=[];G=[0,0];P=[0,0,3,0,0];var c=[];
  function push(){lines.push({s:c[0].s,e:c[c.length-1].e,w:c,st:[0,0]});c=[]}
  words.forEach(function(w){var l=c[c.length-1];if(l&&(c.length>=4||w.s-l.e>.6))push();c.push(w)});push();
  say("AI important shabd chun raha hai...");
  try{
   var r=await groq("chat/completions",JSON.stringify({model:"openai/gpt-oss-120b",reasoning_effort:"low",response_format:{type:"json_object"},messages:[{role:"user",content:"Pick caption words to emphasise. About 1 per 4 words to highlight, fewer to make big. Reply only JSON {\"highlight\":[indexes],\"big\":[indexes]}\n"+words.map(function(w,i){return i+":"+w.w}).join(" ")}]}),true);
   var j=JSON.parse(r.choices[0].message.content);
   j.highlight.forEach(function(x){if(words[x])words[x].h=1});j.big.forEach(function(x){if(words[x])words[x].b=1});
  }catch(e){}
  await loadFonts();
  var n=Math.min(imgs.length,lines.length);
  items=imgs.map(function(im,i){return{im:im,line:i<n?Math.floor(i*lines.length/n):-1,tr:0,fx:0}});
  bar.max=buf.duration;now=Math.min(1,buf.duration);ed.style.display="block";
  ui();say("Taiyaar. Words aur images check karo, phir save karo.");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};

function build(){
 scenes=items.filter(function(x){return x.line>=0}).sort(function(a,b){return a.line-b.line})
  .map(function(x){return{s:lines[x.line].s,im:x.im,tr:x.tr,fx:x.fx}});
 if(scenes.length)scenes[0].s=0;
}
function show(t){now=t;bar.value=t;build();draw(t)}
function seek(t){stop();show(t)}
function strips(){
 build();strip.textContent="";
 scenes.forEach(function(s,i){
  var end=scenes[i+1]?scenes[i+1].s:buf.duration,d=el("div","border-radius:6px;background:center/cover url("+s.im.src+");min-width:4px");
  d.style.flex=Math.max(.1,end-s.s);d.onclick=function(){seek(Math.min(end-.05,s.s+1.3))};strip.appendChild(d);
 });
}
function ui(){
 pI.textContent="";pW.textContent="";
 items.forEach(function(it){
  var row=el("div","display:flex;gap:10px;align-items:center;border-bottom:1px solid #2a3040;padding:6px 0");
  var th=el("img","width:64px;height:100px;object-fit:cover;border-radius:8px");th.src=it.im.src;
  th.onclick=function(){if(busy)return;pick.value="";pick.onchange=async function(){if(!pick.files[0])return;it.im=await img(pick.files[0]);ui()};pick.click()};
  var ls=el("select",IN),ts=sel(TR),fs=sel(FX);ls.add(new Option("Ye image hatao",-1));
  lines.forEach(function(l,k){ls.add(new Option((k+1)+". ["+l.s.toFixed(1)+"s] "+text(l),k))});
  ts.options[0].text="Transition: upar wala";fs.options[0].text="Filter: upar wala";
  ls.value=it.line;ts.value=it.tr;fs.value=it.fx;
  function look(){seek(it.line>=0?lines[it.line].s+.5:now)}
  ls.onchange=function(){it.line=+ls.value;strips();look()};
  ts.onchange=function(){it.tr=+ts.value;look()};
  fs.onchange=function(){it.fx=+fs.value;look()};
  var right=add(el("div","flex:1;min-width:0"),ls,ts);if(tick.checked)right.appendChild(fs);
  add(row,add(el("div","text-align:center;font-size:12px"),th,el("div","","Badlo")),right);
  pI.appendChild(row);
 });
 var keep=inp("hidden");
 function note(){keep.value=JSON.stringify({g:G,p:P,l:lines.map(function(l){return l.st})})}
 keep.onchange=function(){try{var d=JSON.parse(keep.value);G=d.g;P=d.p&&d.p.length===5?d.p:[0,0,3,0,0];lines.forEach(function(l,i){l.st=d.l[i]||[0,0]});ui()}catch(e){}};
 function pickers(arr,first,onPick){
  var f=sel([["Font: "+first]].concat(FONTS.map(function(n){return[n]}))),c=sel([["Rang: "+first]].concat(COL.slice(1)));
  f.value=arr[1];c.value=arr[0];
  f.onchange=async function(){arr[1]=+f.value;await loadFonts();onPick()};
  c.onchange=function(){arr[0]=+c.value;onPick()};
  return add(el("div","display:flex;gap:8px"),f,c);
 }
 function place(i,label,arr){
  var s=sel(arr);s.value=P[i];
  s.onchange=function(){P[i]=+s.value;note();seek(now)};
  return add(el("div","flex:1"),el("div","font-size:12px;color:#9aa4b8",label),s);
 }
 add(pW,el("div","font-weight:700;margin-top:8px","Sab lines par"),place(4,"Caption ka dhaancha",LAY),
  add(el("div","display:flex;gap:8px"),place(0,"Upar / niche",VPOS),place(1,"Side",SIDE)),
  add(el("div","display:flex;gap:8px"),place(2,"Size",SIZE),place(3,"Dikhne ka tareeka",MODE)),
  pickers(G,"template",function(){note();seek(now)}));
 lines.forEach(function(l){
  var e=inp("text");e.value=text(l);
  function look(){note();seek(Math.max(0,l.e-.02))}
  e.onfocus=function(){seek(Math.max(0,l.e-.02))};
  e.onchange=function(){edit(l,e.value);ui();seek(Math.max(0,l.e-.02))};
  var em=sel([["😊 Emoji jodo"]].concat(EMO.map(function(x){return[x]})));
  em.onchange=function(){if(!+em.value)return;l.w[l.w.length-1].w+=EMO[+em.value-1];e.value=text(l);em.value=0;look()};
  add(pW,el("div","font-size:12px;color:#9aa4b8;margin-top:10px",l.s.toFixed(1)+"s"),e,pickers(l.st,"upar wala",look),em);
 });
 note();pW.appendChild(keep);
 strips();show(now);
}
function text(l){return l.w.map(function(w){return w.w}).join(" ")}
function edit(l,v){
 var a=v.trim().split(/\s+/).filter(Boolean);if(!a.length)return;
 var same=a.length===l.w.length,step=(l.e-l.s)/a.length;
 l.w=a.map(function(x,i){var o=same?l.w[i]:{s:l.s+i*step,e:l.s+(i+1)*step};return{w:x,s:o.s,e:o.e,h:o.h,b:o.b}});
}
tabI.onclick=function(){pI.style.display="block";pW.style.display="none"};
tabW.onclick=function(){pW.style.display="block";pI.style.display="none"};
bar.oninput=function(){seek(+bar.value)};
tpl.onchange=trAll.onchange=fxAll.onchange=function(){seek(now)};
tick.onchange=function(){fxAll.style.display=tick.checked?"block":"none";stop();ui()};

function clamp(x){return Math.max(0,Math.min(1,x))}
function back(x){x=clamp(x)-1;return 1+x*x*(2.7*x+1.7)}
function fill(c){g.fillStyle=c;g.fillRect(0,0,W,H)}
function pic(i,p){
 var im=scenes[i].im,m=i%4,z=1.16,dx=0,dy=0;p=Math.min(1.15,p);
 if(m===0)z=1.02+.12*p;else if(m===1)z=1.16-.12*p;else if(m===2)dx=(.5-p)*100;else dy=(.5-p)*140;
 var f=Math.max(W/im.width,H/im.height)*z,w=im.width*f,h=im.height*f;
 g.drawImage(im,(W-w)/2+dx,(H-h)/2+dy,w,h);
}
function zoom(s){g.translate(W/2,H/2);g.scale(s,s);g.translate(-W/2,-H/2)}
function trans(k,e,A,B){
 var i,n=1-e;
 if(k===6){g.save();g.translate(-W*e,0);A();g.translate(W,0);B();g.restore();return}
 if(k===7){g.save();g.translate(0,-H*e);A();g.translate(0,H);B();g.restore();return}
 if(k===17){g.save();g.translate(W/2,0);g.scale(Math.max(.01,Math.abs(1-2*e)),1);g.translate(-W/2,0);fill("#000");if(e<.5)A();else B();g.restore();return}
 A();g.save();
 if(k===1)g.globalAlpha=e;
 else if(k===2)g.translate(0,H*n);
 else if(k===3)g.translate(0,-H*n);
 else if(k===4)g.translate(W*n,0);
 else if(k===5)g.translate(-W*n,0);
 else if(k===8){zoom(1.6-.6*e);g.globalAlpha=e}
 else if(k===9){zoom(.6+.4*e);g.globalAlpha=e}
 else if(k===16){zoom(.2+.8*e);g.translate(W/2,H/2);g.rotate(n*2.5);g.translate(-W/2,-H/2);g.globalAlpha=e}
 else if(k===18){g.globalAlpha=e;g.filter="blur("+Math.round(n*30)+"px)"}
 else if(k===20){if(e<.5)g.globalAlpha=0}
 else{g.beginPath();
  if(k===10)g.arc(W/2,H/2,e*H*.6+1,0,7);
  else if(k===11){var d=e*(W+H)*.55+1;g.moveTo(W/2,H/2-d);g.lineTo(W/2+d,H/2);g.lineTo(W/2,H/2+d);g.lineTo(W/2-d,H/2)}
  else if(k===12)g.rect(0,0,W*e,H);
  else if(k===13){var q=e*(W+H);g.moveTo(0,0);g.lineTo(q,0);g.lineTo(0,q)}
  else if(k===14)for(i=0;i<10;i++)g.rect(0,i*H/10,W,H/10*e);
  else if(k===15)g.rect(W/2*n,0,W*e,H);
  else for(i=0;i<40;i++){var s=clamp(e*2-((i*7)%40)/40);g.rect((i%5)*W/5,Math.floor(i/5)*H/8,W/5*s,H/8*s)}
  g.clip();
 }
 B();g.restore();
 if(k===20)fill("rgba(255,255,255,"+(1-Math.abs(2*e-1))+")");
}
function effects(f,t){
 var kind=f[1],x=f[3],i;
 if(x==="bw"){g.globalCompositeOperation="saturation";fill("#000");g.globalCompositeOperation="source-over"}
 if(f[2])fill(f[2]);
 var v=g.createRadialGradient(W/2,H*.45,W*.35,W/2,H/2,H*.68);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.6)");fill(v);
 if(x==="leak"){var q=W/2+Math.sin(t*.5)*W*.6,l=g.createRadialGradient(q,0,0,q,0,900);l.addColorStop(0,"rgba(255,170,80,.4)");l.addColorStop(1,"rgba(255,170,80,0)");g.globalCompositeOperation="screen";fill(l);g.globalCompositeOperation="source-over"}
 if(kind)for(i=0;i<(kind==="rain"?90:kind==="snow"?70:24);i++){
  var px=(i*397+Math.sin(t+i)*40+W)%W,fall=(t*(kind==="rain"?1400:120+i%5*30)+i*211)%H,py=kind==="snow"||kind==="rain"?fall:H-fall;
  g.globalAlpha=.25+.35*Math.abs(Math.sin(t*1.5+i));g.fillStyle=kind==="heart"?"#ff4d8d":"#fff";
  if(kind==="rain")g.fillRect(px,py,3,55);
  else if(kind==="heart"){g.font=(30+i%4*14)+"px sans-serif";g.fillText("♥",px,py)}
  else{if(kind==="bokeh")g.globalAlpha*=.4;g.beginPath();g.arc(px,py,kind==="bokeh"?20+i%5*12:3+i%4*2,0,7);g.fill()}
 }
 g.globalAlpha=1;
 if(x==="bars"){g.fillStyle="#000";g.fillRect(0,0,W,130);g.fillRect(0,H-40,W,40)}
}
function rect(x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}

/* caption: P[4]=0 purana (har shabd alag row), 1 line wala */
function caption(l,li,t){
 var ai=!+tpl.value,v=li%3,line=!!P[4],u=styleOf(l),st=ai?["","sans-serif","#fff",v===1?"#ff3d71":v===2?"#ffb300":"#ffd60a",v===2?"color":"box"]:T[+tpl.value];
 var fam=u.f||st[1],col=u.c||st[2],hc=u.c||st[3],mode=st[4],scale=SIZE[P[2]][1],full=P[3]===1,maxW=P[1]?W*.64:W-140,bi=0;
 l.w.forEach(function(w,i){if(w.w.length>l.w[bi].w.length)bi=i});l.w.forEach(function(w,i){if(w.b)bi=i});
 function base(w,i){
  if(line)return 78*(w.b?1.25:w.h?1.1:1);
  return ai?(v===2?(i===bi?170:80):110):(w.b?150:w.h?112:86);
 }
 function word(w){return ai?w.w.toUpperCase():w.w}
 function font(w,z){return(ai||w.h||w.b?900:500)+" "+z+"px "+fam}
 var rows,k2=scale,tries=0,maxRows=line?(scale>=1.4?3:2):99;
 for(;;){
  rows=[];
  l.w.forEach(function(w,i){
   var z=base(w,i)*k2;g.font=font(w,z);var m=g.measureText(word(w)).width;
   if(!line&&m>maxW){z*=maxW/m;m=maxW}
   var r=rows[rows.length-1],gap=z*.32;
   if(!line||!r||r.w+gap+m>maxW){r={a:[],w:-gap,z:0};rows.push(r)}
   r.w+=gap+m;r.z=Math.max(r.z,z);r.a.push({o:w,m:m,z:z,gap:gap,i:i});
  });
  if(!line||(rows.length<=maxRows&&rows.every(function(r){return r.w<=maxW}))||++tries>30)break;
  k2*=.93;
 }
 var mul=line?1.45:ai?1.08:1.15,total=rows.reduce(function(a,r){return a+r.z*mul},0);
 var vp=VPOS[P[0]][1]||(line?.72:ai?.76:.72),y=Math.max(20,Math.min(H-total-120,H*vp-total/2));
 g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
 rows.forEach(function(r){
  var x=P[1]===1?60:P[1]===2?W-60-r.w:(W-r.w)/2,h=r.z*mul;y+=h;
  r.a.forEach(function(q){
   var w=q.o,m=q.m,z=q.z,cx=x+m/2;x+=m+q.gap;
   var k=full?1:clamp((t-w.s+.05)/.25);if(!k)return;
   var hot=t>=w.s&&t<w.e+.08,E=ai?(v<2?hot:q.i===bi):w.h||w.b;
   var boxed=(ai?hot&&v<2:E)&&(mode==="box"||mode==="pill"),c=E&&!ai?hc:col;
   var slide=ai&&v===1?(1-k)*(q.i%2?300:-300):0,sc=ai&&v===1?1:ai?back(k):.6+.4*k+Math.sin(k*3.14)*.14;
   g.save();g.translate(cx+slide,y-z*.4);g.scale(sc,sc);g.globalAlpha=clamp(k*2);g.font=font(w,z);
   if(boxed){g.fillStyle=hc;rect(-m/2-22,-z*.56,m+44,z*1.1,mode==="pill"?z/2:18);c=hc==="#111111"?"#fff":ai?(v===1&&!u.c?"#fff":"#111"):mode==="pill"&&!u.c?"#fff":"#111"}
   else{
    g.shadowColor=mode==="glow"?hc:"rgba(0,0,0,.7)";g.shadowBlur=mode==="glow"?(E?45:15):ai?24:10;g.shadowOffsetY=ai?8:0;
    g.lineWidth=z*(ai?.1:.13);g.strokeStyle=mode==="white"||c==="#111111"?"#fff":"#111";g.strokeText(word(w),0,0);
    if(ai&&v===2&&q.i===bi&&!u.c){var gr=g.createLinearGradient(0,-z/2,0,z/2);gr.addColorStop(0,"#fff3b0");gr.addColorStop(1,"#ff9d00");c=gr}
   }
   g.fillStyle=c;g.fillText(word(w),0,0);
   if(E&&mode==="line"){g.fillStyle=hc;g.fillRect(-m/2,z*.55,m*k,Math.max(6,z*.1))}
   g.restore();
  });
 });
}
function draw(t){
 g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.imageSmoothingQuality="high";
 fill("#000");
 if(scenes.length){
  var i=0;scenes.forEach(function(s,k){if(t>=s.s)i=k});
  var s=scenes[i],end=scenes[i+1]?scenes[i+1].s:buf.duration,len=Math.max(.2,end-s.s),since=t-s.s;
  var B=function(){pic(i,since/len)},d=Math.min(1.2,len*.5);
  if(i&&since<d){
   var a=clamp(since/d),prevLen=Math.max(.2,s.s-scenes[i-1].s);
   trans(s.tr||+trAll.value||1+(i-1)%(TR.length-1),a*a*(3-2*a),function(){pic(i-1,1+since/prevLen)},B);
  }else B();
  if(tick.checked)effects(FX[s.fx||+fxAll.value||1+i%(FX.length-1)],t);
 }
 var li=-1;lines.forEach(function(l,k){if(t>=l.s&&t<l.e+.4)li=k});
 if(li>=0)caption(lines[li],li,t);
 if(logo.value){g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.font="900 52px sans-serif";g.lineWidth=8;g.strokeStyle="#000";g.strokeText(logo.value,W/2,H-90);g.fillStyle="hsl("+(t*90%360)+",100%,68%)";g.fillText(logo.value,W/2,H-90)}
}
play.onclick=async function(){
 if(on)return stop();
 if(busy)return;
 build();await ac.resume();src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.onended=stop;
 var from=now<buf.duration-.3?now:0;on=true;t0=ac.currentTime-from;src.start(0,from);
 (function loop(){if(!on)return;var t=Math.max(0,ac.currentTime-t0);now=t;bar.value=t;draw(t);raf=requestAnimationFrame(loop)})();
};

/* save */
function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result.split(",")[1])};r.onerror=no;r.readAsDataURL(blob)})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
save.onclick=async function(){
 if(busy)return;
 var C=window.Capacitor&&window.Capacitor.Plugins,X=C&&C.FastExport,F=C&&C.Filesystem;
 if(!X||!F)return say("Export sirf installed app me chalega.");
 busy=true;stop();build();var lock=null;
 function put(path,data){return F.writeFile({path:path,data:data,directory:"CACHE",recursive:true})}
 async function clean(){try{await F.rmdir({path:"ffx/v2",directory:"CACHE",recursive:true})}catch(e){}}
 try{
  if(!scenes.length)throw new Error("Koi image nahi lagi hai.");
  var k=+quality.value?1:2,OW=W*k,OH=H*k;
  try{lock=await navigator.wakeLock.request("screen")}catch(e){}
  await loadFonts();await clean();
  var ext=(media0.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,""),aud="v2/audio."+ext,CH=3*1024*1024;
  say("Audio taiyaar ho raha hai...");
  for(var o=0;o<media0.size;o+=CH){
   var part=await b64(media0.slice(o,o+CH));
   if(o)await F.appendFile({path:"ffx/"+aud,data:part,directory:"CACHE"});else await put("ffx/"+aud,part);
  }
  var total=Math.round(buf.duration*1000),n=Math.ceil(buf.duration*FPS),over=[];
  cv.width=OW;cv.height=OH;fill("#000");
  await put("ffx/v2/black.jpg",cv.toDataURL("image/jpeg",.5).split(",")[1]);
  for(var i=0;i<n;i++){
   draw(i/FPS);
   var name="v2/f"+i+".jpg";
   await put("ffx/"+name,cv.toDataURL("image/jpeg",.9).split(",")[1]);
   over.push({f:name,s:Math.round(i*1000/FPS),e:Math.min(total,Math.round((i+1)*1000/FPS)),ax:0,ay:0});
   if(i%10===0){say("Step 1/2: frames "+Math.round(i*100/n)+"%. Screen on rakho.");await sleep(0)}
  }
  await X.start({width:OW,height:OH,bitrate:k===2?35000000:10000000,cover:true,name:"aivideo2_"+Date.now()+".mp4",items:[{file:"v2/black.jpg",type:"img",durMs:total}],music:{file:aud,volume:1},overlays:over,totalMs:total});
  for(;;){
   await sleep(1000);
   var st=await X.status();
   if(st.state==="done")break;
   if(st.state!=="running")throw new Error(st.error||"Export ruk gaya.");
   say("Step 2/2: video ban rahi hai "+(st.progress||0)+"%");
  }
  say("Ho gaya! Video Movies/FRAMEFLOW folder me hai.");
  await clean();
 }catch(e){say("Save error: "+(e&&e.message?e.message:e))}
 cv.width=W;cv.height=H;
 if(lock)try{lock.release()}catch(e){}
 show(0);busy=false;
};
})();/* ===== AI VIDEO 2 ADD-ON: ise purane code ke aakhri  })();  se THEEK PEHLE paste karo ===== */
var TD=1.2,PPS=30,SEL=null,head=null,MIX=TR.length;
function addOpts(s,arr,from){arr.slice(from).forEach(function(a,i){s.add(new Option(a[0],from+i))})}
function range(label,min,max,step,val,fn){
 var t=el("div","font-size:13px;margin-top:6px"),r=inp("range");r.min=min;r.max=max;r.step=step;r.value=val;
 function show_(){t.textContent=label+": "+r.value}
 r.oninput=function(){show_();fn(+r.value)};show_();
 return{box:add(el("div"),t,r),set:function(v){r.value=v;show_()}};
}

/* 30 premium caption templates */
function grad(a,b,c){var x=g.createLinearGradient(0,-60,0,60);x.addColorStop(0,a);x.addColorStop(.5,b);x.addColorStop(1,c);return x}
var nT=T.length;
[["Royal Gold","Playfair Display",grad("#fff6c2","#ffc83d","#b87400"),"#ffd700","color"],
["Chrome","Anton",grad("#ffffff","#9fb3c8","#e8f1ff"),"#c9d6e3","color"],
["Sunset","Poppins",grad("#ffe259","#ff7a59","#ff2d95"),"#ff5f6d","line"],
["Ocean","Bebas Neue",grad("#e0ffff","#39d5ff","#2563eb"),"#39d5ff","glow"],
["Fire","Bangers",grad("#fff200","#ff8a00","#ff1e00"),"#ff5a00","glow"],
["Candy","Pacifico",grad("#ffffff","#ff9ad5","#c084fc"),"#ff5fb0","glow"],
["Emerald","Playfair Display",grad("#eafff2","#34d399","#047857"),"#34d399","color"],
["Galaxy","Anton",grad("#f5d0fe","#a855f7","#3b82f6"),"#a855f7","glow"],
["MrBeast style","Bangers","#ffffff","#ffd60a","box"],
["Hormozi","Anton","#ffffff","#22c55e","color"],
["Reel Red","Poppins","#ffffff","#e11d48","pill"],
["Insta Purple","Poppins","#ffffff","#d946ef","pill"],
["Sky Pill","Poppins","#ffffff","#0ea5e9","pill"],
["Black Label","Bebas Neue","#ffffff","#111111","box"],
["White Card","Poppins","#ffffff","#ffffff","box"],
["Cyber","monospace","#ffffff","#00ffa3","glow"],
["Electric","Anton","#ffffff","#3b82f6","glow"],
["Love","Lobster","#ffffff","#ff2d55","glow"],
["Shaadi","Kalam","#fff7e6","#ff9f1c","color"],
["Marker","Permanent Marker","#ffffff","#facc15","line"],
["Comic","Bangers","#ffffff","#ff7a00","white"],
["Movie","Bebas Neue","#f5f5f5","#e50914","line"],
["Luxury","Playfair Display","#ffffff","#d4af37","line"],
["Soft Rose","cursive","#fff1f2","#fda4af","color"],
["Mint","Poppins","#ffffff","#5eead4","box"],
["Lemon","Anton","#ffffff","#d9f99d","pill"],
["News","Poppins","#ffffff","#dc2626","box"],
["Devotional","Kalam","#ffffff","#ffae00","glow"],
["Shayari","Lobster","#fefce8","#f59e0b","line"],
["Ice","Anton","#ffffff","#a5f3fc","white"]
].forEach(function(a){var f=/^(serif|monospace|cursive)$/.test(a[1])?a[1]:'"'+a[1]+'",sans-serif';T.push(["★ "+a[0],f,a[2],a[3],a[4]])});
addOpts(tpl,T,nT);

/* premium transitions + MIX */
var nTR=TR.length;
["★ MIX zoom + left right upar niche","★ Zoom punch","★ Whip blur","★ Glitch","★ Gold flash","★ Cube","Push niche","Push right","★ Swirl","★ Shutter","★ Heart","★ Star","★ Dip black"].forEach(function(n){TR.push([n])});
addOpts(trAll,TR,nTR);
var oldTrans=trans;
trans=function(k,e,A,B){
 var j=k-MIX,n=1-e,i;
 if(k<MIX)return oldTrans(k,e,A,B);
 g.save();
 if(j===1){if(e<.5){zoom(1+e*1.6);A()}else{zoom(1+n*1.6);B()}}
 else if(j===2){g.filter="blur("+Math.round(Math.sin(e*3.14)*35)+"px)";g.translate(-W*e,0);A();g.translate(W,0);B()}
 else if(j===3){(e<.5?A:B)();for(i=0;i<14;i++){var y=(i*397+Math.floor(e*20)*131)%H,dx=Math.sin(i*7+e*40)*140*Math.sin(e*3.14);g.save();g.beginPath();g.rect(0,y,W,70);g.clip();g.translate(dx,0);(e<.5?A:B)();g.fillStyle=i%2?"rgba(0,255,255,.18)":"rgba(255,0,90,.18)";g.fillRect(-150,y,W+300,70);g.restore()}}
 else if(j===4){(e<.5?A:B)();fill("rgba(255,215,130,"+Math.sin(e*3.14)+")")}
 else if(j===5){fill("#000");g.save();g.scale(Math.max(.001,n),1);A();g.restore();g.translate(W*n,0);g.scale(Math.max(.001,e),1);B()}
 else if(j===6){g.translate(0,H*e);A();g.translate(0,-H);B()}
 else if(j===7){g.translate(W*e,0);A();g.translate(-W,0);B()}
 else if(j===8){A();g.globalAlpha=e;zoom(2-e);g.translate(W/2,H/2);g.rotate(-n*1.5);g.translate(-W/2,-H/2);B()}
 else if(j===9){A();g.beginPath();for(i=0;i<8;i++)g.rect(i*W/8,0,W/8*e,H);g.clip();B()}
 else if(j===10||j===11){A();var r=e*H*1.4+1,cx=W/2,cy=H/2;g.beginPath();
  if(j===10){g.moveTo(cx,cy+r*.7);g.bezierCurveTo(cx-r*1.3,cy-r*.1,cx-r*.6,cy-r,cx,cy-r*.4);g.bezierCurveTo(cx+r*.6,cy-r,cx+r*1.3,cy-r*.1,cx,cy+r*.7)}
  else for(i=0;i<10;i++){var a=i*.628-1.57,q=i%2?r*.5:r*1.2;g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}
  g.clip();B()}
 else{(e<.5?A:B)();fill("rgba(0,0,0,"+(1-Math.abs(2*e-1))+")")}
 g.restore();
};

/* premium effects */
var nFX=FX.length;
[["★ Gold sparkle","spark","rgba(255,190,60,.1)"],["★ Film grain","grain","rgba(80,50,20,.15)"],["★ Light rays","rays",""],["★ Confetti","conf",""],["★ Teal orange","teal",""],["★ Neon frame","frame",""],["★ Fireflies","fly","rgba(0,30,20,.2)"]].forEach(function(a){FX.push([a[0],"",a[2],"",a[1]])});
addOpts(fxAll,FX,nFX);
var oldFX=effects;
effects=function(f,t){
 oldFX(f,t);var k=f[4],i;if(!k)return;g.save();
 if(k==="teal"){g.globalCompositeOperation="soft-light";var l=g.createLinearGradient(0,0,W,H);l.addColorStop(0,"#00b3c4");l.addColorStop(1,"#ff8a00");fill(l)}
 else if(k==="frame"){g.strokeStyle="hsl("+(t*60%360)+",100%,60%)";g.shadowColor=g.strokeStyle;g.shadowBlur=40;g.lineWidth=16;g.strokeRect(30,30,W-60,H-60)}
 else if(k==="rays"){g.globalCompositeOperation="screen";g.translate(W/2,-100);for(i=-4;i<=4;i++){g.save();g.rotate(i*.22+Math.sin(t*.6)*.1);g.fillStyle="rgba(255,230,170,.09)";g.beginPath();g.moveTo(0,0);g.lineTo(-90,2300);g.lineTo(90,2300);g.fill();g.restore()}}
 else for(i=0;i<(k==="grain"?500:50);i++){
  var x=(i*397+(k==="grain"?Math.floor(t*20)*733:Math.sin(t+i)*60)+W*2)%W,y=(i*211+(k==="conf"?t*300:k==="grain"?Math.floor(t*20)*577:-t*40)+H*99)%H;
  if(k==="grain"){g.fillStyle=i%2?"rgba(255,255,255,.18)":"rgba(0,0,0,.25)";g.fillRect(x,y,4,4)}
  else if(k==="conf"){g.fillStyle="hsl("+i*47%360+",95%,60%)";g.translate(x,y);g.rotate(t*3+i);g.fillRect(-9,-5,18,10);g.setTransform(cv.width/W,0,0,cv.height/H,0,0)}
  else{g.globalAlpha=Math.abs(Math.sin(t*3+i));g.fillStyle=k==="fly"?"#d9ff66":"#ffe9a8";g.shadowColor=g.fillStyle;g.shadowBlur=25;g.beginPath();g.arc(x,y,k==="fly"?7:3+i%4*2,0,7);g.fill()}
 }
 g.restore();
};

/* timing: har clip ka apna start time */
build=function(){
 scenes=items.filter(function(x){return x.line>=0}).map(function(x){
  return{it:x,s:x.at!=null&&x.atLine===x.line?x.at:lines[x.line].s,im:x.im,tr:x.tr,fx:x.fx,d:x.d};
 }).sort(function(a,b){return a.s-b.s});
 if(scenes.length)scenes[0].s=0;
};
function setAt(it,t){it.at=t;it.atLine=it.line}
function freeze(){build();scenes.forEach(function(s){setAt(s.it,s.s)})}
draw=function(t){
 g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.imageSmoothingQuality="high";fill("#000");
 if(scenes.length){
  var i=0;scenes.forEach(function(s,k){if(t>=s.s)i=k});
  var s=scenes[i],end=scenes[i+1]?scenes[i+1].s:buf.duration,len=Math.max(.2,end-s.s),since=t-s.s;
  var isMix=function(k){return(scenes[k].tr||+trAll.value)===MIX};
  var shot=function(k,p){
   g.save();
   if(isMix(k)){var m=k%6,q=Math.min(1,p),v=80-160*q;
    if(m<2)zoom(m?1.25-.2*q:1.05+.2*q);
    else{g.translate(m===2?v:m===3?-v:0,m===4?v:m===5?-v:0);zoom(1.18)}}
   pic(k,p);g.restore();
  };
  var B=function(){shot(i,since/len)},d=Math.min(s.d||TD,len*.9);
  if(i&&since<d){
   var a=clamp(since/d),pl=Math.max(.2,s.s-scenes[i-1].s),k=s.tr||+trAll.value||1+(i-1)%(TR.length-1);
   if(k===MIX)k=[8,9,6,MIX+7,7,MIX+6][i%6];
   trans(k,a*a*(3-2*a),function(){shot(i-1,1+since/pl)},B);
  }else B();
  if(tick.checked)effects(FX[s.fx||+fxAll.value||1+i%(FX.length-1)],t);
 }
 var li=-1;lines.forEach(function(l,k){if(t>=l.s&&t<l.e+.4)li=k});
 if(li>=0)caption(lines[li],li,t);
 if(logo.value){g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.font="900 52px sans-serif";g.lineWidth=8;g.strokeStyle="#000";g.strokeText(logo.value,W/2,H-90);g.fillStyle="hsl("+(t*90%360)+",100%,68%)";g.fillText(logo.value,W/2,H-90)}
 if(head&&!busy)head.style.left=t*PPS+"px";
};

/* timeline + music patti */
var tl=el("div","overflow-x:auto;background:#0b0d12;border-radius:10px;margin:6px 0"),info=el("div","font-size:13px;color:#ffd66b","Clip ko tap karo. Safed handle kheench kar lamba/chhota karo.");
function renderTL(){
 if(!buf)return;build();tl.textContent="";
 var D=buf.duration,inner=el("div","position:relative;height:130px;width:"+D*PPS+"px");
 var wave=el("canvas","position:absolute;left:0;top:76px;height:50px;width:"+D*PPS+"px");
 wave.width=Math.min(4000,Math.ceil(D*20));wave.height=50;
 var w=wave.getContext("2d"),p=buf.getChannelData(0),step=Math.floor(p.length/wave.width);w.fillStyle="#5ee0c1";
 for(var x=0;x<wave.width;x++){var m=0;for(var j=x*step;j<(x+1)*step;j+=40)m=Math.max(m,Math.abs(p[j]||0));w.fillRect(x,25-m*24,1,m*48+1)}
 wave.onclick=function(e){seek(clamp(e.offsetX/(D*PPS))*D)};
 var clips=[],hs=[];
 function end(i){return scenes[i+1]?scenes[i+1].s:D}
 function lay(){scenes.forEach(function(s,i){clips[i].style.left=s.s*PPS+"px";clips[i].style.width=Math.max(4,(end(i)-s.s)*PPS-2)+"px";clips[i].textContent=(end(i)-s.s).toFixed(1)+"s";if(hs[i])hs[i].style.left=end(i)*PPS-11+"px"})}
 scenes.forEach(function(s,i){
  var c=el("div","position:absolute;top:4px;height:68px;overflow:hidden;border-radius:8px;font-size:11px;text-shadow:0 0 4px #000;background:url("+s.im.src+") 0 center/auto 100%;border:2px solid "+(SEL===s.it?"#ffd60a":"#333"));
  c.onclick=function(){SEL=s.it;spd.set(s.it.d||TD);info.textContent="Chuni hui clip "+(i+1)+" ("+s.s.toFixed(1)+"s se)";renderTL();seek(Math.min(end(i)-.05,s.s+(s.it.d||TD)))};
  clips.push(c);inner.appendChild(c);
 });
 scenes.slice(0,-1).forEach(function(s,i){
  var h=el("div","position:absolute;top:10px;width:22px;height:56px;background:#fff;opacity:.85;border-radius:8px;touch-action:none;z-index:2");
  h.onpointerdown=function(e){
   stop();freeze();var x0=e.clientX,n=scenes[i+1],s0=n.s;h.setPointerCapture(e.pointerId);
   h.onpointermove=function(ev){var v=Math.max(scenes[i].s+.3,Math.min(end(i+1)-.3,s0+(ev.clientX-x0)/PPS));n.s=v;setAt(n.it,v);lay();draw(v)};
   h.onpointerup=h.onpointercancel=function(){h.onpointermove=null;strips()};
  };
  hs.push(h);inner.appendChild(h);
 });
 head=el("div","position:absolute;top:0;width:2px;height:130px;background:#ff2d55;pointer-events:none;left:"+now*PPS+"px");
 add(inner,wave,head);tl.appendChild(inner);lay();
}
var oldStrips=strips;
strips=function(){var x=tl.scrollLeft;oldStrips();renderTL();tl.scrollLeft=x};

var spd=range("Transition speed, second (kam = tez)",.1,3,.1,TD,function(v){if(SEL)SEL.d=v;else TD=v;seek(now)});
var allB=el("button",BT,"Ye speed sab clips par"),autoB=el("button",BT,"↺ Timing wapas audio ke hisab se");
allB.onclick=function(){if(SEL&&SEL.d)TD=SEL.d;items.forEach(function(it){delete it.d});SEL=null;info.textContent="Speed sab clips par lag gayi.";strips();seek(now)};
autoB.onclick=function(){items.forEach(function(it){delete it.at});strips();seek(now)};
var every=range("Har image kitne second",.5,15,.5,3,function(v){
 build();var t=0;scenes.forEach(function(s,i){var left=(buf.duration-t)/(scenes.length-i);setAt(s.it,t);t+=i<scenes.length-1?Math.min(v,Math.max(.3,buf.duration-t-.3*(scenes.length-i-1))):left});strips();seek(now);
});
var zm=range("Timeline zoom",10,100,5,PPS,function(v){PPS=v;renderTL()});
var panel=add(el("div"),el("div","font-weight:700","Timeline"),tl,info,zm.box,spd.box,allB,every.box,autoB);
ed.insertBefore(panel,strip.nextSibling);

/* draft save */
function db(mode,fn){return new Promise(function(ok,no){
 var o=indexedDB.open("ff_drafts",1);
 o.onupgradeneeded=function(){o.result.createObjectStore("d")};o.onerror=function(){no(o.error)};
 o.onsuccess=function(){var tx=o.result.transaction("d",mode),r=fn(tx.objectStore("d"));tx.oncomplete=function(){o.result.close();ok(r.result)};tx.onerror=tx.onabort=function(){no(tx.error)}};
})}
var dName=inp("text","Draft ka naam"),dSave=el("button",BT,"💾 Draft save karo"),dList=sel([["📂 Draft kholo"]]),dDel=el("button",BT,"🗑 Ye draft hatao");
async function refresh(){
 var keys=await db("readonly",function(s){return s.getAllKeys()});
 dList.length=1;keys.forEach(function(k){dList.add(new Option(k,k))});
}
dSave.onclick=async function(){
 if(busy||!buf||!media0)return say("Pehle captions banao.");
 busy=true;
 try{
  var name=dName.value.trim()||"Draft "+new Date().toLocaleString();
  var its=await Promise.all(items.map(async function(it){var o=Object.assign({},it);delete o.im;o.blob=await(await fetch(it.im.src)).blob();return o}));
  var audio=new File([await media0.arrayBuffer()],media0.name,{type:media0.type});
  var data={audio:audio,items:its,lines:lines,G:G,P:P,TD:TD,logo:logo.value,v:[tpl.value,trAll.value,fxAll.value,quality.value],tick:tick.checked};
  await db("readwrite",function(s){return s.put(data,name)});
  dName.value=name;await refresh();say("Draft save ho gaya: "+name);
 }catch(e){say("Draft error: "+(e&&e.message?e.message:e))}
 busy=false;
};
dList.onchange=async function(){
 var name=dList.value;if(busy||name==="0")return;
 busy=true;stop();say("Draft khul raha hai...");
 try{
  var d=await db("readonly",function(s){return s.get(name)});
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  buf=await ac.decodeAudioData(await d.audio.arrayBuffer());media0=d.audio;
  items=await Promise.all(d.items.map(async function(o){var it=Object.assign({},o);it.im=await img(o.blob);delete it.blob;return it}));
  lines=d.lines;G=d.G;P=d.P;TD=d.TD;SEL=null;logo.value=d.logo;
  tpl.value=d.v[0];trAll.value=d.v[1];fxAll.value=d.v[2];quality.value=d.v[3];tick.checked=d.tick;fxAll.style.display=d.tick?"block":"none";
  await loadFonts();spd.set(TD);bar.max=buf.duration;now=Math.min(1,buf.duration);ed.style.display="block";dName.value=name;
  ui();say("Draft khul gaya.");
 }catch(e){say("Draft error: "+(e&&e.message?e.message:e))}
 busy=false;
};
dDel.onclick=async function(){
 var name=dList.value;if(name==="0")return say("Pehle list se draft chuno.");
 if(dDel.dataset.n!==name){dDel.dataset.n=name;return say("Hatane ke liye dobara dabao: "+name)}
 await db("readwrite",function(s){return s.delete(name)});await refresh();say("Draft hat gaya.");
};
box.insertBefore(add(el("div"),dName,dSave,dList,dDel),msg);
refresh().catch(function(){});
var oldGo=go.onclick;
go.onclick=function(){if(!busy)SEL=null;return oldGo()};
