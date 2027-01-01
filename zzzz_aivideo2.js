(function(){
if(window.FFV2)return;window.FFV2=1;
var W=1080,H=1920,FPS=20;
var T=[["AI Video jaisa"],["Yellow box","sans-serif","#fff","#ffd60a","box"],["Neon glow","sans-serif","#fff","#39f5ff","glow"],["Red punch","Impact,sans-serif","#fff","#ff2d55","box"],["Gold cinema","serif","#fff8e1","#ffb300","color"],["Green pop","sans-serif","#fff","#3dff7a","color"],["Pink underline","cursive","#fff","#ff5fb0","line"],["Purple pill","sans-serif","#fff","#8b5cf6","pill"],["Outline bold","Impact,sans-serif","#111","#ff7a00","white"],["Minimal","sans-serif","#f4f4f4","#9ad1ff","color"],["Typewriter","monospace","#fff","#c6ff00","box"]];
/* naam, transition(0 fade,1 slide,2 zoom,3 circle), motion(0 in,1 out,2 side,3 up,4 shake), kan, rang, extra */
var FX=[["Auto (AI badalta rahe)"],["Premium warm",0,0,"dot","","leak"],["Cinema bars",0,1,"","rgba(0,40,60,.18)","bars"],["Black & White",0,0,"","","bw"],["Neon night",2,2,"bokeh","rgba(140,0,255,.22)",""],["Snow",0,1,"snow","rgba(90,150,255,.14)",""],["Rain",1,3,"rain","rgba(0,20,60,.3)",""],["Love hearts",3,0,"heart","rgba(255,40,120,.12)",""],["Bokeh dream",0,0,"bokeh","rgba(255,200,120,.12)",""],["Flash punch",2,0,"","","flash"],["Beat shake",2,4,"dot","",""],["Vintage",0,2,"dot","rgba(150,90,20,.28)","bars"],["Golden light",3,3,"dot","rgba(255,170,0,.14)","leak"],["Slide clean",1,2,"","",""],["Bilkul saaf",0,0,"","",""]];
var items=[],lines=[],scenes=[],buf=null,ac=null,src=null,t0=0,raf=0,on=false,busy=false,media0=null,now=0;
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
var IN="width:100%;box-sizing:border-box;min-height:44px;border-radius:12px;border:1px solid #384052;background:#1b202b;color:#fff;padding:8px;margin:5px 0";
var BT="width:100%;min-height:48px;border:0;border-radius:14px;background:#5ee0c1;color:#0b2a23;font-weight:700;margin:5px 0";
function inp(type,ph){var e=el("input",IN);e.type=type;if(ph)e.placeholder=ph;return e}
function sel(arr,off){var s=el("select",IN);arr.forEach(function(a,i){s.add(new Option(a[0],i+(off||0)))});return s}
function add(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p}
var fab=el("button","position:fixed;right:10px;top:65%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#5ee0c1;color:#0b2a23;font-weight:800","AI Video 2");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#12151c;color:#fff;overflow:auto;padding:14px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BT,"✕ Band karo"),pics=inp("file"),media=inp("file"),logo=inp("text","Logo naam"),key=inp("password","Groq key");
pics.accept="image/*";pics.multiple=true;media.accept="audio/*,video/*";
var go=el("button",BT,"Captions banao"),msg=el("div","color:#ffd66b;font-size:14px;margin:8px 0"),ed=el("div","display:none");
var cv=el("canvas","display:block;width:100%;max-width:300px;margin:0 auto;border-radius:14px");cv.width=W;cv.height=H;
var play=el("button",BT,"▶ Play / Stop"),bar=inp("range"),strip=el("div","display:flex;gap:2px;height:56px;margin:4px 0");
var tpl=sel(T),fxAll=sel(FX),tabI=el("button",BT,"🖼 Images"),tabW=el("button",BT,"✏️ Words"),pI=el("div"),pW=el("div","display:none");
var save=el("button",BT+";background:#ffd60a","⬇ Video save karo"),pick=inp("file");pick.accept="image/*";
bar.min=0;bar.step=.05;
add(ed,cv,play,bar,strip,el("div","","Caption style"),tpl,el("div","","Effect (sab par)"),fxAll,save,add(el("div","display:flex;gap:8px"),tabI,tabW),pI,pW);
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
  lines=[];var c=[];
  function push(){lines.push({s:c[0].s,e:c[c.length-1].e,w:c});c=[]}
  words.forEach(function(w){var l=c[c.length-1];if(l&&(c.length>=4||w.s-l.e>.6))push();c.push(w)});push();
  say("AI important shabd chun raha hai...");
  try{
   var r=await groq("chat/completions",JSON.stringify({model:"openai/gpt-oss-120b",reasoning_effort:"low",response_format:{type:"json_object"},messages:[{role:"user",content:"Pick caption words to emphasise. About 1 per 4 words to highlight, fewer to make big. Reply only JSON {\"highlight\":[indexes],\"big\":[indexes]}\n"+words.map(function(w,i){return i+":"+w.w}).join(" ")}]}),true);
   var j=JSON.parse(r.choices[0].message.content);
   j.highlight.forEach(function(x){if(words[x])words[x].h=1});j.big.forEach(function(x){if(words[x])words[x].b=1});
  }catch(e){}
  var n=Math.min(imgs.length,lines.length);
  items=imgs.map(function(im,i){return{im:im,line:i<n?Math.floor(i*lines.length/n):-1,fx:0}});
  bar.max=buf.duration;now=Math.min(1,buf.duration);ed.style.display="block";
  ui();say("Taiyaar. Words aur images check karo, phir save karo.");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};

function build(){
 scenes=items.filter(function(x){return x.line>=0}).sort(function(a,b){return a.line-b.line})
  .map(function(x){return{s:lines[x.line].s,im:x.im,fx:x.fx}});
 if(scenes.length)scenes[0].s=0;
}
function show(t){now=t;bar.value=t;build();draw(t)}
function seek(t){stop();show(t)}
function strips(){
 build();strip.textContent="";
 scenes.forEach(function(s,i){
  var end=scenes[i+1]?scenes[i+1].s:buf.duration,d=el("div","border-radius:6px;background:center/cover url("+s.im.src+");min-width:4px");
  d.style.flex=Math.max(.1,end-s.s);d.onclick=function(){seek(Math.min(end-.05,s.s+.7))};strip.appendChild(d);
 });
}
function ui(){
 pI.textContent="";pW.textContent="";
 items.forEach(function(it,i){
  var row=el("div","display:flex;gap:10px;align-items:center;border-bottom:1px solid #2a3040;padding:6px 0");
  var th=el("img","width:64px;height:100px;object-fit:cover;border-radius:8px");th.src=it.im.src;
  th.onclick=function(){if(busy)return;pick.value="";pick.onchange=async function(){if(!pick.files[0])return;it.im=await img(pick.files[0]);ui()};pick.click()};
  var ls=el("select",IN),fs=sel(FX);ls.add(new Option("Ye image hatao",-1));
  lines.forEach(function(l,k){ls.add(new Option((k+1)+". ["+l.s.toFixed(1)+"s] "+text(l),k))});
  ls.value=it.line;fs.options[0].text="Effect: upar wala";fs.value=it.fx;
  ls.onchange=function(){it.line=+ls.value;strips();seek(it.line>=0?lines[it.line].s+.6:0)};
  fs.onchange=function(){it.fx=+fs.value;seek(it.line>=0?lines[it.line].s+.7:now)};
  add(row,add(el("div","text-align:center;font-size:12px"),th,el("div","","Badlo")),add(el("div","flex:1;min-width:0"),ls,fs));
  pI.appendChild(row);
 });
 lines.forEach(function(l){
  var e=inp("text");e.value=text(l);
  e.onfocus=function(){seek(Math.max(0,l.e-.02))};
  e.onchange=function(){edit(l,e.value);e.value=text(l);ui();seek(Math.max(0,l.e-.02))};
  add(pW,el("div","font-size:12px;color:#9aa4b8",l.s.toFixed(1)+"s"),e);
 });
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
tpl.onchange=fxAll.onchange=function(){seek(now)};

function clamp(x){return Math.max(0,Math.min(1,x))}
function back(x){x=clamp(x)-1;return 1+x*x*(2.7*x+1.7)}
function fxOf(i){var n=scenes[i].fx||+fxAll.value||1+i%(FX.length-2);return FX[n]}
function pic(i,p,t){
 var s=scenes[i],f0=fxOf(i),m=f0[2],z=m===0?1.04+.16*p:m===1?1.2-.14*p:1.16,dx=m===2?(.5-p)*120:0,dy=m===3?(p-.5)*160:0;
 if(m===4){var k=Math.pow(1-(t*2%1),3);z=1.12+.07*k;dx=Math.sin(t*50)*14*k}
 var f=Math.max(W/s.im.width,H/s.im.height)*z,w=s.im.width*f,h=s.im.height*f;
 g.drawImage(s.im,(W-w)/2+dx,(H-h)/2+dy,w,h);
}
function fill(c){g.fillStyle=c;g.fillRect(0,0,W,H)}
function effects(f,t,since){
 var kind=f[3],x=f[5];
 if(x==="bw"){g.globalCompositeOperation="saturation";fill("#000");g.globalCompositeOperation="source-over"}
 if(f[4])fill(f[4]);
 var v=g.createRadialGradient(W/2,H*.45,W*.35,W/2,H/2,H*.68);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.6)");fill(v);
 if(x==="leak"){var q=W/2+Math.sin(t*.5)*W*.6,l=g.createRadialGradient(q,0,0,q,0,900);l.addColorStop(0,"rgba(255,170,80,.4)");l.addColorStop(1,"rgba(255,170,80,0)");g.globalCompositeOperation="screen";fill(l);g.globalCompositeOperation="source-over"}
 if(kind)for(var i=0;i<(kind==="rain"?90:kind==="snow"?70:24);i++){
  var px=(i*397+Math.sin(t+i)*40+W)%W,fall=(t*(kind==="rain"?1400:120+i%5*30)+i*211)%H,py=kind==="snow"||kind==="rain"?fall:H-fall;
  g.globalAlpha=.25+.35*Math.abs(Math.sin(t*1.5+i));g.fillStyle=kind==="heart"?"#ff4d8d":"#fff";
  if(kind==="rain")g.fillRect(px,py,3,55);
  else if(kind==="heart"){g.font=(30+i%4*14)+"px sans-serif";g.fillText("♥",px,py)}
  else{if(kind==="bokeh")g.globalAlpha*=.4;g.beginPath();g.arc(px,py,kind==="bokeh"?20+i%5*12:3+i%4*2,0,7);g.fill()}
 }
 g.globalAlpha=1;
 if(x==="bars"){g.fillStyle="#000";g.fillRect(0,0,W,130);g.fillRect(0,H-40,W,40)}
 if(x==="flash"&&since<.25)fill("rgba(255,255,255,"+(1-since*4)+")");
}
function rect(x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function type(l,style,t){
 var line=l.w,bi=0;line.forEach(function(w,i){if(w.w.length>line[bi].w.length)bi=i});line.forEach(function(w,i){if(w.b)bi=i});
 var rows=line.map(function(w,i){
  var size=style===2?(i===bi?170:80):110;g.font="900 "+size+"px sans-serif";
  var m=g.measureText(w.w.toUpperCase()).width;if(m>W-140){size*=(W-140)/m;m=W-140}
  return{w:w,size:size,m:m};
 });
 var y=H*.76-rows.reduce(function(a,r){return a+r.size*1.08},0)/2;
 rows.forEach(function(r,i){
  var w=r.w,hot=t>=w.s&&t<w.e+.08,k=(t-w.s+.05)/.25;y+=r.size*1.08;
  if(k<=0)return;
  g.save();g.translate(W/2+(style===1?(1-clamp(k))*(i%2?300:-300):0),y-r.size*.35);
  var s=style===1?1:back(k);g.scale(s,s);g.globalAlpha=clamp(k*2);
  g.font="900 "+r.size+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
  if(hot&&style<2){g.fillStyle=style?"#ff3d71":"#ffd60a";rect(-r.m/2-24,-r.size*.56,r.m+48,r.size*1.1,22)}
  g.shadowColor="rgba(0,0,0,.7)";g.shadowBlur=24;g.shadowOffsetY=8;g.lineWidth=r.size*.1;g.strokeStyle="#111";
  var s2=w.w.toUpperCase();
  if(!(hot&&style<2))g.strokeText(s2,0,0);
  if(style===2&&i===bi){var gr=g.createLinearGradient(0,-r.size/2,0,r.size/2);gr.addColorStop(0,"#fff3b0");gr.addColorStop(1,"#ff9d00");g.fillStyle=gr}
  else g.fillStyle=hot&&style===0?"#111":"#fff";
  g.fillText(s2,0,0);g.restore();
 });
}
function cap(l,t){
 var st=T[+tpl.value],font=st[1],col=st[2],h=st[3],mode=st[4];
 g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
 var rows=l.w.map(function(w){var z=w.b?150:w.h?112:86;g.font="900 "+z+"px "+font;var m=g.measureText(w.w).width;if(m>W-150){z*=(W-150)/m;m=W-150}return{w:w,z:z,m:m}});
 var y=H*.72-rows.reduce(function(s,r){return s+r.z*1.15},0)/2;
 rows.forEach(function(r){
  var w=r.w,z=r.z,m=r.m;y+=z*1.15;
  var k=clamp((t-w.s+.05)/.25);if(!k)return;
  var E=w.h||w.b,sc=.6+.4*k+Math.sin(k*3.14)*.14,c=E?h:col;
  g.save();g.translate(W/2,y-z/2);g.scale(sc,sc);g.font=(E?900:500)+" "+z+"px "+font;
  if(E&&(mode=="box"||mode=="pill")){g.fillStyle=h;rect(-m/2-24,-z*.56,m+48,z*1.1,mode=="pill"?z/2:14);c=mode=="pill"?"#fff":"#111"}
  else{g.lineWidth=z*.13;g.strokeStyle=mode=="white"?"#fff":"#000";g.strokeText(w.w,0,0)}
  if(mode=="glow"){g.shadowColor=h;g.shadowBlur=E?45:15}
  g.fillStyle=c;g.fillText(w.w,0,0);
  if(E&&mode=="line"){g.fillStyle=h;g.fillRect(-m/2,z*.55,m*k,12)}
  g.restore();
 });
}
function draw(t){
 fill("#000");
 if(scenes.length){
  var i=0;scenes.forEach(function(s,k){if(t>=s.s)i=k});
  var end=scenes[i+1]?scenes[i+1].s:buf.duration,since=t-scenes[i].s,p=clamp(since/Math.max(.1,end-scenes[i].s)),a=clamp(since/.5),e=a*a*(3-2*a),m=fxOf(i)[1];
  if(i&&a<1){
   pic(i-1,1,t);g.save();
   if(m===0)g.globalAlpha=e;
   else if(m===1)g.translate(0,H*(1-e));
   else if(m===2){g.translate(W/2,H/2);g.scale(1.6-.6*e,1.6-.6*e);g.translate(-W/2,-H/2);g.globalAlpha=e}
   else{g.beginPath();g.arc(W/2,H/2,e*H*.6+1,0,7);g.clip()}
   pic(i,p,t);g.restore();
  }else pic(i,p,t);
  effects(fxOf(i),t,since);
 }
 var li=-1;lines.forEach(function(l,k){if(t>=l.s&&t<l.e+.4)li=k});
 if(li>=0){if(+tpl.value)cap(lines[li],t);else type(lines[li],li%3,t)}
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
 var P=window.Capacitor&&window.Capacitor.Plugins,X=P&&P.FastExport,F=P&&P.Filesystem;
 if(!X||!F)return say("Export sirf installed app me chalega.");
 busy=true;stop();build();var lock=null;
 function put(path,data){return F.writeFile({path:path,data:data,directory:"CACHE",recursive:true})}
 try{
  if(!scenes.length)throw new Error("Koi image nahi lagi hai.");
  try{lock=await navigator.wakeLock.request("screen")}catch(e){}
  try{await F.rmdir({path:"ffx/v2",directory:"CACHE",recursive:true})}catch(e){}
  var ext=(media0.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,""),aud="v2/audio."+ext,CH=3*1024*1024;
  say("Audio taiyaar ho raha hai...");
  for(var o=0;o<media0.size;o+=CH){
   var part=await b64(media0.slice(o,o+CH));
   if(o)await F.appendFile({path:"ffx/"+aud,data:part,directory:"CACHE"});else await put("ffx/"+aud,part);
  }
  var total=Math.round(buf.duration*1000),n=Math.ceil(buf.duration*FPS),over=[];
  g.fillStyle="#000";g.fillRect(0,0,W,H);
  await put("ffx/v2/black.jpg",cv.toDataURL("image/jpeg",.5).split(",")[1]);
  for(var i=0;i<n;i++){
   draw(i/FPS);
   var name="v2/f"+i+".jpg";
   await put("ffx/"+name,cv.toDataURL("image/jpeg",.88).split(",")[1]);
   over.push({f:name,s:Math.round(i*1000/FPS),e:Math.min(total,Math.round((i+1)*1000/FPS)),ax:0,ay:0});
   if(i%10===0){say("Step 1/2: frames "+Math.round(i*100/n)+"%. Screen on rakho.");await sleep(0)}
  }
  await X.start({width:W,height:H,bitrate:10000000,cover:true,name:"aivideo2_"+Date.now()+".mp4",items:[{file:"v2/black.jpg",type:"img",durMs:total}],music:{file:aud,volume:1},overlays:over,totalMs:total});
  for(;;){
   await sleep(1000);
   var st=await X.status();
   if(st.state==="done")break;
   if(st.state!=="running")throw new Error(st.error||"Export ruk gaya.");
   say("Step 2/2: video ban rahi hai "+(st.progress||0)+"%");
  }
  say("Ho gaya! Video Movies/FRAMEFLOW folder me hai.");
  try{await F.rmdir({path:"ffx/v2",directory:"CACHE",recursive:true})}catch(e){}
 }catch(e){say("Save error: "+(e&&e.message?e.message:e))}
 if(lock)try{lock.release()}catch(e){}
 show(0);busy=false;
};
})();
