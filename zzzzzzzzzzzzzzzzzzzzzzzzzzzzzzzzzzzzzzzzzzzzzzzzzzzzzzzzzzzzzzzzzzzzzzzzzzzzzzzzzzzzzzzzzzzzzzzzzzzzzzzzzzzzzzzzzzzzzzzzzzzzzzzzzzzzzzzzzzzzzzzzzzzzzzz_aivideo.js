(function(){
if(window.FFAI)return;window.FFAI=1;
var MODEL="openai/gpt-oss-120b";
var WURL="https://frameflow-img.rajvdkktj.workers.dev/";
var MAXIMG=12;
var ANIM=["zoomin","zoomout","left","right","up","float"],LOOK=["none","warm","cool","dark"];
var W=540,H=960,words=[],lines=[],scenes=[],photos=[],au=null,url=null,raf=0,busy=false;

function el(tag,css,txt){var e=document.createElement(tag);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}
var BTN="height:48px;border:0;border-radius:14px;font-weight:700;font-size:15px;width:100%;margin:6px 0;";
var IN="width:100%;box-sizing:border-box;padding:10px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;margin:6px 0;font-size:14px";

var fab=el("button","position:fixed;right:10px;top:45%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#e6c58a;color:#111;font-weight:800;box-shadow:0 3px 12px #0009","AI Video");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#0e0c0a;color:#fff;overflow:auto;padding:16px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BTN+"background:#2a251d;color:#fff","✕ Band karo");
var l1=el("div","margin-top:8px","1. Audio ya video chuno (3 minute tak)");
var file=el("input",IN);file.type="file";file.accept="audio/*,video/*";
var l2=el("div","","2. Apni photos (khali chhodo to AI banayega)");
var pics=el("input",IN);pics.type="file";pics.accept="image/*";pics.multiple=true;
var idea=el("textarea",IN);idea.rows=2;idea.placeholder="Kaisa video chahiye? (optional)";
var lang=el("select",IN);["Hinglish","Hindi","English"].forEach(function(x){lang.appendChild(el("option","",x))});
var key=el("input",IN);key.type="password";key.placeholder="Groq key (gsk_...)";
var pw=el("input",IN);pw.type="password";pw.placeholder="Image password (Cloudflare wala PASS)";
var go=el("button",BTN+"background:#e6c58a;color:#111","AI Video Banao");
var msg=el("div","font-size:13px;color:#e6c58a;margin:8px 0");
var cv=el("canvas","display:none;width:100%;max-width:320px;margin:0 auto;border-radius:16px");cv.width=W;cv.height=H;
var play=el("button",BTN+"background:#2a251d;color:#fff;display:none","▶ Play / Pause");
[close,l1,file,l2,pics,idea,lang,key,pw,go,msg,cv,play].forEach(function(e){box.appendChild(e)});
document.body.appendChild(fab);document.body.appendChild(box);
var g=cv.getContext("2d");

function say(t){msg.textContent=t}
function stop(){if(au)au.pause();cancelAnimationFrame(raf)}
fab.onclick=function(){box.style.display="block";try{
 if(!key.value)key.value=localStorage.getItem("ff_groq")||"";
 if(!pw.value)pw.value=localStorage.getItem("ff_imgpass")||"";
}catch(e){}};
close.onclick=function(){stop();box.style.display="none"};

pics.onchange=function(){
 photos=[];
 Array.prototype.forEach.call(pics.files,function(f){var im=new Image();im.src=URL.createObjectURL(f);photos.push(im)});
};

/* audio nikalna */
async function pcmOf(f){
 var C=window.AudioContext||window.webkitAudioContext,ctx=new C({sampleRate:16000});
 try{
  var ab=await ctx.decodeAudioData(await f.arrayBuffer());
  if(ab.duration>185)throw new Error("3 minute se chhota audio/video chuno.");
  return ab.getChannelData(0);
 }finally{ctx.close()}
}
function wav(p){
 var n=p.length,b=new ArrayBuffer(44+n*2),d=new DataView(b);
 function s(o,t){for(var i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");d.setUint32(4,36+n*2,true);s(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
 d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,"data");d.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var x=Math.max(-1,Math.min(1,p[i]));d.setInt16(44+i*2,x*32767,true)}
 return new Blob([b],{type:"audio/wav"});
}

/* Hindi se Roman */
var IV={"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri"};
var MA={"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri"};
var CO={"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"};
function tr(s){
 var c=Array.from(s.normalize("NFD").replace(/़/g,"").replace(/।/g,"")),o="";
 for(var i=0;i<c.length;i++){var h=c[i],n=c[i+1];
  if(CO[h]){o+=CO[h];if(MA[n]){o+=MA[n];i++}else if(n==="्")i++;else if(n&&/[ऀ-ॿ]/.test(n))o+="a"}
  else if(IV[h])o+=IV[h];
  else if(h==="ं"||h==="ँ")o+="n";
  else o+=h}
 return o.replace(/aa$/,"a");
}

async function transcribe(k,p){
 var fd=new FormData();
 fd.append("file",wav(p),"audio.wav");
 fd.append("model","whisper-large-v3");
 fd.append("response_format","verbose_json");
 fd.append("timestamp_granularities[]","word");
 fd.append("temperature","0");
 fd.append("language",lang.value==="English"?"en":"hi");
 var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+k},body:fd});
 if(!r.ok)throw new Error("Caption error "+r.status+" "+(await r.text()).slice(0,150));
 var j=await r.json();
 return (j.words||[]).map(function(x){
  var w=String(x.word).trim();if(lang.value==="Hinglish")w=tr(w);
  return{w:w,s:x.start,e:x.end};
 }).filter(function(x){return x.w});
}
function makeLines(){
 lines=[];var cur=[];
 words.forEach(function(w){
  var last=cur[cur.length-1];
  if(last&&(cur.length>=5||w.s-last.e>.6)){lines.push({ws:cur,s:cur[0].s});cur=[]}
  cur.push(w);
 });
 if(cur.length)lines.push({ws:cur,s:cur[0].s});
}
function lineText(l){return l.ws.map(function(w){return w.w}).join(" ")}

/* AI scene plan */
async function plan(k){
 var text=lines.map(function(l,i){return i+" ["+l.s.toFixed(1)+"s] "+lineText(l)}).join("\n");
 var ask="You are a video editor. Split these caption lines into scenes of about 3 to 6 seconds. User wish: "+(idea.value||"none")+
 ". For each scene describe in English a concrete picture that matches the meaning. Reply only JSON: {\"scenes\":[{\"line\":<first line number>,\"image\":\"picture description\",\"anim\":one of "+ANIM.join("|")+",\"look\":one of "+LOOK.join("|")+"}]}\n"+text;
 var r=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",
  headers:{Authorization:"Bearer "+k,"Content-Type":"application/json"},
  body:JSON.stringify({model:MODEL,reasoning_effort:"low",response_format:{type:"json_object"},messages:[{role:"user",content:ask}]})});
 if(!r.ok)throw new Error(r.status);
 var j=await r.json();
 return JSON.parse(j.choices[0].message.content).scenes;
}
function fallback(){
 var out=[],last=-9;
 lines.forEach(function(l,i){if(l.s-last>=4){out.push({line:i,image:"",anim:ANIM[out.length%ANIM.length],look:"none"});last=l.s}});
 return out;
}
function setScenes(a){
 scenes=(a||[]).filter(function(x){return lines[x.line]}).sort(function(a,b){return a.line-b.line})
 .map(function(x,i){return{s:i?lines[x.line].s:0,image:String(x.image||""),text:lineText(lines[x.line]),anim:x.anim,look:x.look,img:null}});
 return scenes.length;
}

/* AI images */
async function oneImage(pass,prompt){
 var r=await fetch(WURL,{method:"POST",headers:{"Content-Type":"application/json","x-pass":pass},body:JSON.stringify({prompt:prompt})});
 if(r.status===401)throw new Error("Image password galat hai.");
 if(!r.ok)throw new Error((await r.text()).slice(0,150));
 var im=new Image(),u=URL.createObjectURL(await r.blob());
 await new Promise(function(ok,no){im.onload=ok;im.onerror=function(){no(new Error("Image khul nahi payi"))};im.src=u});
 return im;
}
async function makeImages(pass){
 var step=Math.ceil(scenes.length/MAXIMG),total=Math.ceil(scenes.length/step),done=0,fail="",last=null;
 for(var i=0;i<scenes.length;i++){
  var sc=scenes[i];
  if(i%step===0){
   say("Image "+(++done)+"/"+total+" ban rahi hai...");
   try{
    last=await oneImage(pass,(sc.image||sc.text)+". "+(idea.value||"")+" cinematic photo, subject in center, no text");
   }catch(e){
    if(/password/.test(e.message))throw e;
    fail=e.message;
   }
  }
  sc.img=last;
 }
 return fail;
}

/* preview */
function wrap(t,max){
 var rows=[[]],wid=0,sp=g.measureText(" ").width;
 t.forEach(function(w){var m=g.measureText(w.w).width;if(wid+m>max&&rows[rows.length-1].length){rows.push([]);wid=0}rows[rows.length-1].push({o:w,m:m});wid+=m+sp});
 return{rows:rows,sp:sp};
}
function draw(){
 var t=au.currentTime,i=0,k;
 for(k=0;k<scenes.length;k++)if(t>=scenes[k].s)i=k;
 var sc=scenes[i],end=scenes[i+1]?scenes[i+1].s:(au.duration||sc.s+5);
 var p=Math.min(1,Math.max(0,(t-sc.s)/Math.max(.1,end-sc.s)));
 var z=1.16,dx=0,dy=0;
 if(sc.anim==="zoomin")z=1+.18*p;
 else if(sc.anim==="zoomout")z=1.18-.18*p;
 else if(sc.anim==="left")dx=(.5-p)*70;
 else if(sc.anim==="right")dx=(p-.5)*70;
 else if(sc.anim==="up")dy=(.5-p)*90;
 else{dx=Math.sin(t*1.3)*14;dy=Math.cos(t)*14}
 g.globalAlpha=1;g.fillStyle="#000";g.fillRect(0,0,W,H);
 g.globalAlpha=Math.min(1,(t-sc.s)/.35+.15);
 g.save();g.translate(W/2+dx,H/2+dy);g.scale(z,z);
 var im=photos.length?photos[i%photos.length]:sc.img;
 if(im&&im.complete&&im.naturalWidth){
  var f=Math.max(W/im.naturalWidth,H/im.naturalHeight),iw=im.naturalWidth*f,ih=im.naturalHeight*f;
  g.drawImage(im,-iw/2,-ih/2,iw,ih);
 }else{
  var gr=g.createLinearGradient(-W/2,-H/2,W/2,H/2);
  gr.addColorStop(0,"hsl("+(i*67%360)+",45%,30%)");gr.addColorStop(1,"#0e0c0a");
  g.fillStyle=gr;g.fillRect(-W/2,-H/2,W,H);
 }
 g.restore();g.globalAlpha=1;
 var tint={warm:"rgba(255,140,40,.18)",cool:"rgba(40,120,255,.18)",dark:"rgba(0,0,0,.35)"}[sc.look];
 if(tint){g.fillStyle=tint;g.fillRect(0,0,W,H)}
 var line=null;
 lines.forEach(function(l){if(t>=l.s&&t<l.ws[l.ws.length-1].e+.4)line=l});
 if(line){
  g.font="900 42px sans-serif";g.textAlign="left";g.lineJoin="round";g.lineWidth=8;g.strokeStyle="#000";
  var q=wrap(line.ws,W-60);
  q.rows.forEach(function(r,n){
   var tw=r.reduce(function(a,x){return a+x.m},0)+q.sp*(r.length-1),x=(W-tw)/2,y=H*.72+n*54;
   r.forEach(function(c){g.strokeText(c.o.w,x,y);g.fillStyle=(t>=c.o.s&&t<c.o.e+.1)?"#ffd60a":"#fff";g.fillText(c.o.w,x,y);x+=c.m+q.sp});
  });
 }
}
function loop(){draw();if(!au.paused)raf=requestAnimationFrame(loop)}
play.onclick=function(){
 if(!au)return;
 if(au.paused){au.play().then(loop).catch(function(){say("Audio play nahi hua.")})}else stop();
};

go.onclick=async function(){
 if(busy)return;
 var f=file.files[0],k=key.value.trim(),pass=pw.value.trim();
 if(!f)return say("Pehle audio ya video chuno.");
 if(!k)return say("Groq key daalo.");
 if(!photos.length&&!pass)return say("Image password daalo, ya apni photos chuno.");
 busy=true;stop();cv.style.display=play.style.display="none";
 try{
  try{localStorage.setItem("ff_groq",k);if(pass)localStorage.setItem("ff_imgpass",pass)}catch(e){}
  say("Awaaz nikal rahi hai...");
  var p=await pcmOf(f);
  say("Captions ban rahe hain...");
  words=await transcribe(k,p);
  if(!words.length)throw new Error("Koi shabd nahi mila.");
  makeLines();
  say("AI scenes soch raha hai...");
  var note="";
  try{if(!setScenes(await plan(k)))throw new Error("khali")}
  catch(e){setScenes(fallback());note=" (AI plan nahi mila: "+e.message+", simple plan laga diya)"}
  if(!photos.length){
   var fail=await makeImages(pass);
   if(fail)note+=" (Kuch image nahi bani: "+fail+")";
  }
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(f);au=new Audio(url);
  au.onloadeddata=draw;
  au.onended=stop;
  cv.style.display="block";play.style.display="block";
  say(scenes.length+" scenes taiyaar. Play dabao."+note);
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
