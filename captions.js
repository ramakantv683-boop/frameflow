(function(){
const q=id=>document.getElementById(id);
let F=null,P=null,busy=false;
const _v=window.setVid,_a=window.setAud;
window.setVid=function(i){if(i.files[0])F=i.files[0];_v(i)};
window.setAud=function(i){if(i.files[0])F=i.files[0];_a(i)};
const say=t=>{q("ais").textContent=t};

window.mark=function(){
 if(!S.tot)return;
 const t=curT();
 const ws=[].concat(...S.lines);
 let a;
 if(ws.length&&ws[0].ts!==undefined){
  a=-1;ws.forEach((w,i)=>{if(w.ts!==undefined&&t>=w.ts)a=i});
  if(a===ws.length-1&&ws[a].te!==undefined&&t>ws[a].te+.8)a=-1;
 }else{a=Math.min(S.tot-1,Math.floor(t/S.dur*S.tot))}
 if(a===S.act)return;S.act=a;
 document.querySelectorAll(".w").forEach(o=>{const n=+o.dataset.n;o.classList.toggle("on",n===a);o.classList.toggle("past",n<a);const i=o.firstChild;i.style.animation="none";if(n===a&&S.tpl){void i.offsetWidth;i.style.animation="a"+S.tpl.a+" .6s both"}});
};

const IV={"अ":"a","आ":"aa","इ":"i","ई":"ee","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri"};
const MA={"ा":"aa","ि":"i","ी":"ee","ु":"u","ू":"oo","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri"};
const CO={"क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h"};
function tr(s){
 s=s.normalize("NFD").replace(/़/g,"").replace(/।/g,"").replace(/ज्ञ/g,"ग्य");
 const c=[...s];let o="";
 for(let i=0;i<c.length;i++){const ch=c[i],n=c[i+1];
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
 const buf=await file.arrayBuffer();
 const ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000});
 const ab=await ctx.decodeAudioData(buf);
 let d=ab.getChannelData(0);
 if(ab.numberOfChannels>1){const r=ab.getChannelData(1);const m=new Float32Array(d.length);for(let i=0;i<d.length;i++)m[i]=(d[i]+r[i])/2;d=m}
 ctx.close();return d;
}
async function load(){
 if(P)return P;
 say("Model download ho raha hai. Pehli baar 1 se 3 minute lagte hain...");
 const T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
 P=await T.pipeline("automatic-speech-recognition","onnx-community/whisper-base_timestamped",{progress_callback:p=>{if(p.status==="progress")say("Model download: "+Math.round(p.progress)+"%")}});
 return P;
}
async function run(){
 if(!F)return say("Pehle Media mein video ya audio chuno.");
 if(busy)return;busy=true;
 try{
  say("Audio padh rahe hain...");
  const a=await decode(F);
  const p=await load();
  say("Captions ban rahe hain. Screen band mat karna...");
  const o=await p(a,{language:S.lang==="English"?"english":"hindi",task:"transcribe",return_timestamps:"word",chunk_length_s:30,stride_length_s:5});
  const ch=(o.chunks||[]).filter(c=>c.text&&c.text.trim());
  if(!ch.length){say("Koi awaaz nahi mili.");busy=false;return}
  const L=[];let cur=[];
  ch.forEach(c=>{let t=c.text.trim();
   if(S.lang==="Hinglish"&&/[ऀ-ॿ]/.test(t))t=tr(t);
   if(!t)return;
   const w=mk(t);w.ts=c.timestamp[0];w.te=c.timestamp[1]!=null?c.timestamp[1]:w.ts+.5;
   cur.push(w);if(cur.length===3){L.push(cur);cur=[]}});
  if(cur.length)L.push(cur);
  if(S.style==="ios")L.forEach((ln,i)=>{ln[ln.length-1].e=EMO[i%4]});
  S.lines=L;S.picked.clear();render();syncTa();
  q("gt").value=L.map(l=>l.map(w=>w.t).join(" ")).join(" ");
  say("Ho gaya! Captions video par aa gaye. Galti ho to Edit text se theek karo.");
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
}
q("sh-cap").querySelector(".sb").insertAdjacentHTML("afterbegin",'<button class="exp" id="aib" style="width:100%;margin:4px 0">🎤 Audio / video se auto captions</button><div class="lbl" id="ais" style="color:#ffd24a">Pehle Media mein video ya audio chuno, phir ye button dabao.</div>');
q("aib").onclick=run;
})();
