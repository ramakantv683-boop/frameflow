(function(){
if(window.FFV2)return;window.FFV2=1;
var W=1080,H=1920;
var T=[["AI khud badle"],["Yellow box","sans-serif","#fff","#ffd60a","box"],["Neon glow","sans-serif","#fff","#39f5ff","glow"],["Red punch","Impact,sans-serif","#fff","#ff2d55","box"],["Gold cinema","serif","#fff8e1","#ffb300","color"],["Green pop","sans-serif","#fff","#3dff7a","color"],["Pink underline","cursive","#fff","#ff5fb0","line"],["Purple pill","sans-serif","#fff","#8b5cf6","pill"],["Outline bold","Impact,sans-serif","#111","#ff7a00","white"],["Minimal","sans-serif","#f4f4f4","#9ad1ff","color"],["Typewriter","monospace","#fff","#c6ff00","box"]];
var imgs=[],lines=[],hi=new Set(),big=new Set(),scenes=[],buf=null,ac=null,src=null,t0=0,raf=0,on=false,busy=false;
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}
var IN="width:100%;box-sizing:border-box;min-height:46px;border-radius:12px;border:1px solid #384052;background:#1b202b;color:#fff;padding:10px;margin:6px 0";
var BT="width:100%;min-height:48px;border:0;border-radius:14px;background:#5ee0c1;color:#0b2a23;font-weight:700;margin:6px 0";
function inp(type,ph){var e=el("input",IN);e.type=type;if(ph)e.placeholder=ph;return e}
var fab=el("button","position:fixed;right:10px;top:65%;z-index:9000;border:0;border-radius:24px;padding:12px 14px;background:#5ee0c1;color:#0b2a23;font-weight:800","AI Video 2");
var box=el("div","position:fixed;inset:0;z-index:9001;background:#12151c;color:#fff;overflow:auto;padding:16px;box-sizing:border-box;display:none;font-family:sans-serif");
var close=el("button",BT,"✕ Band karo");
var pics=inp("file");pics.accept="image/*";pics.multiple=true;
var media=inp("file");media.accept="audio/*,video/*";
var logo=inp("text","Logo naam"),tpl=el("select",IN),key=inp("password","Groq key");
T.forEach(function(t,i){tpl.add(new Option(t[0],i))});
var go=el("button",BT,"Video banao"),msg=el("div","color:#ffd66b;font-size:14px;margin:8px 0");
var cv=el("canvas","display:none;width:100%;max-width:340px;margin:0 auto;border-radius:14px");cv.width=W;cv.height=H;
var play=el("button",BT+";display:none","▶ Play / Stop");
[close,el("div","","Images"),pics,el("div","","Audio ya video (3 minute tak)"),media,logo,tpl,key,go,msg,cv,play].forEach(function(e){box.appendChild(e)});
document.body.appendChild(fab);document.body.appendChild(box);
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
 var h={Authorization:"Bearer "+key.value.trim()};if(json)h["Content-Type"]="application/json";
 var r=await fetch("https://api.groq.com/openai/v1/"+path,{method:"POST",headers:h,body:body});
 if(!r.ok)throw new Error("Groq "+r.status+" "+(await r.text()).slice(0,140));
 return r.json();
}
function img(f){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error("Image nahi khuli"))};i.src=URL.createObjectURL(f)})}
go.onclick=async function(){
 if(busy)return;
 var m=media.files[0];
 if(!pics.files.length||!m||!key.value.trim())return say("Images, audio/video aur Groq key teeno chahiye.");
 busy=true;stop();cv.style.display=play.style.display="none";
 try{
  try{localStorage.setItem("ff_groq",key.value.trim());localStorage.setItem("ff_logo",logo.value)}catch(e){}
  say("Audio nikal raha hai...");
  imgs=await Promise.all(Array.from(pics.files).map(img));
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  buf=await ac.decodeAudioData(await m.arrayBuffer());
  if(buf.duration>185)throw new Error("3 minute se chhoti file chuno.");
  var off=new OfflineAudioContext(1,Math.ceil(buf.duration*16000),16000),s=off.createBufferSource();
  s.buffer=buf;s.connect(off.destination);s.start();
  var pcm=(await off.startRendering()).getChannelData(0);
  say("Captions ban rahe hain...");
  var fd=new FormData();fd.append("file",wav(pcm),"a.wav");
  [["model","whisper-large-v3"],["response_format","verbose_json"],["timestamp_granularities[]","word"]].forEach(function(a){fd.append(a[0],a[1])});
  var words=((await groq("audio/transcriptions",fd)).words||[]).map(function(w,i){return{i:i,w:tr(w.word.trim()),s:w.start,e:w.end}});
  if(!words.length)throw new Error("Koi shabd nahi mila.");
  lines=[];var c=[];
  words.forEach(function(w){var l=c[c.length-1];if(l&&(c.length>=4||w.s-l.e>.6)){lines.push(c);c=[]}c.push(w)});
  lines.push(c);
  say("AI important shabd chun raha hai...");hi=new Set();big=new Set();
  try{
   var r=await groq("chat/completions",JSON.stringify({model:"openai/gpt-oss-120b",reasoning_effort:"low",response_format:{type:"json_object"},messages:[{role:"user",content:"Pick caption words to emphasise. About 1 per 4 words to highlight, fewer to make big. Reply only JSON {\"highlight\":[indexes],\"big\":[indexes]}\n"+words.map(function(w){return w.i+":"+w.w}).join(" ")}]}),true);
   var j=JSON.parse(r.choices[0].message.content);
   j.highlight.forEach(function(x){hi.add(+x)});j.big.forEach(function(x){big.add(+x)});
  }catch(e){lines.forEach(function(l){hi.add(l.reduce(function(a,b){return b.w.length>a.w.length?b:a}).i)})}
  scenes=[0];lines.forEach(function(l){if(l[0].s-scenes[scenes.length-1]>=3)scenes.push(l[0].s)});
  cv.style.display="block";play.style.display="block";draw(Math.min(1,buf.duration));
  say("Taiyaar. Play dabao. Template kabhi bhi badal sakte ho.");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
function cl(x){return Math.max(0,Math.min(1,x))}
function pic(i,p){
 var im=imgs[i%imgs.length],m=i%4,z=m==0?1+.1*p:m==1?1.1-.1*p:1.06,dx=m==2?(.5-p)*60:0,dy=m==3?(p-.5)*90:0;
 var f=Math.max(W/im.width,H/im.height)*1.1;
 g.drawImage(im,(W-im.width*f)/2,(H-im.height*f)/2,im.width*f,im.height*f);
 g.fillStyle="rgba(0,0,0,.6)";g.fillRect(0,0,W,H);
 var k=Math.min(W/im.width,H/im.height)*z,a=im.width*k,b=im.height*k;
 g.drawImage(im,(W-a)/2+dx,(H-b)/2+dy,a,b);
}
function draw(t){
 var i=0;scenes.forEach(function(s,k){if(t>=s)i=k});
 var end=scenes[i+1]||buf.duration,p=cl((t-scenes[i])/Math.max(.1,end-scenes[i])),a=cl((t-scenes[i])/.5);
 g.fillStyle="#000";g.fillRect(0,0,W,H);
 if(i&&a<1){pic(i-1,1);g.save();
  if(i%3==0)g.globalAlpha=a;else if(i%3==1)g.translate(W*(1-a),0);else{g.beginPath();g.arc(W/2,H/2,a*H*.6+1,0,7);g.clip()}
  pic(i,p);g.restore();
 }else pic(i,p);
 g.fillStyle="#fff";
 for(var n=0;n<22;n++){g.globalAlpha=.1+.3*Math.abs(Math.sin(t*1.5+n));g.beginPath();g.arc((n*397+Math.sin(t+n)*40)%W,H-((t*(30+n%5*18)+n*211)%H),3+n%3*2,0,7);g.fill()}
 g.globalAlpha=1;
 var li=-1;lines.forEach(function(l,k){if(t>=l[0].s&&t<l[l.length-1].e+.4)li=k});
 if(li>=0)cap(lines[li],li,t);
 if(logo.value){g.textAlign="center";g.textBaseline="middle";g.font="900 52px sans-serif";g.lineWidth=8;g.strokeStyle="#000";g.strokeText(logo.value,W/2,H-80);g.fillStyle="hsl("+(t*90%360)+",100%,68%)";g.fillText(logo.value,W/2,H-80)}
}
function cap(l,li,t){
 var st=T[+tpl.value||1+li%(T.length-1)],font=st[1],col=st[2],h=st[3],mode=st[4];
 g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
 var rows=l.map(function(w){var z=big.has(w.i)?150:hi.has(w.i)?112:86;g.font="900 "+z+"px "+font;var m=g.measureText(w.w).width;if(m>W-150){z*=(W-150)/m;m=W-150}return{w:w,z:z,m:m}});
 var y=H*.72-rows.reduce(function(s,r){return s+r.z*1.15},0)/2;
 rows.forEach(function(r){
  var w=r.w,z=r.z,m=r.m;y+=z*1.15;
  var k=cl((t-w.s+.05)/.25);if(!k)return;
  var E=hi.has(w.i)||big.has(w.i),now=t>=w.s&&t<w.e+.08,sc=.6+.4*k+Math.sin(k*3.14)*.14+(now?.05:0),fill=E?h:col;
  g.save();g.translate(W/2,y-z/2);g.scale(sc,sc);g.font=(E?900:500)+" "+z+"px "+font;
  if(E&&(mode=="box"||mode=="pill")){g.fillStyle=h;g.beginPath();if(g.roundRect)g.roundRect(-m/2-24,-z*.56,m+48,z*1.1,mode=="pill"?z/2:14);else g.rect(-m/2-24,-z*.56,m+48,z*1.1);g.fill();fill=mode=="pill"?"#fff":"#111"}
  else{g.lineWidth=z*.13;g.strokeStyle=mode=="white"?"#fff":"#000";g.strokeText(w.w,0,0)}
  if(mode=="glow"){g.shadowColor=h;g.shadowBlur=E?45:15}
  g.fillStyle=fill;g.fillText(w.w,0,0);
  if(E&&mode=="line"){g.fillStyle=h;g.fillRect(-m/2,z*.55,m*k,12)}
  g.restore();
 });
}
play.onclick=async function(){
 if(on)return stop();
 await ac.resume();src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.onended=stop;
 on=true;t0=ac.currentTime;src.start();
 (function loop(){if(!on)return;draw(Math.max(0,ac.currentTime-t0));raf=requestAnimationFrame(loop)})();
};
})();
