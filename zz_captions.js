(function(){
var q=function(id){return document.getElementById(id)};
var F=null,P=null,busy=false;
var sv=window.setVid,sa=window.setAud;
window.setVid=function(i){if(i.files&&i.files[0])F=i.files[0];return sv(i)};
window.setAud=function(i){if(i.files&&i.files[0])F=i.files[0];return sa(i)};
function say(t){q("ais").textContent=t}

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

async function decode(file){
 var buf=await file.arrayBuffer();
 var ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000});
 var ab=await ctx.decodeAudioData(buf);
 var d=ab.getChannelData(0);
 if(ab.numberOfChannels>1){var r=ab.getChannelData(1);var m=new Float32Array(d.length);for(var i=0;i<d.length;i++)m[i]=(d[i]+r[i])/2;d=m}
 ctx.close();
 return d.length>16000*180?d.subarray(0,16000*180):d;
}

async function load(){
 if(P)return P;
 var T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
 var names=["onnx-community/whisper-small_timestamped","onnx-community/whisper-base_timestamped"];
 for(var n=0;n<names.length;n++){
  try{
   say("Model download ho raha hai ("+names[n].split("/")[1]+"). Pehli baar kuch minute lagte hain...");
   P=await T.pipeline("automatic-speech-recognition",names[n],{progress_callback:function(p){if(p.status==="progress")say("Model download: "+Math.round(p.progress)+"%")}});
   return P;
  }catch(e){P=null;if(n===names.length-1)throw e}
 }
}

function key(t){return t.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g,"")}

async function run(){
 if(!F)return say("Pehle Media mein video ya audio chuno.");
 if(busy)return;busy=true;
 try{
  say("Audio padh rahe hain...");
  var a=await decode(F);
  var p=await load();
  say("Captions ban rahe hain. Screen band mat karna, app thodi der atkega...");
  var opt={language:S.lang==="English"?"english":"hindi",task:"transcribe",return_timestamps:"word",chunk_length_s:30,stride_length_s:5};
  var o;
  try{o=await p(a,Object.assign({no_repeat_ngram_size:3,repetition_penalty:1.3},opt))}
  catch(e){o=await p(a,opt)}
  var ch=(o.chunks||[]).filter(function(c){return c.text&&key(c.text)});
  var out=[],last="",run2=0;
  ch.forEach(function(c){
   var k=key(c.text);
   if(k===last){run2++}else{run2=0;last=k}
   if(run2<2)out.push(c);
  });
  if(!out.length){say("Koi saaf awaaz nahi mili. Bolne wala video try karo.");busy=false;return}
  var uniq={};out.forEach(function(c){uniq[key(c.text)]=1});
  var L=[],cur=[];
  out.forEach(function(c){
   var t=c.text.trim();
   if(S.lang==="Hinglish"&&/[ऀ-ॿ]/.test(t))t=tr(t);
   if(!t)return;
   var w=mk(t);w.ts=c.timestamp[0];w.te=c.timestamp[1]!=null?c.timestamp[1]:w.ts+.5;
   cur.push(w);if(cur.length===3){L.push(cur);cur=[]}
  });
  if(cur.length)L.push(cur);
  if(S.style==="ios")L.forEach(function(ln,i){ln[ln.length-1].e=EMO[i%4]});
  S.lines=L;S.picked.clear();render();syncTa();
  q("gt").value=L.map(function(l){return l.map(function(w){return w.t}).join(" ")}).join(" ");
  var warn=Object.keys(uniq).length<out.length*0.3?" Gaane ya shor ki wajah se kuch shabd galat ho sakte hain, Edit text se theek karo.":" Galti ho to Edit text se theek karo.";
  say("Ho gaya! Captions video par aa gaye."+warn);
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
}
var b=q("aib");if(b)b.onclick=run;
})();
