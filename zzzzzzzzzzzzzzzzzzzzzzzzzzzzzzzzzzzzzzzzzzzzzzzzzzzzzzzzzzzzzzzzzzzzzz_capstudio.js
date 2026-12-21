(function(){
var $=function(i){return document.getElementById(i)};
var stg=$("stage"),ed=$("ed");
if(!stg||!ed)return;
var FFC=window.FFC={L:[],sel:0,all:false,emo:1,lang:"Hinglish"};
try{if(typeof S!=="undefined"&&S.lang)FFC.lang=S.lang}catch(e){}
var POS=[14,50,80],PN=["Upar","Beech","Niche"];
var COLS=["#ffffff","#ffd60a","#ff4d6d","#4cc9f0","#7cff6b","#c77dff"];
var FONTS=[["Poppins","'Poppins',system-ui,sans-serif"],["Impact","'Anton',Impact,sans-serif"],["Baloo","'Baloo 2','Poppins',sans-serif"],["Script","'Pacifico',cursive"],["Serif","Georgia,serif"]];
var ANS=[["Koi nahi","none"],["Pop","pop"],["Slide","slide"],["Bounce","bounce"],["Fade","fade"],["Zoom","zoom"]];
var MAXC=24,WP=6,shown=-2,wcur=-1,dirty=true,busy=false;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function say(t){var e=$("ffs");if(e)e.textContent=t}
function tst(t){try{if(typeof toast==="function")toast(t)}catch(e){}}
function T(){try{return typeof curT==="function"?curT():0}catch(e){return 0}}

/* ---------- style ---------- */
var u="var(--u,3px)";
var st=document.createElement("style");
st.textContent="#caps{display:none!important}"+
"#ffc{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}"+
"#ffcb{position:absolute;left:5%;right:5%;transform:translateY(-50%);text-align:center;pointer-events:auto}"+
".ffg{display:inline-block;max-width:100%}"+
".fft{white-space:nowrap;line-height:1.25;font-size:calc("+u+"*5);text-shadow:calc("+u+"*-.35) calc("+u+"*-.35) 0 #000,calc("+u+"*.35) calc("+u+"*-.35) 0 #000,calc("+u+"*-.35) calc("+u+"*.35) 0 #000,calc("+u+"*.35) calc("+u+"*.35) 0 #000,0 calc("+u+"*-.45) 0 #000,0 calc("+u+"*.45) 0 #000,calc("+u+"*-.45) 0 0 #000,calc("+u+"*.45) 0 0 #000,0 calc("+u+"*.5) calc("+u+"*.8) rgba(0,0,0,.6)}"+
".fft span{display:inline-block;margin:0 calc("+u+"*.6)}"+
".ffe{white-space:nowrap;font-size:calc("+u+"*6.4);line-height:1.3}"+
"@keyframes ffc-pop{0%{transform:scale(.5);opacity:0}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}"+
"@keyframes ffc-slide{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:1}}"+
"@keyframes ffc-bounce{0%{transform:translateY(-70%);opacity:0}55%{transform:translateY(12%);opacity:1}75%{transform:translateY(-6%)}100%{transform:none}}"+
"@keyframes ffc-fade{from{opacity:0}to{opacity:1}}"+
"@keyframes ffc-zoom{from{transform:scale(1.7);opacity:0}to{transform:none;opacity:1}}"+
"#ffab{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 190px);width:46px;height:46px;border-radius:50%;background:#ff4f81;color:#fff;font-weight:800;font-size:16px;z-index:8;display:none;align-items:center;justify-content:center;box-shadow:0 2px 10px #0008}"+
"#sh-ffc{z-index:30}";
document.head.appendChild(st);
setTimeout(function(){var l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Anton&family=Baloo+2:wght@800&family=Pacifico&family=Poppins:wght@500;900&display=swap";document.head.appendChild(l)},4000);

/* ---------- preview overlay ---------- */
var ov=document.createElement("div");ov.id="ffc";
var bx=document.createElement("div");bx.id="ffcb";bx.style.display="none";
ov.appendChild(bx);stg.appendChild(ov);
function unit(){ov.style.setProperty("--u",(stg.clientWidth/100)+"px")}
unit();if(window.ResizeObserver)new ResizeObserver(unit).observe(stg);
function show(i){
 bx.innerHTML="";wcur=-1;
 if(i<0){bx.style.display="none";return}
 var l=FFC.L[i];if(!l)return;
 bx.style.display="";bx.style.top=POS[l.pos]+"%";
 var g=document.createElement("div");g.className="ffg";
 var t=document.createElement("div");t.className="fft";
 t.style.color=l.col;t.style.fontFamily=FONTS[l.font][1];t.style.fontWeight=l.bold?900:500;
 l.ws.forEach(function(w){var s=document.createElement("span");s.textContent=w.w;t.appendChild(s)});
 g.appendChild(t);
 if(FFC.emo&&l.emo){var e=document.createElement("div");e.className="ffe";e.textContent=l.emo;g.appendChild(e)}
 if(l.an!=="none")g.style.animation="ffc-"+l.an+" .4s ease-out both";
 bx.appendChild(g);
}
function find(t){for(var i=0;i<FFC.L.length;i++){var l=FFC.L[i];if(t>=l.s&&t<l.e)return i}return -1}
var fab=document.createElement("button");fab.id="ffab";fab.textContent="Aa";document.body.appendChild(fab);
setInterval(function(){
 var vis=ed.classList.contains("on");
 fab.style.display=vis?"flex":"none";
 if(!vis)return;
 var t=T(),i=find(t);
 if(i!==shown||dirty){shown=i;dirty=false;show(i)}
 if(i>=0){
  var l=FFC.L[i],a=0,k;
  for(k=0;k<l.ws.length;k++)if(t>=l.ws[k].s)a=k;
  if(a!==wcur){
   wcur=a;
   var sp=bx.querySelectorAll(".fft span");
   for(k=0;k<sp.length;k++)sp[k].style.color=(l.hl&&k===a)?l.hl:"";
  }
 }
},50);

/* ---------- panel ---------- */
var sh=document.createElement("div");sh.className="sheet";sh.id="sh-ffc";
sh.innerHTML='<div class="sh">Captions<button id="ffx">✕</button></div><div class="sb">'+
'<div class="lbl">Language</div><div class="chips" id="ffl"></div>'+
'<div class="lbl">Groq key</div><input type="text" id="ffk" placeholder="gsk_...">'+
'<button class="exp" id="ffg" style="width:100%;margin:8px 0">Captions banao</button>'+
'<div class="lbl" id="ffs"></div>'+
'<div class="lbl">Lines (tap karke chuno)</div><div id="ffli"></div>'+
'<div id="ffed" style="display:none">'+
'<div class="lbl">Is line ka text</div><textarea id="ffte" rows="2"></textarea>'+
'<div class="lbl">Emoji (text ke neeche)</div><input type="text" id="ffem">'+
'<div class="lbl">Jagah</div><div class="chips" id="ffp"></div>'+
'<div class="lbl">Text colour</div><div class="chips" id="ffc1"></div>'+
'<div class="lbl">Font</div><div class="chips" id="fff"></div>'+
'<div class="lbl">Bold</div><div class="chips" id="ffb"></div>'+
'<div class="lbl">Highlight (jo shabd bol raha hai)</div><div class="chips" id="ffh"></div>'+
'<div class="lbl">Animation</div><div class="chips" id="ffa"></div>'+
'<label style="display:flex;gap:8px;align-items:center;font-size:12px;margin:10px 0"><input type="checkbox" id="ffall"> Sabhi lines par lagao</label>'+
'<div class="chips"><button class="chip" id="ffemo"></button><button class="chip" id="ffclr">Sab captions hatao</button></div>'+
'</div></div>';
ed.appendChild(sh);
function openP(){try{if(typeof sheet==="function")sheet("ffc")}catch(e){}sh.classList.add("on");refresh()}
$("ffx").onclick=function(){sh.classList.remove("on")};
fab.onclick=function(){sh.classList.contains("on")?sh.classList.remove("on"):openP()};
bx.onclick=function(){if(shown>=0){FFC.sel=shown;openP()}};
try{$("ffk").value=localStorage.getItem("ff_groq")||""}catch(e){}

function ch(el,items,on,set){
 el.innerHTML="";
 items.forEach(function(it,k){
  var b=document.createElement("button"),sw=it.charAt(0)==="#";
  b.className=sw?"sw":"chip";
  if(sw){b.style.background=it;if(on(k))b.style.borderColor="#fff"}
  else{b.textContent=it;if(on(k))b.classList.add("on")}
  b.onclick=function(){set(k)};
  el.appendChild(b);
 });
}
function ap(f){
 var L=FFC.all?FFC.L:[FFC.L[FFC.sel]];
 L.forEach(function(l){if(l)f(l)});
 dirty=true;refresh();
}
function retext(l,v){
 var ws=v.trim().split(/\s+/).filter(Boolean);if(!ws.length)return;
 if(ws.length===l.ws.length){ws.forEach(function(w,k){l.ws[k].w=w});return}
 var a=l.ws[0].s,b=l.ws[l.ws.length-1].e,d=(b-a)/ws.length;
 l.ws=ws.map(function(w,k){return{w:w,s:a+d*k,e:a+d*(k+1)}});
}
function refresh(){
 ch($("ffl"),["Hindi","English","Hinglish"],function(k){return FFC.lang===["Hindi","English","Hinglish"][k]},function(k){FFC.lang=["Hindi","English","Hinglish"][k];refresh()});
 var e=$("ffli");e.innerHTML="";
 FFC.L.forEach(function(l,i){
  var b=document.createElement("button");
  b.className="chip"+(i===FFC.sel?" on":"");
  b.style.cssText="display:block;width:100%;text-align:left;margin-bottom:5px";
  b.textContent=(i+1)+". "+l.ws.map(function(w){return w.w}).join(" ")+" "+(l.emo||"");
  b.onclick=function(){
   FFC.sel=i;
   try{if(typeof seekTo==="function"&&typeof S!=="undefined"&&S.dur)seekTo((l.s+.05)/S.dur*1000)}catch(x){}
   try{if(window.FFTL&&FFTL.setT)FFTL.setT(l.s+.05)}catch(x){}
   dirty=true;refresh();
  };
  e.appendChild(b);
 });
 var l=FFC.L[FFC.sel],ep=$("ffed");
 if(!l){ep.style.display="none";return}
 ep.style.display="";
 if(document.activeElement!==$("ffte"))$("ffte").value=l.ws.map(function(w){return w.w}).join(" ");
 if(document.activeElement!==$("ffem"))$("ffem").value=l.emo||"";
 ch($("ffp"),PN,function(k){return l.pos===k},function(k){ap(function(x){x.pos=k})});
 ch($("ffc1"),COLS,function(k){return l.col===COLS[k]},function(k){ap(function(x){x.col=COLS[k]})});
 ch($("fff"),FONTS.map(function(f){return f[0]}),function(k){return l.font===k},function(k){ap(function(x){x.font=k})});
 ch($("ffb"),["Bold","Patla"],function(k){return l.bold===(k===0?1:0)},function(k){ap(function(x){x.bold=k===0?1:0})});
 ch($("ffh"),["Off"].concat(COLS.slice(1)),function(k){return k===0?!l.hl:l.hl===COLS[k]},function(k){ap(function(x){x.hl=k===0?null:COLS[k]})});
 ch($("ffa"),ANS.map(function(a){return a[0]}),function(k){return l.an===ANS[k][1]},function(k){ap(function(x){x.an=ANS[k][1]})});
 $("ffall").checked=FFC.all;
 $("ffemo").textContent=FFC.emo?"Emoji ON":"Emoji OFF";
}
$("ffte").oninput=function(){var l=FFC.L[FFC.sel];if(l){retext(l,this.value);dirty=true}};
$("ffem").oninput=function(){var l=FFC.L[FFC.sel];if(l){l.emo=this.value;dirty=true}};
$("ffall").onchange=function(){FFC.all=this.checked};
$("ffemo").onclick=function(){FFC.emo=FFC.emo?0:1;dirty=true;refresh()};
$("ffclr").onclick=function(){FFC.L=[];FFC.sel=0;dirty=true;refresh();say("Captions hata diye.")};

/* ---------- Hindi to Roman ---------- */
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

/* ---------- audio ---------- */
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
  var s=off+x.start;
  if(!ok||s<lo||s>=hi)return;
  out.push({word:x.word,start:s,end:off+x.end});
 });
}

/* ---------- emoji ---------- */
var KW=[
[/pyaar|pyar|mohabbat|ishq|love|prem|chahat|dil|heart|दिल|प्यार|इश्क/,["❤️","💖","😍"]],
[/aankh|ankh|nazar|dekh|eyes|look|आँख|नज़र|देख/,["👀","😍"]],
[/duniya|zamana|jahan|world|दुनिया|जमाना/,["🌍","🌎"]],
[/khoobsoorat|sundar|surat|chehra|beautiful|pretty|सूरत|खूबसूरत/,["😍","✨"]],
[/yaad|miss|intezaar|याद|इंतज़ार/,["🥺","💭"]],
[/dost|yaar|friend|दोस्त|यार/,["🤝","🫶"]],
[/khush|hasi|smile|happy|muskan|खुश|हंसी/,["😊","😄"]],
[/dard|gham|rona|aansu|sad|cry|tears|दर्द|ग़म|आंसू/,["😢","💔"]],
[/raat|chand|night|moon|रात|चांद/,["🌙","✨"]],
[/dhoop|sun|suraj|सूरज|धूप/,["☀️","🌤️"]],
[/aag|fire|garmi|आग/,["🔥","💥"]],
[/party|mast|dance|nach|naach|नाच/,["🎉","💃"]],
[/gaana|song|music|dhun|geet|गीत/,["🎶","🎧"]],
[/paisa|money|daulat|पैसा/,["💰","🤑"]],
[/ghar|home|घर/,["🏠","🏡"]],
[/maa|mummy|mother|माँ|मां/,["🤱","💐"]],
[/sapna|sapne|khwab|dream|सपना/,["💭","😴"]],
[/zindagi|life|jeevan|जिंदगी|ज़िंदगी/,["🌈","🌸"]],
[/saath|sath|together|forever|hamesha|साथ|हमेशा/,["🤗","💞"]],
[/dua|bhagwan|khuda|god|दुआ|भगवान/,["🙏","🕊️"]],
[/jaan|jaanu|baby|sweetheart|जान/,["🥰","💘"]],
[/dhadkan|dhadak|धड़कन/,["💓","💗"]]
];
var POOL=["🤗👊","👀🥺","✨😍","🔥💫","🥰🎶","😊🌸","💖🙌","😎👌","🫶🌟","❤️🤔"];
function emoFor(text,i,prev){
 var t=text.toLowerCase(),hit=[];
 for(var k=0;k<KW.length&&hit.length<2;k++){if(KW[k][0].test(t))hit.push(KW[k][1])}
 var e;
 if(hit.length>=2)e=hit[0][0]+hit[1][0];
 else if(hit.length===1)e=hit[0][0]+hit[0][1];
 else e=POOL[i%POOL.length];
 if(e===prev)e=POOL[(i+3)%POOL.length];
 return e;
}

/* ---------- generate ---------- */
async function generate(){
 if(busy)return;
 var cl=(window.FFTL&&FFTL.clips)?FFTL.clips():[];
 if(!cl.some(function(c){return c.type==="vid"}))return say("Timeline mein video nahi hai (image mein awaaz nahi hoti).");
 var key=$("ffk").value.trim();if(!key)return say("Groq API key daalo.");
 try{localStorage.setItem("ff_groq",key)}catch(e){}
 busy=true;
 try{
  say("Awaaz taiyaar ho rahi hai...");
  var total=Math.min((typeof S!=="undefined"&&S.dur)||1,600),pcm=await mix(total);
  var hin=FFC.lang==="Hinglish",lang=FFC.lang==="English"?"en":"hi";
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
  /* lines: max 6 shabd, max 24 akshar, bolne ke gap par */
  var G=[],cu=[],prev=null,lastK="",run=0;
  words.forEach(function(x){
   var t2=rom(x),end=/[.,!?।]$/.test(t2);
   t2=t2.replace(/[.,!?।"]+$/,"").replace(/^["]+/,"");
   if(!t2)return;
   var k=t2.toLowerCase();
   if(k===lastK){run++;if(run>=3)return}else{lastK=k;run=0}
   var chn=0;cu.forEach(function(w){chn+=w.w.length+1});
   if(cu.length&&(cu.length>=WP||chn+t2.length>MAXC||(prev&&x.start-prev.end>.6)||(prev&&prev.brk))){G.push(cu);cu=[]}
   cu.push({w:t2,s:x.start,e:Math.max(x.end,x.start+.05)});prev={end:x.end,brk:end};
  });
  if(cu.length)G.push(cu);
  var L=[],pe2="";
  G.forEach(function(ws,i){
   var e=emoFor(ws.map(function(w){return w.w}).join(" "),i,pe2);pe2=e;
   L.push({ws:ws,s:ws[0].s-.03,e:0,emo:e,pos:1,col:"#ffffff",font:0,bold:1,hl:"#ffd60a",an:"pop"});
  });
  L.forEach(function(l,i){
   var last=l.ws[l.ws.length-1].e,nx=L[i+1];
   l.e=nx?((nx.s-last<=.6)?nx.s:Math.min(last+.3,nx.s)):last+.3;
  });
  FFC.L=L;FFC.sel=0;shown=-2;dirty=true;refresh();
  say("Ho gaya! "+L.length+" caption lines bani. Line chun kar badlo.");
  tst("Captions taiyaar");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
}
$("ffg").onclick=generate;
refresh();
})();
