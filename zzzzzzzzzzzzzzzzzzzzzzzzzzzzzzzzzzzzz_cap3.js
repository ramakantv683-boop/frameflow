(function(){
var q=function(id){return document.getElementById(id)};
if(!window.FFTL||!FFTL.clips||!q("cb"))return;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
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
async function mix(total){
 var N=Math.min(Math.ceil(total*16000),16000*600),out=new Float32Array(N);
 var ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000}),cache=new Map(),cs=FFTL.clips();
 for(var i=0;i<cs.length;i++){
  var c=cs[i];if(c.type!=="vid")continue;
  var pcm=cache.get(c.blob);
  if(pcm===undefined){
   try{
    var ab=await ctx.decodeAudioData(await c.blob.arrayBuffer());
    var d=ab.getChannelData(0);
    if(ab.numberOfChannels>1){var r=ab.getChannelData(1),m=new Float32Array(d.length);for(var k=0;k<d.length;k++)m[k]=(d[k]+r[k])/2;d=m}
    pcm=d;
   }catch(e){pcm=null}
   cache.set(c.blob,pcm);
  }
  if(!pcm)continue;
  var from=Math.floor(c.in*16000),to=Math.floor(c.out*16000),off=Math.floor(c.start*16000);
  for(var j=from;j<to&&j<pcm.length;j++){var o=off+(j-from);if(o>=N)break;out[o]=pcm[j]}
 }
 ctx.close();return out;
}
async function callGroq(key,blob,lang,hin){
 for(var a=0;a<4;a++){
  var fd=new FormData();
  fd.append("file",blob,"audio.wav");
  fd.append("model","whisper-large-v3");
  fd.append("response_format","verbose_json");
  fd.append("timestamp_granularities[]","word");
  fd.append("temperature","0");
  fd.append("language",lang);
  if(hin)fd.append("prompt","Aaj ka din bahut accha hai yaar. Chalo party karte hain, tum kaise ho, main theek hoon.");
  var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:fd});
  if(r.ok)return r.json();
  var t=await r.text();
  if(r.status===429||r.status>=500){await sleep(3000*(a+1));continue}
  throw new Error(r.status+" "+t.slice(0,200));
 }
 throw new Error("Groq abhi busy hai. Thodi der baad dobara try karo.");
}
var busy=false;
q("cb").onclick=async function(){
 var cs=q("cs"),say=function(t){if(cs)cs.textContent=t};
 var clips=FFTL.clips();
 if(!clips.some(function(c){return c.type==="vid"}))return say("Timeline mein koi video nahi hai (image mein awaaz nahi hoti).");
 var key=(q("gk")&&q("gk").value||"").trim();if(!key)return say("Groq API key daalo.");
 try{localStorage.setItem("ff_groq",key)}catch(e){}
 if(busy)return;busy=true;
 try{
  say("Timeline ki awaaz taiyaar ho rahi hai...");
  var total=Math.min(S.dur||1,600);
  var pcm=await mix(total);
  var CH=28,OV=1.5,n=Math.max(1,Math.ceil(total/CH)),words=[],hin=S.lang==="Hinglish",lang=S.lang==="English"?"en":"hi";
  for(var i=0;i<n;i++){
   var s0=i*CH,e0=Math.min(total,s0+CH+OV);
   var seg=pcm.subarray(Math.floor(s0*16000),Math.min(pcm.length,Math.floor(e0*16000)));
   say("Cloud AI captions bana raha hai ("+(i+1)+"/"+n+")...");
   var rms=0,cnt=0;
   for(var z=0;z<seg.length;z+=16){rms+=seg[z]*seg[z];cnt++}
   rms=Math.sqrt(rms/Math.max(1,cnt));
   if(rms<.003||seg.length<16000*.3)continue;
   var j=await callGroq(key,wav(seg),lang,hin);
   var lo=i>0?s0+OV/2:0,hi=i<n-1?s0+CH+OV/2:1e9;
   (j.words||[]).forEach(function(x){
    var st=s0+x.start;
    if(st<lo||st>=hi)return;
    words.push({word:x.word,start:st,end:s0+x.end});
   });
  }
  if(!words.length)throw new Error("Koi shabd nahi mila. Bolne wala video try karo.");
  var L=[],cu=[],prev=null,lastK="",run=0;
  words.forEach(function(x){
   var t2=String(x.word||"").trim();
   if(S.lang==="Hinglish"&&/[ऀ-ॿ]/.test(t2))t2=tr(t2);
   var end=/[.,!?।]$/.test(t2);
   t2=t2.replace(/[.,!?।"]+$/,"").replace(/^["]+/,"");
   if(!t2)return;
   var k=t2.toLowerCase();
   if(k===lastK){run++;if(run>=3)return}else{lastK=k;run=0}
   if(cu.length&&(cu.length>=3||(prev&&x.start-prev.end>0.6)||(prev&&prev.brk))){L.push(cu);cu=[]}
   var w=mk(t2);w.ts=x.start;w.te=x.end;
   cu.push(w);prev={end:x.end,brk:end};
  });
  if(cu.length)L.push(cu);
  if(S.style==="ios")L.forEach(function(ln,i2){ln[ln.length-1].e=EMO[i2%4]});
  S.lines=L;S.picked.clear();render();syncTa();
  q("gt").value=L.map(function(l){return l.map(function(w){return w.t}).join(" ")}).join(" ");
  say("Ho gaya! Captions timeline ke time par chalenge. Galti ho to Edit tab se theek karo.");
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
