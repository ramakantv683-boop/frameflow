(function(){
var q=function(id){return document.getElementById(id)};
if(typeof S==="undefined"||!window.FFCAP||!q("caps")||!q("stage"))return;
FFCAP.wpl=6;
if(FFCAP.one===undefined)FFCAP.one=1;
if(!FFCAP.maxc)FFCAP.maxc=22;
var TC=[12,48,80],K=1,vis=-1,placed="",pkey="",done=null,EC=0;
var EP=[["🤗","👊"],["👀","🥺"],["✨","😍"],["🔥","💫"],["🥰","🎶"],["😊","🌸"],["💖","🙌"],["😎","👌"],["🫶","🌟"],["❤️","🤔"]];
var PC=[{label:"Upar",v:0},{label:"Beech",v:1},{label:"Niche",v:2}];
var st=document.createElement("style");
st.textContent="#caps .line{flex-wrap:nowrap!important}#caps .w,#caps .w .in{white-space:nowrap}#caps .line.ffh{display:none!important}";
document.head.appendChild(st);

function posOf(li){var ln=S.lines[li],lp=ln&&ln[0]?ln[0].lp:undefined;if(lp!==undefined)return lp;return FFCAP.pos==="mid"?1:(FFCAP.pos==="bottom"?2:0)}
function span(i){
 var ln=S.lines[i];if(!ln||!ln.length)return null;
 var a=ln[0].ts,b=ln[ln.length-1].te;if(a===undefined)return null;if(b===undefined)b=a+1.5;
 var nx=null;
 for(var j=i+1;j<S.lines.length;j++){var l2=S.lines[j];if(l2&&l2.length&&l2[0].ts!==undefined){nx=l2[0].ts;break}}
 var e=b+.3;
 if(nx!==null)e=(nx-b<=.6)?nx:Math.min(e,nx);
 return[a-.03,e];
}
function chars(a){var c=a.length-1;a.forEach(function(w){c+=String(w.t).length});return c}
function split(a){
 if(a.length<2||(a.length<=6&&chars(a)<=FFCAP.maxc))return[a];
 var lo=Math.max(1,Math.floor(a.length/3)),hi=Math.max(lo,Math.ceil(a.length*2/3)),best=Math.round(a.length/2),bg=-1;
 for(var i=lo;i<=hi&&i<a.length;i++){
  var g=(a[i].ts!==undefined&&a[i-1].te!==undefined)?a[i].ts-a[i-1].te:0;
  if(g>bg){bg=g;best=i}
 }
 return split(a.slice(0,best)).concat(split(a.slice(best)));
}
function calcK(){
 var els=q("caps").querySelectorAll(".line"),W=q("stage").clientWidth,m=0;
 if(!W)return;
 els.forEach(function(el){
  var h=el.classList.contains("ffh");
  el.style.transform="none";
  if(h)el.classList.remove("ffh");
  var w=el.offsetWidth;
  if(h)el.classList.add("ffh");
  if(w>m)m=w;
 });
 K=m>0?Math.min(1,W*.9/m):1;
}
function place(el,li){
 var s=q("stage"),H=s.clientHeight;if(!H)return;
 el.style.transformOrigin="50% 50%";
 el.style.transform="scale("+K+")";
 var sr=s.getBoundingClientRect(),r=el.getBoundingClientRect(),f=sr.height/H||1;
 var cy=((r.top+r.bottom)/2-sr.top)/f;
 el.style.transform="translateY("+(TC[posOf(li)]/100*H-cy)+"px) scale("+K+")";
}
function syncEmo(){
 if(!S.emojis||!S.emojis.length)return;
 var ch=false;
 S.lines.forEach(function(ln,li){
  var a=ln[0]&&ln[0].ts;if(a===undefined)return;
  var y=TC[posOf(li)]+6.5;
  S.emojis.forEach(function(e){if(Math.abs(e.ts-a)<.02&&Math.abs(e.y-y)>.1){e.y=y;ch=true}});
 });
 if(ch&&window.FFEM&&FFEM.rebuild)FFEM.rebuild();
}
function curLine(){
 if(S.picked&&S.picked.size){var id=S.picked.values().next().value;return +String(id).split("-")[0]}
 return vis>=0?vis:0;
}
function setLP(list,v){
 list.forEach(function(li){var ln=S.lines[li];if(ln&&ln[0])ln[0].lp=v});
 syncEmo();placed="";tick();panel();toast("Jagah badal gayi");
}
function panel(){
 var l=q("cp5l");if(!l)return;
 var li=curLine(),ln=S.lines[li];
 l.textContent=ln?("Line: "+ln.map(function(w){return w.t}).join(" ")):"Pehle captions banao";
 chips("cp5a",PC,function(a){return posOf(li)===a.v},function(a){setLP([li],a.v)});
 chips("cp5b",PC,function(){return false},function(a){setLP(S.lines.map(function(_,i){return i}),a.v)});
 chips("cp5c",[{label:"Ek samay mein ek line",v:1},{label:"Sab lines",v:0}],function(a){return FFCAP.one===a.v},function(a){FFCAP.one=a.v;relayout()});
}
function tick(){
 try{
  var els=q("caps").querySelectorAll(".line"),n=S.lines.length;
  if(!n||els.length!==n)return;
  var t=curT(),v=-1,i,sp;
  for(i=0;i<n;i++){sp=span(i);if(sp&&t>=sp[0]&&t<sp[1]){v=i;break}}
  for(i=0;i<n;i++){
   var hide=!!(FFCAP.one&&span(i)!==null&&i!==v);
   if(els[i].classList.contains("ffh")!==hide)els[i].classList.toggle("ffh",hide);
  }
  vis=v;
  if(FFCAP.one&&v>=0){
   var key=v+"|"+FFCAP.pos+"|"+posOf(v)+"|"+K+"|"+q("stage").clientHeight;
   if(key!==placed){placed=key;place(els[v],v)}
  }
  var pk=curLine()+"|"+n;
  if(pk!==pkey){pkey=pk;panel()}
 }catch(e){}
}
function relayout(){try{calcK()}catch(e){}placed="";tick()}
function after(){
 if(done===S.lines)return;
 var old=S.lines,out=[],add=[],em=S.emojis||[];
 old.forEach(function(ln,oi){
  var parts=split(ln);
  parts.forEach(function(p){out.push(p)});
  if(parts.length>1&&FFCAP.emo&&S.emojis){
   var a0=ln[0].ts;
   if(a0!==undefined){
    em.forEach(function(e){
     if(Math.abs(e.ts-a0)<.02){var lt=parts[0][parts[0].length-1].te;if(lt!==undefined)e.te=lt+.25}
    });
   }
   for(var pi=1;pi<parts.length;pi++){
    var p=parts[pi],pa=p[0].ts,pb=p[p.length-1].te;
    if(pa===undefined)continue;
    if(pb===undefined)pb=pa+1.5;
    var pr=EP[(oi+pi*3+EC++)%EP.length];
    pr.forEach(function(ch,j){
     add.push({id:"EX"+Date.now()+"_"+(EC++),e:ch,ts:pa,te:pb+.25,x:j?55:45,y:50,szr:.07,rot:0,hid:false});
    });
   }
  }
 });
 if(S.emojis)Array.prototype.push.apply(S.emojis,add);
 S.lines=out;done=out;
 if(S.picked)S.picked.clear();
 render();syncTa();
 if(window.FFEM&&FFEM.rebuild)FFEM.rebuild();
 syncEmo();
}

/* render ke baad dobara set karna */
var R0=window.render;
if(typeof R0==="function"){
 window.render=function(){var r=R0.apply(this,arguments);try{relayout()}catch(e){}return r};
}
/* caption bante hi line todna */
var cs=q("cs");
if(cs){
 new MutationObserver(function(){
  if(/^Ho gaya/.test(cs.textContent||"")){try{after()}catch(e){}}
 }).observe(cs,{childList:true,characterData:true,subtree:true});
}
/* panel */
var cp=q("cp4");
if(cp&&!q("cp5")){
 cp.insertAdjacentHTML("beforeend",'<div id="cp5"><div class="lbl" id="cp5l"></div><div class="lbl">Is line ki jagah</div><div class="chips" id="cp5a"></div><div class="lbl">Sabhi lines ki jagah</div><div class="chips" id="cp5b"></div><div class="lbl">Dikhana</div><div class="chips" id="cp5c"></div></div>');
 if(q("cp4b"))chips("cp4b",[3,4,5,6].map(function(n){return{label:String(n),v:n}}),function(a){return FFCAP.wpl===a.v},function(a){FFCAP.wpl=a.v});
 var pa=q("cp4a");
 if(pa)pa.addEventListener("click",function(){setTimeout(function(){syncEmo();relayout()},0)});
 panel();
}
if(window.ResizeObserver)new ResizeObserver(function(){relayout()}).observe(q("stage"));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
setInterval(tick,60);
relayout();
})();
