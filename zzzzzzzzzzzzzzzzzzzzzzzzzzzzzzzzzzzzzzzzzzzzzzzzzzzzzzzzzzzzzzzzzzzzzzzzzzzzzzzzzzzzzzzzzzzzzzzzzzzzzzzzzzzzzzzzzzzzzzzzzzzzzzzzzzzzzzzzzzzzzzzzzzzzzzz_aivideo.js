(function(){
if(window.FFAI)return;window.FFAI=1;
var MODEL="openai/gpt-oss-120b",WURL="https://frameflow-img.rajvdkktj.workers.dev/",MAXIMG=12;
var STYLE="premium 2D animation movie illustration, clean line art, cel shading, cinematic rim light, vibrant colors, vertical composition, no text, no letters";
var W=1080,H=1920,words=[],lines=[],scenes=[],photos=[],au=null,url=null,raf=0,busy=false;
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}
var BTN="height:48px;border:0;border-radius:14px;font-weight:700;font-size:15px;width:100%;margin:6px 0;";
var IN="width:100%;box-sizing:border-box;padding:10px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;margin:6px 0;font-size:14px";
function inp(type,ph,accept){var e=el("input",IN);e.type=type;if(ph)e.placeholder=ph;if(accept)e.accept=accept;return e}
var fab=el("button","position:fixed;right:10px;top:45%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#e6c58a;color:#111;font-weight:800;box-shadow:0 3px 12px #0009","AI Video");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#0e0c0a;color:#fff;overflow:auto;padding:16px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BTN+"background:#2a251d;color:#fff","✕ Band karo");
var file=inp("file","","audio/*,video/*");
var hero=el("textarea",IN);hero.rows=2;hero.placeholder="Character kaisa ho? Jaise: young Indian boy, black hair, yellow hoodie";
var heroPic=inp("file","","image/*");
var pics=inp("file","","image/*");pics.multiple=true;
var idea=el("textarea",IN);idea.rows=2;idea.placeholder="Kaisa video chahiye? (optional)";
var lang=el("select",IN);["Hinglish","Hindi","English"].forEach(function(x){lang.appendChild(el("option","",x))});
var key=inp("password","Groq key (gsk_...)"),pw=inp("password","Image password (Cloudflare wala PASS)");
var go=el("button",BTN+"background:#e6c58a;color:#111","AI Video Banao");
var msg=el("div","font-size:13px;color:#e6c58a;margin:8px 0");
var cv=el("canvas","display:none;width:100%;max-width:340px;margin:0 auto;border-radius:16px");cv.width=W;cv.height=H;
var play=el("button",BTN+"background:#2a251d;color:#fff;display:none","▶ Play / Pause");
[close,el("div","","Audio ya video (3 minute tak)"),file,el("div","","Character"),hero,el("div","","Character ki photo (optional)"),heroPic,el("div","","Apni scene photos (optional, khali = AI)"),pics,idea,lang,key,pw,go,msg,cv,play].forEach(function(e){box.appendChild(e)});
document.body.appendChild(fab);document.body.appendChild(box);
var g=cv.getContext("2d");
function say(t){msg.textContent=t}
function stop(){if(au)au.pause();cancelAnimationFrame(raf)}
fab.onclick=function(){box.style.display="block";try{
 if(!key.value)key.value=localStorage.getItem("ff_groq")||"";
 if(!pw.value)pw.value=localStorage.getItem("ff_imgpass")||"";
 if(!hero.value)hero.value=localStorage.getItem("ff_hero")||"";
}catch(e){}};
close.onclick=function(){stop();box.style.display="none"};
function load(blob){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im)};im.onerror=function(){no(new Error("Image khul nahi payi"))};im.src=URL.createObjectURL(blob)})}
pics.onchange=async function(){photos=await Promise.all(Array.from(pics.files).map(load))};

async function pcmOf(f){
 var C=window.AudioContext||window.webkitAudioContext,ctx=new C({sampleRate:16000});
 try{var ab=await ctx.decodeAudioData(await f.arrayBuffer());
  if(ab.duration>185)throw new Error("3 minute se chhota audio/video chuno.");
  return ab.getChannelData(0);
 }finally{ctx.close()}
}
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
 var c=Array.from(s.normalize("NFD").replace(/़/g,"").replace(/।/g,"")),o="";
 for(var i=0;i<c.length;i++){var h=c[i],n=c[i+1];
  if(CO[h]){o+=CO[h];if(MA[n]){o+=MA[n];i++}else if(n==="्")i++;else if(n&&/[ऀ-ॿ]/.test(n))o+="a"}
  else if(IV[h])o+=IV[h];else if(h==="ं"||h==="ँ")o+="n";else o+=h}
 return o.replace(/aa$/,"a");
}
async function groq(path,k,body,json){
 var h={Authorization:"Bearer "+k};if(json)h["Content-Type"]="application/json";
 var r=await fetch("https://api.groq.com/openai/v1/"+path,{method:"POST",headers:h,body:body});
 if(!r.ok)throw new Error("Groq "+r.status+" "+(await r.text()).slice(0,150));
 return r.json();
}
async function transcribe(k,p){
 var fd=new FormData();
 [["file",wav(p)],["model","whisper-large-v3"],["response_format","verbose_json"],["timestamp_granularities[]","word"],["temperature","0"],["language",lang.value==="English"?"en":"hi"]].forEach(function(a){fd.append(a[0],a[1])});
 var j=await groq("audio/transcriptions",k,fd);
 return (j.words||[]).map(function(x){var w=String(x.word).trim();return{w:lang.value==="Hinglish"?tr(w):w,s:x.start,e:x.end}}).filter(function(x){return x.w});
}
function text(l){return l.ws.map(function(w){return w.w}).join(" ")}
function makeLines(){
 lines=[];var cur=[];
 words.forEach(function(w){var last=cur[cur.length-1];
  if(last&&(cur.length>=4||w.s-last.e>.6)){lines.push({ws:cur,s:cur[0].s});cur=[]}
  cur.push(w)});
 if(cur.length)lines.push({ws:cur,s:cur[0].s});
}
async function plan(k){
 var ask="Split these caption lines into video scenes of 3 to 5 seconds. User wish: "+(idea.value||"none")+
 ". The same main character appears in the video. For each scene write in English what the character is doing, the expression, place and camera angle, matching the meaning. Reply only JSON {\"scenes\":[{\"line\":<first line number>,\"image\":\"description\"}]}\n"+
 lines.map(function(l,i){return i+" ["+l.s.toFixed(1)+"s] "+text(l)}).join("\n");
 var j=await groq("chat/completions",k,JSON.stringify({model:MODEL,reasoning_effort:"low",response_format:{type:"json_object"},messages:[{role:"user",content:ask}]}),true);
 return JSON.parse(j.choices[0].message.content).scenes;
}
function fallback(){
 var out=[],last=-9;
 lines.forEach(function(l,i){if(l.s-last>=4){out.push({line:i,image:text(l)});last=l.s}});
 return out;
}
function setScenes(a){
 scenes=(a||[]).filter(function(x){return lines[x.line]}).sort(function(a,b){return a.line-b.line})
 .map(function(x,i){return{s:i?lines[x.line].s:0,image:String(x.image||text(lines[x.line])),img:null}});
 return scenes.length;
}
async function ai(pass,body){
 var r=await fetch(WURL,{method:"POST",headers:{"Content-Type":"application/json","x-pass":pass},body:JSON.stringify(body)});
 if(r.status===401)throw new Error("Image password galat hai.");
 if(!r.ok)throw new Error((await r.text()).slice(0,200));
 return load(await r.blob());
}
function small(im){
 var f=Math.min(1,500/Math.max(im.naturalWidth,im.naturalHeight)),c=el("canvas");
 c.width=Math.round(im.naturalWidth*f);c.height=Math.round(im.naturalHeight*f);
 c.getContext("2d").drawImage(im,0,0,c.width,c.height);
 return c.toDataURL("image/jpeg",.9).split(",")[1];
}
async function makeImages(pass){
 var who=hero.value.trim()||"a friendly young Indian character";
 say("Character ban raha hai...");
 var h=heroPic.files[0]?await load(heroPic.files[0]):await ai(pass,{prompt:who+", full body, front view, plain background, "+STYLE,width:512,height:512});
 var ref=small(h),step=Math.ceil(scenes.length/MAXIMG),total=Math.ceil(scenes.length/step),n=0,last=null,fail="";
 for(var i=0;i<scenes.length;i++){
  if(i%step===0){
   say("HD image "+(++n)+"/"+total+" ban rahi hai...");
   try{last=await ai(pass,{prompt:"The same character as the reference image ("+who+"). "+scenes[i].image+". "+STYLE,width:1088,height:1920,ref:ref})}
   catch(e){fail=e.message}
  }
  scenes[i].img=last;
 }
 if(!last)throw new Error("Image nahi bani: "+fail);
 return fail;
}

/* drawing */
function clamp(x){return Math.max(0,Math.min(1,x))}
function back(x){x=clamp(x)-1;return 1+x*x*(2.7*x+1.7)}
function pic(i,p){
 var im=photos.length?photos[i%photos.length]:scenes[i].img;if(!im)return;
 var m=i%4,z=m===0?1.04+.16*p:m===1?1.2-.14*p:1.16,dx=m===2?(.5-p)*120:0,dy=m===3?(p-.5)*160:0;
 var f=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,iw=im.naturalWidth*f,ih=im.naturalHeight*f;
 g.drawImage(im,(W-iw)/2+dx,(H-ih)/2+dy,iw,ih);
}
function effects(t){
 var v=g.createRadialGradient(W/2,H*.45,W*.35,W/2,H/2,H*.68);
 v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.6)");g.fillStyle=v;g.fillRect(0,0,W,H);
 g.globalCompositeOperation="screen";
 var x=W/2+Math.sin(t*.5)*W*.6,l=g.createRadialGradient(x,0,0,x,0,900);
 l.addColorStop(0,"rgba(255,170,80,.32)");l.addColorStop(1,"rgba(255,170,80,0)");g.fillStyle=l;g.fillRect(0,0,W,H);
 g.fillStyle="#ffe6b0";
 for(var i=0;i<28;i++){
  g.globalAlpha=.15+.35*Math.abs(Math.sin(t*1.5+i));
  g.beginPath();g.arc((i*397+Math.sin(t+i)*40)%W,H-((t*(30+i%5*18)+i*211)%H),3+i%4*2,0,7);g.fill();
 }
 g.globalAlpha=1;g.globalCompositeOperation="source-over";
}
function type(line,style,t){
 var big=0;line.ws.forEach(function(w,i){if(w.w.length>line.ws[big].w.length)big=i});
 var rows=line.ws.map(function(w,i){
  var size=style===2?(i===big?170:80):110;
  g.font="900 "+size+"px sans-serif";
  var m=g.measureText(w.w.toUpperCase()).width;
  if(m>W-140){size*=(W-140)/m;m=W-140}
  return{w:w,size:size,m:m};
 });
 var y=H*.76-rows.reduce(function(a,r){return a+r.size*1.08},0)/2;
 rows.forEach(function(r,i){
  var w=r.w,on=t>=w.s&&t<w.e+.08,k=(t-w.s+.05)/.25;y+=r.size*1.08;
  if(k<=0)return;
  g.save();g.translate(W/2+(style===1?(1-clamp(k))*(i%2?300:-300):0),y-r.size*.35);
  var s=style===1?1:back(k);g.scale(s,s);g.globalAlpha=clamp(k*2);
  g.font="900 "+r.size+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
  if(on&&style<2){g.fillStyle=style?"#ff3d71":"#ffd60a";g.beginPath();var bx=-r.m/2-24,by=-r.size*.56;
   if(g.roundRect)g.roundRect(bx,by,r.m+48,r.size*1.1,22);else g.rect(bx,by,r.m+48,r.size*1.1);g.fill()}
  g.shadowColor="rgba(0,0,0,.7)";g.shadowBlur=24;g.shadowOffsetY=8;
  g.lineWidth=r.size*.1;g.strokeStyle="#111";
  var s2=w.w.toUpperCase(),gold=style===2&&i===big;
  if(!(on&&style<2))g.strokeText(s2,0,0);
  if(gold){var gr=g.createLinearGradient(0,-r.size/2,0,r.size/2);gr.addColorStop(0,"#fff3b0");gr.addColorStop(1,"#ff9d00");g.fillStyle=gr}
  else g.fillStyle=on&&style===0?"#111":"#fff";
  g.fillText(s2,0,0);g.restore();
 });
}
function draw(){
 var t=au.currentTime,i=0,k;
 for(k=0;k<scenes.length;k++)if(t>=scenes[k].s)i=k;
 var sc=scenes[i],end=scenes[i+1]?scenes[i+1].s:(au.duration||sc.s+5),p=clamp((t-sc.s)/Math.max(.1,end-sc.s)),a=clamp((t-sc.s)/.5),e=a*a*(3-2*a);
 g.fillStyle="#000";g.fillRect(0,0,W,H);
 if(i&&a<1){
  pic(i-1,1);g.save();var m=i%4;
  if(m===0)g.globalAlpha=e;
  else if(m===1)g.translate(0,H*(1-e));
  else if(m===2){g.translate(W/2,H/2);g.scale(1.6-.6*e,1.6-.6*e);g.translate(-W/2,-H/2);g.globalAlpha=e}
  else{g.beginPath();g.arc(W/2,H/2,e*H*.6+1,0,7);g.clip()}
  pic(i,p);g.restore();
  if(m===2){g.fillStyle="rgba(255,255,255,"+(.6*(1-e))+")";g.fillRect(0,0,W,H)}
 }else pic(i,p);
 effects(t);
 var line=null,n=0;
 lines.forEach(function(l,j){if(t>=l.s&&t<l.ws[l.ws.length-1].e+.4){line=l;n=j}});
 if(line)type(line,n%3,t);
}
function loop(){draw();if(!au.paused)raf=requestAnimationFrame(loop)}
play.onclick=function(){if(!au)return;if(au.paused)au.play().then(loop).catch(function(){say("Audio play nahi hua.")});else stop()};
go.onclick=async function(){
 if(busy)return;
 var f=file.files[0],k=key.value.trim(),pass=pw.value.trim();
 if(!f)return say("Pehle audio ya video chuno.");
 if(!k)return say("Groq key daalo.");
 if(!photos.length&&!pass)return say("Image password daalo, ya apni photos chuno.");
 busy=true;stop();cv.style.display=play.style.display="none";
 try{
  try{localStorage.setItem("ff_groq",k);localStorage.setItem("ff_hero",hero.value);if(pass)localStorage.setItem("ff_imgpass",pass)}catch(e){}
  say("Awaaz nikal rahi hai...");var p=await pcmOf(f);
  say("Captions ban rahe hain...");words=await transcribe(k,p);
  if(!words.length)throw new Error("Koi shabd nahi mila.");
  makeLines();say("AI scenes soch raha hai...");
  var note="";
  try{if(!setScenes(await plan(k)))throw new Error("khali")}
  catch(e){setScenes(fallback());note=" (simple plan laga: "+e.message+")"}
  if(!photos.length){var fail=await makeImages(pass);if(fail)note+=" (Kuch image nahi bani: "+fail+")"}
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(f);au=new Audio(url);au.onloadeddata=draw;au.onended=stop;
  cv.style.display="block";play.style.display="block";
  say(scenes.length+" scenes taiyaar. Play dabao."+note);
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
