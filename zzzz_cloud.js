(function(){
var q=function(id){return document.getElementById(id)};
var F=null;
var sv=window.setVid,sa=window.setAud;
window.setVid=function(i){if(i.files&&i.files[0])F=i.files[0];return sv(i)};
window.setAud=function(i){if(i.files&&i.files[0])F=i.files[0];return sa(i)};

var v=q("vid");
v.setAttribute("preload","auto");
v.addEventListener("error",function(){toast("Video error code: "+(v.error?v.error.code:"?"))});
setInterval(function(){
 if(S.hasVid){var p=!v.paused;if(S.play!==p){S.play=p;q("play").textContent=p?"⏸":"▶"}}
},300);

var IV={"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri"};
var MA={"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri"};
var CO={"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"};
function tr(s){
 s=s.normalize("NFD").replace(/़/g,"").replace(/।/g,"").replace(/ज्ञ/g,"ग्य");
 var c=Array.from(s),o="";
 for(var i=0;i<c.length;i++){var ch=c[i],n=c[i+1];
  if(CO[ch]){o+=CO[ch];
   if(MA[n]){o+=MA[n];i++}
   else if(n==="्"){i++}
   else if(n===undefined||!/[ऀ-ॿ]/.test(n)){}
   else o+="a"}
  else if(IV[ch])o+=IV[ch];
  else if(ch==="ं"||ch==="ँ")o+="n";
  else if(ch==="ः")o+="h";
  else o+=ch}
 return o.replace(/aa$/,"a");
}

function wav(f){
 var n=f.length,b=new ArrayBuffer(44+n*2),d=new DataView(b);
 function s(o,t){for(var i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))}
 s(0,"RIFF");d.setUint32(4,36+n*2,true);s(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,16000,true);d.setUint32(28,32000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,"data");d.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var x=Math.max(-1,Math.min(1,f[i]));d.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([b],{type:"audio/wav"});
}
async function decode(file){
 var buf=await file.arrayBuffer();
 var ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000});
 var ab=await ctx.decodeAudioData(buf);
 var d=ab.getChannelData(0);
 if(ab.numberOfChannels>1){var r=ab.getChannelData(1);var m=new Float32Array(d.length);for(var i=0;i<d.length;i++)m[i]=(d[i]+r[i])/2;d=m}
 ctx.close();
 return d.length>16000*600?d.subarray(0,16000*600):d;
}

var box=q("sh-cap").querySelector(".sb");
box.insertAdjacentHTML("afterbegin",'<div style="background:#1d2030;border-radius:12px;padding:10px;margin-bottom:10px"><div class="lbl" style="margin:0 0 6px">Groq API key (ek baar daalo, phone mein save rahegi)</div><input type="text" id="gk" placeholder="gsk_..."><button class="exp" id="cb" style="width:100%;margin-top:8px">☁️ Cloud AI se auto captions</button><div class="lbl" id="cs" style="color:#ffd24a">Pehle Media mein video chuno, key daalo, phir ye button dabao.</div></div>');
if(q("aib"))q("aib").style.display="none";
if(q("ais"))q("ais").style.display="none";
try{q("gk").value=localStorage.getItem("ff_groq")||""}catch(e){}
function say(t){q("cs").textContent=t}
var busy=false;
q("cb").onclick=async function(){
 if(!F)return say("Pehle Media mein video ya audio chuno.");
 var key=q("gk").value.trim();
 if(!key)return say("Groq API key daalo.");
 try{localStorage.setItem("ff_groq",key)}catch(e){}
 if(busy)return;busy=true;
 try{
  say("Audio taiyaar ho raha hai...");
  var a=await decode(F);
  var fd=new FormData();
  fd.append("file",wav(a),"audio.wav");
  fd.append("model","whisper-large-v3");
  fd.append("response_format","verbose_json");
  fd.append("timestamp_granularities[]","word");
  fd.append("temperature","0");
  fd.append("language",S.lang==="English"?"en":"hi");
  if(S.lang==="Hinglish")fd.append("prompt","Aaj ka din bahut accha hai yaar. Chalo party karte hain, tum kaise ho, main theek hoon.");
  say("Cloud AI captions bana raha hai...");
  var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:fd});
  if(!r.ok){var t=await r.text();throw new Error(r.status+" "+t.slice(0,200))}
  var j=await r.json();
  var ws=j.words||[];
  if(!ws.length)throw new Error("Koi shabd nahi mila. Bolne wala video try karo.");
  var L=[],cur=[],prev=null;
  ws.forEach(function(x){
   var t=String(x.word||"").trim();
   if(S.lang==="Hinglish"&&/[ऀ-ॿ]/.test(t))t=tr(t);
   var end=/[.,!?।]$/.test(t);
   t=t.replace(/[.,!?।"]+$/,"").replace(/^["]+/,"");
   if(!t)return;
   if(cur.length&&(cur.length>=3||(prev&&x.start-prev.end>0.6)||prev&&prev.brk)){L.push(cur);cur=[]}
   var w=mk(t);w.ts=x.start;w.te=x.end;
   cur.push(w);prev={end:x.end,brk:end};
  });
  if(cur.length)L.push(cur);
  if(S.style==="ios")L.forEach(function(ln,i){ln[ln.length-1].e=EMO[i%4]});
  S.lines=L;S.picked.clear();render();syncTa();
  q("gt").value=L.map(function(l){return l.map(function(w){return w.t}).join(" ")}).join(" ");
  say("Ho gaya! Captions video ke time par chalenge. Galti ho to Edit text se theek karo.");
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
