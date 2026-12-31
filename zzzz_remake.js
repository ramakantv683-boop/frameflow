(function(){
if(window.FFRM)return;window.FFRM=1;
var WURL="https://frameflow-img.rajvdkktj.workers.dev/",W=1080,H=1920;
var STYLE="soft semi-realistic 2D anime illustration, smooth shading, large expressive eyes, clean pastel studio background, correct anatomy, each person has exactly two arms and two hands, no text, no lettering";
var GIRL="a young woman with a long side braid, peach pink salwar kameez and matching dupatta, white shoes";
var BOY="a young man with wavy brown hair, olive green overshirt, white t-shirt, cream trousers, white sneakers";
var words=[],lines=[],scenes=[],refs=[],au=null,url=null,raf=0,busy=false,logo="",credit="",cur=0;
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}
var BTN="height:48px;border:0;border-radius:14px;font-weight:700;width:100%;margin:6px 0;";
var IN="width:100%;box-sizing:border-box;padding:10px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;margin:6px 0";
function inp(type,ph){var e=el("input",IN);e.type=type;if(ph)e.placeholder=ph;return e}
var fab=el("button","position:fixed;right:10px;top:55%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#e6c58a;color:#111;font-weight:800","Remake");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#0e0c0a;color:#fff;overflow:auto;padding:16px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BTN+"background:#2a251d;color:#fff","✕ Band karo");
var file=inp("file");file.accept="video/*";
var name=inp("text","Aapka logo naam"),own=inp("text","Video ke maalik ka naam (credit)"),key=inp("password","Groq key"),pw=inp("password","Image password");
var go=el("button",BTN+"background:#e6c58a;color:#111","Remake Banao");
var msg=el("div","font-size:13px;color:#e6c58a;margin:8px 0");
var cv=el("canvas","display:none;width:100%;max-width:340px;margin:0 auto;border-radius:16px");cv.width=W;cv.height=H;
var play=el("button",BTN+"background:#2a251d;color:#fff;display:none","▶ Play / Pause");
var redo=el("button",BTN+"background:#2a251d;color:#fff;display:none","↻ Kharab scene dobara banao");
[close,el("div","","Video chuno (3 minute tak)"),file,name,own,key,pw,go,msg,cv,play,redo].forEach(function(e){box.appendChild(e)});
document.body.appendChild(fab);document.body.appendChild(box);
var g=cv.getContext("2d");
function say(t){msg.textContent=t}
function stop(){if(au)au.pause();cancelAnimationFrame(raf)}
var SAVE=[[name,"ff_logo"],[key,"ff_groq"],[pw,"ff_imgpass"]];
fab.onclick=function(){box.style.display="block";SAVE.forEach(function(a){try{if(!a[0].value)a[0].value=localStorage.getItem(a[1])||""}catch(e){}})};
close.onclick=function(){stop();box.style.display="none"};

async function pcmOf(f){
 var C=window.AudioContext||window.webkitAudioContext,ctx=new C({sampleRate:16000});
 try{var ab=await ctx.decodeAudioData(await f.arrayBuffer());
  if(ab.duration>185)throw new Error("3 minute se chhoti video chuno.");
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
function voice(p,a,b){
 var f=[];
 for(var s=Math.floor(a*16000);s+853<Math.min(p.length,b*16000);s+=1600){
  var e=0,best=0,lag=0;for(var i=0;i<640;i++)e+=p[s+i]*p[s+i];
  if(e<.3)continue;
  for(var L=45;L<=213;L++){var c=0,e2=0;for(var j=0;j<640;j++){c+=p[s+j]*p[s+j+L];e2+=p[s+j+L]*p[s+j+L]}
   var r=c/Math.sqrt(e*e2+1e-9);if(r>best+.03){best=r;lag=L}}
  if(best>.55)f.push(16000/lag);
 }
 if(f.length<3)return "";
 f.sort(function(x,y){return x-y});
 return f[f.length>>1]>180?"girl":"boy";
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
async function captions(k,p){
 var fd=new FormData();
 fd.append("file",wav(p),"audio.wav");
 [["model","whisper-large-v3"],["response_format","verbose_json"],["timestamp_granularities[]","word"],["temperature","0"]].forEach(function(a){fd.append(a[0],a[1])});
 var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+k},body:fd});
 if(!r.ok)throw new Error("Groq "+r.status+" "+(await r.text()).slice(0,150));
 words=((await r.json()).words||[]).map(function(x){return{w:tr(String(x.word).trim()),s:x.start,e:x.end}}).filter(function(x){return x.w});
 lines=[];var c=[];
 words.forEach(function(w){var last=c[c.length-1];
  if(last&&(c.length>=4||w.s-last.e>.6)){lines.push(c);c=[]}
  c.push(w)});
 if(c.length)lines.push(c);
}
function shrink(src,w,h){
 var f=Math.min(1,500/Math.max(w,h)),c=el("canvas");c.width=Math.round(w*f);c.height=Math.round(h*f);
 c.getContext("2d").drawImage(src,0,0,c.width,c.height);return c;
}
function b64(c){return c.toDataURL("image/jpeg",.9).split(",")[1]}
function seek(v,t){return new Promise(function(ok,no){var T=setTimeout(function(){no(new Error("Video frame nahi mila"))},8000);v.onseeked=function(){clearTimeout(T);ok()};v.currentTime=t})}
async function readVideo(f,p){
 var dur=p.length/16000,v=el("video");v.muted=true;v.playsInline=true;v.preload="auto";
 await new Promise(function(ok,no){v.onloadeddata=ok;v.onerror=function(){no(new Error("Video khul nahi payi"))};v.src=URL.createObjectURL(f)});
 var s=el("canvas");s.width=18;s.height=32;var x=s.getContext("2d",{willReadFrequently:true}),prev=null,cuts=[0],gap=Math.max(2,dur/12);
 for(var t=.1;t<dur-.5;t+=.5){
  await seek(v,t);x.drawImage(v,0,0,18,32);var d=x.getImageData(0,0,18,32).data,diff=0;
  if(prev)for(var i=0;i<d.length;i+=4)diff+=Math.abs(d[i]-prev[i])+Math.abs(d[i+1]-prev[i+1])+Math.abs(d[i+2]-prev[i+2]);
  prev=d;
  var since=t-cuts[cuts.length-1];
  if(cuts.length<12&&since>=gap&&(diff/(18*32*3)>22||since>=Math.max(5,gap)))cuts.push(t);
 }
 scenes=[];
 for(var j=0;j<cuts.length;j++){
  await seek(v,Math.min(dur-.1,cuts[j]+.8));
  scenes.push({s:cuts[j],frame:b64(shrink(v,v.videoWidth,v.videoHeight)),who:voice(p,cuts[j],cuts[j+1]||dur),img:null});
 }
}
async function ai(body){
 var r=await fetch(WURL,{method:"POST",headers:{"Content-Type":"application/json","x-pass":pw.value.trim()},body:JSON.stringify(body)});
 if(r.status===401)throw new Error("Image password galat hai.");
 if(!r.ok)throw new Error((await r.text()).slice(0,200));
 var im=new Image(),u=URL.createObjectURL(await r.blob());
 await new Promise(function(ok,no){im.onload=ok;im.onerror=no;im.src=u});return im;
}
function scene(i){
 var w=scenes[i].who;
 return ai({width:1088,height:1920,refs:[scenes[i].frame].concat(refs),prompt:"Image 1 is the layout guide. Draw a new illustration with the same number of people, same positions, body poses, hand gestures, facial expressions, camera distance and background colour as image 1. Any woman or girl must be the character of image 2 ("+GIRL+"). Any man or boy must be the character of image 3 ("+BOY+"). Take faces and clothes only from images 2 and 3, and poses only from image 1."+(w?" The "+w+" is speaking in this moment.":"")+" "+STYLE});
}
async function makeImages(){
 refs=[];
 for(var c of [["Ladki",GIRL],["Ladka",BOY]]){
  say(c[0]+" ka character ban raha hai...");
  var h=await ai({prompt:c[1]+", half body portrait, hands not visible, plain background, "+STYLE,width:512,height:512});
  refs.push(b64(shrink(h,h.naturalWidth,h.naturalHeight)));
 }
 var last=null,fail="";
 for(var i=0;i<scenes.length;i++){
  say("Scene "+(i+1)+"/"+scenes.length+" ban raha hai...");
  try{last=await scene(i)}catch(e){fail=e.message}
  scenes[i].img=last;
 }
 if(!last)throw new Error("Image nahi bani: "+fail);
 scenes.forEach(function(s){s.img=s.img||last});
 return fail;
}
function clamp(x){return Math.max(0,Math.min(1,x))}
function pic(i,p){
 var im=scenes[i].img,z=i%2?1.07-.05*p:1.01+.05*p;
 var f=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,w=im.naturalWidth*f,h=im.naturalHeight*f;
 g.drawImage(im,(W-w)/2,(H-h)*.8,w,h);
}
function effects(t){
 g.fillStyle="#fff";
 for(var i=0;i<18;i++){g.globalAlpha=.15+.25*Math.abs(Math.sin(t*1.5+i));g.beginPath();g.arc((i*397+Math.sin(t+i)*40)%W,H-((t*(30+i%5*18)+i*211)%H),3+i%3*2,0,7);g.fill()}
 g.globalAlpha=1;
}
function caption(line,t){
 var y=H*.07;g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
 line.forEach(function(w){
  var size=88,s=w.w.toUpperCase();g.font="900 "+size+"px sans-serif";
  var m=g.measureText(s).width;if(m>W-140){size*=(W-140)/m;m=W-140}
  y+=size*1.12;var k=clamp((t-w.s+.05)/.25);if(!k)return;
  g.save();g.translate(W/2,y-size*.4);var z=.6+.4*k+Math.sin(k*3.14)*.15;g.scale(z,z);g.font="900 "+size+"px sans-serif";
  if(t>=w.s&&t<w.e+.08){g.fillStyle="#ffd60a";g.fillRect(-m/2-20,-size*.55,m+40,size*1.08);g.fillStyle="#111"}
  else{g.lineWidth=size*.14;g.strokeStyle="#fff";g.strokeText(s,0,0);g.fillStyle="#111"}
  g.fillText(s,0,0);g.restore();
 });
}
function marks(t){
 g.save();g.textBaseline="middle";g.lineJoin="round";g.lineWidth=8;g.strokeStyle="#000";
 g.font="700 34px sans-serif";g.textAlign="left";g.strokeText("Credit: "+credit,32,50);g.fillStyle="#fff";g.fillText("Credit: "+credit,32,50);
 g.font="900 52px sans-serif";
 var total=g.measureText(logo).width,f=Math.min(1,(W-100)/(total||1));
 g.translate((W-total*f)/2,H-80);g.scale(f,f);var x=0;
 Array.from(logo).forEach(function(c,i){
  var y=Math.sin(t*4-i*.5)*8;g.strokeText(c,x,y);g.fillStyle="hsl("+((t*90+i*24)%360)+",100%,65%)";g.fillText(c,x,y);x+=g.measureText(c).width;
 });
 g.restore();
}
function draw(){
 var t=au.currentTime,i=0,k;
 for(k=0;k<scenes.length;k++)if(t>=scenes[k].s)i=k;
 cur=i;
 var end=scenes[i+1]?scenes[i+1].s:(au.duration||scenes[i].s+5),p=clamp((t-scenes[i].s)/Math.max(.1,end-scenes[i].s)),a=clamp((t-scenes[i].s)/.45);
 g.fillStyle="#000";g.fillRect(0,0,W,H);
 if(i&&a<1){pic(i-1,1);g.globalAlpha=a;pic(i,p);g.globalAlpha=1}else pic(i,p);
 effects(t);
 var line=null;lines.forEach(function(l){if(t>=l[0].s&&t<l[l.length-1].e+.4)line=l});
 if(line)caption(line,t);
 marks(t);
}
function loop(){draw();if(!au.paused)raf=requestAnimationFrame(loop)}
play.onclick=function(){if(!au)return;if(au.paused)au.play().then(loop).catch(function(){say("Audio play nahi hua.")});else stop()};
redo.onclick=async function(){
 if(busy)return;busy=true;stop();var i=cur;
 say("Scene "+(i+1)+" dobara ban raha hai...");
 try{scenes[i].img=await scene(i);draw();say("Scene "+(i+1)+" badal gaya.")}catch(e){say("Error: "+e.message)}
 busy=false;
};
go.onclick=async function(){
 if(busy)return;
 var f=file.files[0],k=key.value.trim();logo=name.value.trim();credit=own.value.trim();
 if(!f||!k||!pw.value.trim()||!credit)return say("Video, maalik ka naam, Groq key aur image password zaroori hain.");
 busy=true;stop();cv.style.display=play.style.display=redo.style.display="none";
 try{
  SAVE.forEach(function(a){try{localStorage.setItem(a[1],a[0].value.trim())}catch(e){}});
  say("Awaaz nikal rahi hai...");var p=await pcmOf(f);
  say("Captions ban rahe hain...");await captions(k,p);
  say("Video ke scene dekhe ja rahe hain...");await readVideo(f,p);
  var fail=await makeImages();
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(f);au=new Audio(url);au.onloadeddata=draw;au.onended=stop;
  cv.style.display="block";play.style.display=redo.style.display="block";
  say(scenes.length+" scenes taiyaar. Play dabao."+(fail?" (Kuch image nahi bani: "+fail+")":""));
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
