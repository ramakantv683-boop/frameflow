(function(){
var q=function(id){return document.getElementById(id)};
if(!window.FFTL||!FFTL.clips||!q("cb")||typeof S==="undefined")return;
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

/* ---------- settings ---------- */
window.FFCAP=window.FFCAP||{};
if(FFCAP.wpl===undefined)FFCAP.wpl=5;
if(!FFCAP.pos)FFCAP.pos="top";
if(FFCAP.emo===undefined)FFCAP.emo=1;
function setPos(p){
 var c=q("caps");if(!c)return;
 FFCAP.pos=p;
 if(p==="top"){c.style.top="7%";c.style.bottom="auto"}
 else if(p==="mid"){c.style.top="42%";c.style.bottom="auto"}
 else{c.style.top="auto";c.style.bottom="16%"}
}
setPos(FFCAP.pos);
var pa=document.querySelector('#txpg .pg[data-p="auto"]');
if(pa&&!q("cp4")){
 pa.insertAdjacentHTML("afterbegin",'<div id="cp4" class="sb" style="padding:0"><div class="lbl">Caption jagah</div><div class="chips" id="cp4a"></div><div class="lbl">Ek line mein shabd</div><div class="chips" id="cp4b"></div><div class="lbl">Emoji</div><div class="chips" id="cp4c"></div></div>');
 chips("cp4a",[{label:"Upar",v:"top"},{label:"Beech",v:"mid"},{label:"Neeche",v:"bottom"}],function(a){return FFCAP.pos===a.v},function(a){setPos(a.v)});
 chips("cp4b",[3,4,5,6].map(function(n){return{label:String(n),v:n}}),function(a){return FFCAP.wpl===a.v},function(a){FFCAP.wpl=a.v});
 chips("cp4c",[{label:"Auto emoji ON",v:1},{label:"OFF",v:0}],function(a){return FFCAP.emo===a.v},function(a){FFCAP.emo=a.v});
}

/* ---------- audio ko shant jagah par katna ---------- */
function energy(p,hop){
 var n=Math.floor(p.length/hop),e=new Float32Array(n);
 for(var i=0;i<n;i++){var s=0,c=0;for(var j=0;j<hop;j+=8){var v=p[i*hop+j];s+=v*v;c++}e[i]=Math.sqrt(s/Math.max(1,c))}
 return e;
}
function cutsAt(e,hs,total){
 var out=[0],t=0;
 while(total-t>24){
  var a=Math.floor((t+12)/hs),b=Math.min(e.length-4,Math.floor((t+22)/hs)),best=a,bv=1e9;
  for(var i=a;i<b;i++){var s=0;for(var k=-3;k<=3;k++)s+=e[Math.max(0,i+k)];if(s<bv){bv=s;best=i}}
  t=best*hs;out.push(t);
 }
 out.push(total);return out;
}
function rmsOf(a){var s=0,c=0;for(var i=0;i<a.length;i+=16){s+=a[i]*a[i];c++}return Math.sqrt(s/Math.max(1,c))}
var dual=true;
async function callGroq(key,blob,lang,prompt){
 for(var a=0;a<5;a++){
  var fd=new FormData();
  fd.append("file",blob,"audio.wav");
  fd.append("model","whisper-large-v3");
  fd.append("response_format","verbose_json");
  fd.append("timestamp_granularities[]","word");
  if(dual)fd.append("timestamp_granularities[]","segment");
  fd.append("temperature","0");
  fd.append("language",lang);
  if(prompt)fd.append("prompt",prompt.slice(-400));
  var r=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:fd});
  if(r.ok)return r.json();
  var t=await r.text();
  if(r.status===400&&dual){dual=false;continue}
  if(r.status===429||r.status>=500){await sleep(3000*(a+1));continue}
  throw new Error(r.status+" "+t.slice(0,200));
 }
 throw new Error("Groq abhi busy hai. Thodi der baad dobara try karo.");
}
function keepSeg(s){return !((s.no_speech_prob>0.7&&s.avg_logprob<-1)||s.compression_ratio>2.6)}
function pick(j,off,lo,hi,out){
 var segs=j.segments||[];
 (j.words||[]).forEach(function(x){
  var ok=true;
  for(var i=0;i<segs.length;i++){if(x.start>=segs[i].start-.05&&x.start<=segs[i].end+.05){ok=keepSeg(segs[i]);break}}
  var st=off+x.start;
  if(!ok||st<lo||st>=hi)return;
  out.push({word:x.word,start:st,end:off+x.end});
 });
}

/* ---------- emoji ---------- */
var KW=[
[/pyaar|pyar|mohabbat|ishq|love|prem|chahat|dil|heart|दिल|प्यार|मोहब्बत|इश्क/,["❤️","💖","😍"]],
[/aankh|ankh|nazar|dekh|eyes|look|आँख|आंख|नज़र|देख/,["👀","😍"]],
[/duniya|zamana|jahan|world|जमाना|दुनिया|जहां/,["🌍","🌎"]],
[/khoobsoorat|sundar|surat|chehra|beautiful|pretty|सूरत|खूबसूरत|चेहरा/,["😍","✨"]],
[/yaad|miss|intezaar|याद|इंतज़ार/,["🥺","💭"]],
[/dost|yaar|friend|दोस्त|यार/,["🤝","🫶"]],
[/khush|hasi|smile|happy|muskan|खुश|हंसी|मुस्कान/,["😊","😄"]],
[/dard|gham|rona|aansu|sad|cry|tears|दर्द|ग़म|आंसू/,["😢","💔"]],
[/raat|chand|night|moon|रात|चांद/,["🌙","✨"]],
[/dhoop|sun|suraj|सूरज|धूप/,["☀️","🌤️"]],
[/aag|fire|garmi|आग/,["🔥","💥"]],
[/party|mast|dance|nach|naach|नाच/,["🎉","💃"]],
[/gaana|song|music|dhun|geet|गीत|संगीत/,["🎶","🎧"]],
[/paisa|money|daulat|पैसा/,["💰","🤑"]],
[/ghar|home|घर/,["🏠","🏡"]],
[/maa|mummy|mother|माँ|मां/,["🤱","💐"]],
[/sapna|sapne|khwab|dream|सपना|ख्वाब/,["💭","😴"]],
[/zindagi|life|jeevan|जिंदगी|ज़िंदगी/,["🌈","🌸"]],
[/saath|sath|together|forever|hamesha|साथ|हमेशा/,["🤗","💞"]],
[/dua|bhagwan|khuda|god|दुआ|भगवान|खुदा/,["🙏","🕊️"]],
[/jaan|jaanu|baby|sweetheart|जान/,["🥰","💘"]],
[/dhadkan|dhadak|धड़कन/,["💓","💗"]],
[/diwana|deewana|mohabbat|दीवाना/,["💖","🤪"]]
];
var POOL=[["🤗","👊"],["👀","🥺"],["✨","😍"],["🔥","💫"],["🥰","🎶"],["😊","🌸"],["💖","🙌"],["😎","👌"],["🫶","🌟"],["❤️","🤔"]];
var EN=(Date.now()%100000)*10;
function makeEmojis(L){
 S.emojis=[];
 if(window.FFEM&&FFEM.clear)FFEM.clear(true);
 if(FFCAP.emo){
  var y=FFCAP.pos==="top"?16:(FFCAP.pos==="mid"?51:90),lastP="",n=0;
  L.forEach(function(ln,i){
   var a=ln[0].ts,b=ln[ln.length-1].te;if(a===undefined)return;
   if(b===undefined)b=a+1.5;
   var txt=ln.map(function(w){return w.t}).join(" ").toLowerCase(),hit=[];
   for(var k=0;k<KW.length&&hit.length<2;k++){if(KW[k][0].test(txt))hit.push(KW[k][1])}
   var pair;
   if(hit.length>=2)pair=[hit[0][0],hit[1][0]];
   else if(hit.length===1)pair=[hit[0][0],hit[0][1]];
   else pair=POOL[(i*2+n)%POOL.length];
   if(pair.join()===lastP)pair=POOL[(i*2+n+3)%POOL.length];
   n++;lastP=pair.join();
   pair.forEach(function(e,j){
    S.emojis.push({id:"E"+(++EN),e:e,ts:a,te:b+.25,x:j?55:45,y:y,szr:.07,rot:0,hid:false});
   });
  });
 }
 if(window.FFEM&&FFEM.rebuild)FFEM.rebuild();
}

/* ---------- main ---------- */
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
  var total=Math.min(S.dur||1,600),pcm=await mix(total);
  var hin=S.lang==="Hinglish",lang=S.lang==="English"?"en":"hi";
  var BASE="Aaj ka din bahut accha hai yaar. Chalo party karte hain, tum kaise ho, main theek hoon.";
  var hop=800,hs=hop/16000,E=energy(pcm,hop),cuts=cutsAt(E,hs,total),words=[];
  function rom(x){var t=String(x.word||"").trim();return(hin&&/[ऀ-ॿ]/.test(t))?tr(t):t}
  function prm(){var t=words.slice(-12).map(rom).join(" ");return hin?(t?BASE+" "+t:BASE):t}
  var nC=cuts.length-1;
  for(var i=0;i<nC;i++){
   var c0=cuts[i],c1=cuts[i+1],a=Math.max(0,c0-.4),b=Math.min(total,c1+.4);
   say("Cloud AI captions bana raha hai ("+(i+1)+"/"+nC+")...");
   var seg=pcm.subarray(Math.floor(a*16000),Math.floor(b*16000));
   if(seg.length<16000*.4||rmsOf(seg)<.002)continue;
   var j=await callGroq(key,wav(seg),lang,prm());
   pick(j,a,c0,i===nC-1?1e9:c1,words);
  }
  words.sort(function(x,y){return x.start-y.start});
  var sorted=Array.prototype.slice.call(E).sort(function(x,y){return x-y});
  var th=sorted[Math.floor(sorted.length*.6)]*.7,gp=[],pe=0;
  words.forEach(function(w){if(w.start-pe>3.5)gp.push([pe,w.start]);pe=Math.max(pe,w.end)});
  if(total-pe>3.5)gp.push([pe,total]);
  gp=gp.filter(function(g){
   var a0=Math.floor(g[0]/hs),b0=Math.min(E.length,Math.floor(g[1]/hs)),s=0,n=0;
   for(var k=a0;k<b0;k++){s+=E[k];n++}
   return n>0&&s/n>th;
  }).sort(function(x,y){return(y[1]-y[0])-(x[1]-x[0])}).slice(0,8);
  for(var gi=0;gi<gp.length;gi++){
   say("Chhute hue hisse bhar raha hai ("+(gi+1)+"/"+gp.length+")...");
   for(var t0=gp[gi][0];t0<gp[gi][1];t0+=22){
    var t1=Math.min(gp[gi][1],t0+22),a2=Math.max(0,t0-.4),b2=Math.min(total,t1+.4);
    var seg2=pcm.subarray(Math.floor(a2*16000),Math.floor(b2*16000));
    if(seg2.length<16000*.4)continue;
    var j2=await callGroq(key,wav(seg2),lang,hin?BASE:"");
    pick(j2,a2,t0,t1,words);
   }
  }
  words.sort(function(x,y){return x.start-y.start});
  var dd=[];
  words.forEach(function(w){var l=dd[dd.length-1];if(l&&Math.abs(l.start-w.start)<.08&&String(l.word).trim()===String(w.word).trim())return;dd.push(w)});
  words=dd;
  if(!words.length)throw new Error("Koi shabd nahi mila. Bolne wala video try karo.");
  var L=[],cu=[],prev=null,lastK="",run=0,WP=FFCAP.wpl||5;
  words.forEach(function(x){
   var t2=rom(x),end=/[.,!?।]$/.test(t2);
   t2=t2.replace(/[.,!?।"]+$/,"").replace(/^["]+/,"");
   if(!t2)return;
   var k=t2.toLowerCase();
   if(k===lastK){run++;if(run>=3)return}else{lastK=k;run=0}
   if(cu.length&&(cu.length>=WP||(prev&&x.start-prev.end>0.6)||(prev&&prev.brk))){L.push(cu);cu=[]}
   var w=mk(t2);w.ts=x.start;w.te=x.end;
   cu.push(w);prev={end:x.end,brk:end};
  });
  if(cu.length)L.push(cu);
  S.lines=L;S.picked.clear();
  setPos(FFCAP.pos);
  render();syncTa();
  q("gt").value=L.map(function(l){return l.map(function(w){return w.t}).join(" ")}).join(" ");
  makeEmojis(L);
  say("Ho gaya! "+L.length+" caption lines bani. Galti ho to Edit tab se theek karo.");
  toast("Auto captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
};
})();
