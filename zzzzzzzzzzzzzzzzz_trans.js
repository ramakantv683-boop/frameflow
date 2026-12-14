(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
function cl(x){return Math.max(0,Math.min(1,x))}
function T(x,y){return"translate("+x+"%,"+y+"%)"}
function sc(s){return"scale("+s+")"}
function rt(d){return"rotate("+d+"deg)"}
function bl(x){return"blur("+x+"px)"}
function br(x){return"brightness("+Math.max(0,x)+")"}
var B=[];
function add(g,n,a,b){B.push({g:g,n:n,a:a,b:b})}
var D4=[["Left",-1,0],["Right",1,0],["Up",0,-1],["Down",0,1]];

add("Fade","Crossfade",p=>({o:1}),p=>({o:cl(p)}));
add("Fade","Dip Black",p=>({o:p<.5?1:0,f:br(1-2*p)}),p=>({o:p>=.5?1:0,f:br(2*p-1)}));
add("Fade","Dip White",p=>({o:p<.5?1:0,f:br(1+10*cl(2*p))}),p=>({o:p>=.5?1:0,f:br(1+10*cl(2-2*p))}));
add("Fade","Blur Dissolve",p=>({o:cl(1-p),f:bl(cl(p)*18)}),p=>({o:cl(p),f:bl(cl(1-p)*18)}));
add("Fade","Zoom Fade",p=>({o:cl(1-p),t:sc(1+.3*p)}),p=>({o:cl(p),t:sc(.8+.2*p)}));
add("Fade","Soft Rise",p=>({o:cl(1-p)}),p=>({o:cl(p),t:T(0,8*(1-p))}));

D4.forEach(([n,x,y])=>{
 const m=k=>T(x*k,y*k),w=k=>T(-x*k,-y*k);
 add("Slide","Push "+n,p=>({t:m(100*p)}),p=>({t:w(100*(1-p))}));
 add("Slide","Push Fade "+n,p=>({t:m(100*p),o:cl(1-p)}),p=>({t:w(100*(1-p)),o:cl(p)}));
 add("Slide","Cover "+n,p=>({f:br(1-.5*cl(p)),t:sc(1-.05*cl(p))}),p=>({t:w(100*(1-p))}));
 add("Slide","Reveal "+n,p=>({t:m(100*p),z:3}),p=>({t:sc(.92+.08*cl(p))}));
 add("Slide","Parallax "+n,p=>({t:m(35*p),f:br(1-.5*cl(p))}),p=>({t:w(100*(1-p))}));
});

[["Left",90],["Right",270],["Top",180],["Bottom",0],["TL",135],["TR",225],["BL",45],["BR",315]].forEach(([n,a])=>{
 add("Wipe","Wipe "+n,p=>({}),p=>{const x=cl(p)*100;return{m:`linear-gradient(${a}deg,#000 ${x}%,transparent ${x}%)`}});
 add("Wipe","Soft Wipe "+n,p=>({}),p=>{const x=cl(p)*125;return{m:`linear-gradient(${a}deg,#000 ${x-25}%,transparent ${x}%)`}});
});
add("Wipe","Circle Open",p=>({}),p=>{const r=cl(p)*100;return{m:`radial-gradient(circle at 50% 50%,#000 ${r}%,transparent ${r}%)`}});
add("Wipe","Circle Close",p=>{const r=cl(1-p)*100;return{z:3,m:`radial-gradient(circle at 50% 50%,#000 ${r}%,transparent ${r}%)`}},p=>({}));
[["TL","0% 0%"],["TR","100% 0%"],["BL","0% 100%"],["BR","100% 100%"]].forEach(([n,c])=>add("Wipe","Corner Circle "+n,p=>({}),p=>{const r=cl(p)*100;return{m:`radial-gradient(circle at ${c},#000 ${r}%,transparent ${r}%)`}}));
[["H",90],["V",180]].forEach(([n,a])=>{
 add("Wipe","Split Open "+n,p=>({}),p=>{const s=cl(p)*50;return{m:`linear-gradient(${a}deg,transparent ${50-s}%,#000 ${50-s}%,#000 ${50+s}%,transparent ${50+s}%)`}});
 add("Wipe","Barn Open "+n,p=>{const s=cl(p)*50;return{z:3,m:`linear-gradient(${a}deg,#000 ${50-s}%,transparent ${50-s}%,transparent ${50+s}%,#000 ${50+s}%)`}},p=>({}));
});
[4,8,16].forEach(n=>{
 add("Wipe","Blinds V "+n,p=>({}),p=>{const x=cl(p)*100;return{m:`linear-gradient(90deg,#000 ${x}%,transparent ${x}%)`,ms:(100/n)+"% 100%"}});
 add("Wipe","Blinds H "+n,p=>({}),p=>{const x=cl(p)*100;return{m:`linear-gradient(180deg,#000 ${x}%,transparent ${x}%)`,ms:"100% "+(100/n)+"%"}});
});
add("Wipe","Clock",p=>({}),p=>({m:`conic-gradient(#000 ${cl(p)*360}deg,transparent 0)`}));
add("Wipe","Fan",p=>({}),p=>{const h=cl(p)*180;return{m:`conic-gradient(#000 ${h}deg,transparent 0,transparent ${360-h}deg,#000 0)`}});

add("Zoom","Zoom In",p=>({t:sc(1+1.5*p),o:cl(1-p)}),p=>({t:sc(.5+.5*p),o:cl(p)}));
add("Zoom","Zoom Out",p=>({t:sc(1-.6*p),o:cl(1-p)}),p=>({t:sc(1.8-.8*p),o:cl(p)}));
add("Zoom","Zoom Through",p=>({t:sc(1+4*p),o:cl(1-1.5*p)}),p=>({t:sc(.3+.7*p),o:cl(1.5*p-.25)}));
add("Zoom","Blur Zoom In",p=>({t:sc(1+p),f:bl(cl(p)*14),o:cl(1-p)}),p=>({t:sc(.7+.3*p),f:bl(cl(1-p)*14),o:cl(p)}));
add("Zoom","Blur Zoom Out",p=>({t:sc(1-.4*p),f:bl(cl(p)*14),o:cl(1-p)}),p=>({t:sc(1.5-.5*p),f:bl(cl(1-p)*14),o:cl(p)}));
add("Zoom","Pop Over",p=>({}),p=>({t:sc(cl(p))}));
add("Zoom","Shrink Away",p=>({z:3,t:sc(cl(1-p))}),p=>({}));
add("Zoom","Zoom Rotate",p=>({t:sc(1+p)+" "+rt(30*p),o:cl(1-p)}),p=>({t:sc(.6+.4*p)+" "+rt(-30*(1-p)),o:cl(p)}));
add("Zoom","Punch In",p=>({}),p=>({t:sc(1.6-.6*p),o:cl(3*p)}));
add("Zoom","Pull Back",p=>({t:sc(1-.3*p),o:cl(1-2*p)}),p=>({t:sc(1.3-.3*p),o:cl(2*p-1)}));

[1,-1].forEach(s=>{const n=s>0?"CW":"CCW";
 add("Spin","Spin "+n,p=>({t:rt(180*s*p)+" "+sc(1-.5*p),o:cl(1-p)}),p=>({t:rt(-180*s*(1-p))+" "+sc(.5+.5*p),o:cl(p)}));
 add("Spin","Twirl "+n,p=>({z:3,t:rt(720*s*p)+" "+sc(cl(1-p)),o:cl(1-p)}),p=>({}));
 add("Spin","Roll "+n,p=>({t:T(-s*100*p,0)+" "+rt(-s*360*p)}),p=>({t:T(s*100*(1-p),0)+" "+rt(s*360*(1-p))}));
 add("Spin","Swirl "+n,p=>({t:rt(90*s*p)+" "+sc(1+.5*p),f:bl(cl(p)*8),o:cl(1-p)}),p=>({t:rt(-90*s*(1-p))+" "+sc(1.5-.5*p),f:bl(cl(1-p)*8),o:cl(p)}));
});

[["Y",1],["Y",-1],["X",1],["X",-1]].forEach(([x,s])=>add("3D","Flip "+x+(s>0?"+":"-"),p=>({t:`perspective(900px) rotate${x}(${-180*s*p}deg)`,o:p<.5?1:0}),p=>({t:`perspective(900px) rotate${x}(${180*s*(1-p)}deg)`,o:p>=.5?1:0})));
D4.forEach(([n,x,y])=>{const r=x?"Y":"X",k=x||y;
 add("3D","Cube "+n,p=>({t:T(x*100*p,y*100*p)+` perspective(900px) rotate${r}(${-90*k*p}deg)`}),p=>({t:T(-x*100*(1-p),-y*100*(1-p))+` perspective(900px) rotate${r}(${90*k*(1-p)}deg)`}));
});
add("3D","Door Left",p=>({z:3,to:"0% 50%",t:`perspective(900px) rotateY(${-90*p}deg)`}),p=>({}));
add("3D","Door Right",p=>({z:3,to:"100% 50%",t:`perspective(900px) rotateY(${90*p}deg)`}),p=>({}));
add("3D","Fold Up",p=>({z:3,to:"50% 0%",t:`perspective(900px) rotateX(${90*p}deg)`}),p=>({}));
add("3D","Fold Down",p=>({z:3,to:"50% 100%",t:`perspective(900px) rotateX(${-90*p}deg)`}),p=>({}));

[1,2,3].forEach(k=>{
 add("Glitch","Glitch "+k,p=>({o:p<.5?1:0,t:T(Math.sin(p*40*k)*6,Math.cos(p*31*k)*3),f:`hue-rotate(${p*180*k}deg) saturate(2)`}),p=>({o:p>=.5?1:0,t:T(Math.sin(p*40*k)*6*(1-p),Math.cos(p*31*k)*3*(1-p)),f:`hue-rotate(${(1-p)*180*k}deg)`}));
 add("Glitch","Strobe "+k,p=>({o:p<.9&&Math.floor(p*(6+4*k))%2===0?1:0}),p=>({o:p>=.9||Math.floor(p*(6+4*k))%2===1?1:0}));
 add("Glitch","Shake Cut "+k,p=>({o:p<.5?1:0,t:T(Math.sin(p*60)*(4+2*k),0)}),p=>({o:p>=.5?1:0,t:T(Math.sin(p*60)*(4+2*k)*(1-p),0)}));
});
add("Glitch","Invert Flash",p=>({o:p<.5?1:0,f:`invert(${cl(2*p)})`}),p=>({o:p>=.5?1:0,f:`invert(${cl(2-2*p)})`}));
add("Glitch","Burn Out",p=>({o:p<.5?1:0,f:`contrast(${1+3*p}) brightness(${1+4*p})`}),p=>({o:p>=.5?1:0,f:`contrast(${1+3*(1-p)}) brightness(${1+4*(1-p)})`}));
add("Glitch","RGB Roll",p=>({o:cl(1-p),f:`hue-rotate(${p*360}deg) saturate(3)`}),p=>({o:cl(p),f:`hue-rotate(${-(1-p)*360}deg) saturate(3)`}));

D4.forEach(([n,x,y])=>add("Blur","Whip "+n,p=>({t:T(x*60*p,y*60*p),f:bl(cl(p)*20),o:cl(1-1.2*p)}),p=>({t:T(-x*60*(1-p),-y*60*(1-p)),f:bl(cl(1-p)*20),o:cl(1.2*p-.2)})));
add("Blur","Heartbeat",p=>({t:sc(1+.12*Math.sin(p*Math.PI*4)),o:cl(1-p)}),p=>({t:sc(1+.12*Math.sin(p*Math.PI*4)),o:cl(p)}));
add("Blur","Bokeh",p=>({o:cl(1-p),f:bl(cl(p)*12)+" "+br(1+p)}),p=>({o:cl(p),f:bl(cl(1-p)*12)+" "+br(2-p)}));
add("Blur","Drop In",p=>({}),p=>({t:T(0,-100*(1-p))}));
add("Blur","Rise Up",p=>({}),p=>({t:T(0,100*(1-p))}));
add("Blur","Fall Away",p=>({z:3,t:T(0,100*p)+" "+rt(10*p)}),p=>({}));
add("Blur","Throw Away",p=>({z:3,t:T(120*p,-40*p)+" "+rt(40*p),o:cl(1-p)}),p=>({}));
add("Blur","Defocus Pop",p=>({o:cl(1-p),f:bl(cl(p)*30)}),p=>({t:sc(.8+.2*p),o:cl(p)}));

add("Squeeze","Squeeze Left",p=>({z:3,to:"0% 50%",t:`scaleX(${cl(1-p)})`}),p=>({}));
add("Squeeze","Squeeze Right",p=>({z:3,to:"100% 50%",t:`scaleX(${cl(1-p)})`}),p=>({}));
add("Squeeze","Squash Up",p=>({z:3,to:"50% 0%",t:`scaleY(${cl(1-p)})`}),p=>({}));
add("Squeeze","Squash Down",p=>({z:3,to:"50% 100%",t:`scaleY(${cl(1-p)})`}),p=>({}));
add("Squeeze","Stretch H",p=>({t:`scaleX(${1+3*p})`,o:cl(1-1.3*p)}),p=>({t:`scaleX(${1+3*(1-p)})`,o:cl(1.3*p-.3)}));
add("Squeeze","Stretch V",p=>({t:`scaleY(${1+3*p})`,o:cl(1-1.3*p)}),p=>({t:`scaleY(${1+3*(1-p)})`,o:cl(1.3*p-.3)}));

var EZ=[["Smooth",p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2],["Snap",p=>1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2)],["Bounce",p=>{var n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984375}]];
var TR=[];
B.forEach(t=>EZ.forEach(e=>TR.push({g:t.g,n:t.n+" · "+e[0],a:p=>t.a(e[1](cl(p))),b:p=>t.b(e[1](cl(p)))})));
var GR=[];TR.forEach(t=>{if(GR.indexOf(t.g)<0)GR.push(t.g)});

function ap(el,s,zd){
 s=s||{};
 el.style.opacity=s.o===undefined?"":s.o;
 el.style.transform=s.t||"";
 el.style.transformOrigin=s.to||"";
 el.style.filter=s.f||"";
 el.style.webkitMaskImage=s.m||"";
 el.style.webkitMaskSize=s.ms||"";
 el.style.webkitMaskRepeat=s.ms?"repeat":"";
 if(zd!==undefined)el.style.zIndex=s.z||zd;
}
window.FFTR={TR:TR,ap:ap};

/* ---------- helpers ---------- */
function len(c){return c.type==="vid"?c.out-c.in:c.len}
function dashedLayer(){return [].filter.call(document.querySelectorAll("#lay .ly"),function(e){return e.style.outline.indexOf("dashed")>-1})[0]}
function clipIdx(){
 var cs=FFTL.clips(),s=FFTL.sel();
 if(s&&FFTL.mode()==="clip"){var i=cs.indexOf(s);if(i>=0)return i}
 var t=curT();
 for(var j=0;j<cs.length;j++)if(t<cs[j].start+len(cs[j])-1e-6)return j;
 return cs.length-1;
}
function sync(c,t){
 if(c.type!=="vid")return;
 var want=Math.max(c.in,Math.min(c.src_d-.05,c.in+(t-c.start)));
 if(Math.abs(c.el.currentTime-want)>(S.play?.4:.04)){try{c.el.currentTime=want}catch(e){}}
 if(S.play&&c.el.paused){var p=c.el.play();if(p&&p.catch)p.catch(function(){})}
 if(!S.play&&!c.el.paused)c.el.pause();
}

/* ---------- playback: clip transitions + layer animations ---------- */
var LA=window.FFLA={},trOn=null,PV=[],LV=[],lanTab="in";
function layerAnims(){
 var LT=FFTL.LT?FFTL.LT():{},t=curT(),els=document.querySelectorAll("#lay .ly");
 for(var i=0;i<els.length;i++){
  var e=els[i],id=e.dataset.id,la=LA[id],c=e.firstChild;
  if(!la&&!e._an)continue;
  var lt=LT[id]||{s:0,e:null},en=(lt.e===null||lt.e===undefined)?S.dur:lt.e,s=null;
  if(la){
   if(la.in&&TR[la.in.k]&&t>=lt.s&&t<lt.s+la.in.d)s=TR[la.in.k].b((t-lt.s)/la.in.d);
   else if(la.out&&TR[la.out.k]&&t>en-la.out.d&&t<=en)s=TR[la.out.k].a((t-(en-la.out.d))/la.out.d);
  }
  if(s){ap(c,s);e._an=1}else if(e._an){ap(c,null);e._an=0}
 }
}
function loop(now){
 try{
  if(q("ed").classList.contains("on")&&FFTL.clips){
   var cs=FFTL.clips(),t=curT(),act=null;
   for(var i=0;i<cs.length-1;i++){
    var c=cs[i];if(!c.tr||!TR[c.tr.k])continue;
    var b=cs[i+1].start,d=c.tr.d;
    if(t>=b-d/2&&t<=b+d/2){act={a:c,b:cs[i+1],p:(t-(b-d/2))/d,k:c.tr.k};break}
   }
   if(act){
    act.a.el.style.display="block";act.b.el.style.display="block";
    sync(act.a,t);sync(act.b,t);
    ap(act.a.el,TR[act.k].a(act.p),1);ap(act.b.el,TR[act.k].b(act.p),2);
    trOn=[act.a,act.b];
   }else if(trOn){
    var cur=null;
    for(var j=0;j<cs.length;j++)if(t<cs[j].start+len(cs[j])-1e-6){cur=cs[j];break}
    trOn.forEach(function(c2){ap(c2.el,null,"");if(c2!==cur)c2.el.style.display="none"});
    trOn=null;
   }
   layerAnims();
  }
  var p=Math.min(1,(now%2600)/1500);
  if(PV.length&&q("sh-trn").classList.contains("on"))PV.forEach(function(o){var t2=TR[o.k];ap(o.a,t2.a(p),1);ap(o.b,t2.b(p),2)});
  if(LV.length&&q("sh-lan").classList.contains("on"))LV.forEach(function(o){var t3=TR[o.k];ap(o.b,lanTab==="in"?t3.b(p):t3.a(p))});
 }catch(e){}
 requestAnimationFrame(loop);
}

/* ---------- UI ---------- */
var st=document.createElement("style");
st.textContent=".tpc{position:relative;aspect-ratio:1;overflow:hidden;border-radius:10px;border:2px solid transparent;background:#000;padding:0}.tpc.on{border-color:#ff4f81}.pa,.pb{position:absolute;inset:0}.pa{background:var(--a);background-size:cover;background-position:center}.pb{background:var(--b);background-size:cover;background-position:center}.tpc span{position:absolute;bottom:0;left:0;right:0;font-size:8px;color:#fff;background:rgba(0,0,0,.6);padding:1px 2px;z-index:9;text-align:center}.tgrid4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}";
document.head.appendChild(st);
ed.insertAdjacentHTML("beforeend",
'<div class="sheet" id="sh-trn" style="height:66%"><div class="sh"><span>Transition <small>('+TR.length+')</small></span><button onclick="sheet()">✕</button></div><div class="sb" id="trb"></div></div>'+
'<div class="sheet" id="sh-lan" style="height:66%"><div class="sh"><span>PiP / Layer Animation</span><button onclick="sheet()">✕</button></div><div class="sb" id="lnb"></div></div>'+
'<div class="sheet" id="sh-crp" style="height:54%"><div class="sh"><span>Crop</span><button onclick="sheet()">✕</button></div><div class="sb" id="crb"></div></div>');

var grp=0,pg=1,lastK=-1,TD=.6,lg=0,lpg=1,LD=.6;
function gl(i){return["linear-gradient(135deg,#ff9a9e,#fad0c4)","linear-gradient(135deg,#4facfe,#00f2fe)"][i]}
function idxOf(g){var a=[];TR.forEach(function(t,k){if(t.g===GR[g])a.push(k)});return a}

function bTrn(){
 var box=q("trb");
 if(!FFTL.clips){box.innerHTML='<div class="lbl">build.yml dobara badlo (Step 24A), phir naya APK banao.</div>';PV=[];return}
 var cs=FFTL.clips(),i=clipIdx(),c=cs[i],n=cs[i+1],sc0=box.scrollTop;
 var info=!cs.length?"Pehle timeline mein 2 clips jodo":(!n?"Ye aakhri clip hai. Transition clip aur uski agli clip ke beech lagta hai. Pichli clip chuno.":"Clip "+(i+1)+" aur clip "+(i+2)+" ke beech");
 var A=c&&c.thumb?"url("+c.thumb+")":gl(0),Bk=n&&n.thumb?"url("+n.thumb+")":gl(1);
 var h='<div class="lbl" style="color:#ffd24a">'+info+'</div><div class="chips">'+GR.map(function(g,k){return '<button class="chip'+(k===grp?" on":"")+'" data-g="'+k+'">'+g+'</button>'}).join("")+'</div>';
 h+='<div class="lbl" style="display:flex;justify-content:space-between"><span>Time</span><span id="tdn">'+TD.toFixed(1)+'s</span></div><input type="range" id="tdr" min="2" max="20" value="'+Math.round(TD*10)+'" style="width:100%;accent-color:#ff4f81">';
 h+='<div class="chips" style="margin-top:8px"><button class="chip" data-x="none">⌀ None</button><button class="chip" data-x="all">Sab clips ke beech lagao</button></div><div class="tgrid4" style="--a:'+A+';--b:'+Bk+'">';
 var idx=idxOf(grp);
 idx.slice(0,pg*24).forEach(function(k){h+='<button class="tpc'+(c&&c.tr&&c.tr.k===k?" on":"")+'" data-k="'+k+'"><div class="pa"></div><div class="pb"></div><span>'+TR[k].n+'</span></button>'});
 h+="</div>";
 if(idx.length>pg*24)h+='<button class="chip" data-more="1" style="margin-top:8px;width:100%">Aur dikhao ('+(idx.length-pg*24)+' baaki)</button>';
 box.innerHTML=h;box.scrollTop=sc0;
 PV=[].map.call(box.querySelectorAll(".tpc"),function(e){return{a:e.firstChild,b:e.children[1],k:+e.dataset.k}});
}
q("trb").addEventListener("click",function(e){
 var t=e.target.closest("button");if(!t)return;
 var d=t.dataset,cs=FFTL.clips(),i=clipIdx(),c=cs[i];
 if(d.g!==undefined){grp=+d.g;pg=1;bTrn();return}
 if(d.more){pg++;bTrn();return}
 if(d.x==="none"){if(c){c.tr=null}bTrn();toast("Transition hata diya");return}
 if(d.x==="all"){if(lastK<0)return toast("Pehle ek card dabao");cs.forEach(function(x,j){if(j<cs.length-1)x.tr={k:lastK,d:TD}});bTrn();toast("Sab clips ke beech laga diya");return}
 if(d.k!==undefined){
  if(!cs[i+1])return toast("Is clip ke baad koi clip nahi hai");
  lastK=+d.k;c.tr={k:lastK,d:TD};bTrn();toast("Laga: "+TR[lastK].n);
 }
});
q("trb").addEventListener("input",function(e){
 if(e.target.id!=="tdr")return;
 TD=e.target.value/10;q("tdn").textContent=TD.toFixed(1)+"s";
 var c=FFTL.clips()[clipIdx()];if(c&&c.tr)c.tr.d=TD;
});

function bLan(){
 var box=q("lnb"),l=dashedLayer(),sc0=box.scrollTop;
 if(!l){box.innerHTML='<div class="lbl" style="color:#ffd24a">Pehle Layers/PiP se ya video par ek layer (PiP, image, text ya emoji) select karo.</div>';LV=[];return}
 var id=l.dataset.id,cur=LA[id]&&LA[id][lanTab];
 var h='<div class="chips"><button class="chip'+(lanTab==="in"?" on":"")+'" data-t="in">In (aana)</button><button class="chip'+(lanTab==="out"?" on":"")+'" data-t="out">Out (jana)</button></div><div class="chips">'+GR.map(function(g,k){return '<button class="chip'+(k===lg?" on":"")+'" data-g="'+k+'">'+g+'</button>'}).join("")+'</div>';
 h+='<div class="lbl" style="display:flex;justify-content:space-between"><span>Time</span><span id="ldn">'+LD.toFixed(1)+'s</span></div><input type="range" id="ldr" min="2" max="30" value="'+Math.round(LD*10)+'" style="width:100%;accent-color:#ff4f81"><div class="chips" style="margin-top:8px"><button class="chip" data-x="none">⌀ None</button></div><div class="tgrid4">';
 var idx=idxOf(lg);
 idx.slice(0,lpg*24).forEach(function(k){h+='<button class="tpc'+(cur&&cur.k===k?" on":"")+'" data-k="'+k+'"><div class="pb" style="background:linear-gradient(135deg,#ff4f81,#c471ed);display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;font-weight:800">★</div><span>'+TR[k].n+'</span></button>'});
 h+="</div>";
 if(idx.length>lpg*24)h+='<button class="chip" data-more="1" style="margin-top:8px;width:100%">Aur dikhao ('+(idx.length-lpg*24)+' baaki)</button>';
 box.innerHTML=h;box.scrollTop=sc0;
 LV=[].map.call(box.querySelectorAll(".tpc"),function(e){return{b:e.firstChild,k:+e.dataset.k}});
}
q("lnb").addEventListener("click",function(e){
 var t=e.target.closest("button");if(!t)return;
 var d=t.dataset,l=dashedLayer();
 if(d.t){lanTab=d.t;bLan();return}
 if(d.g!==undefined){lg=+d.g;lpg=1;bLan();return}
 if(d.more){lpg++;bLan();return}
 if(!l)return;
 var id=l.dataset.id;LA[id]=LA[id]||{};
 if(d.x==="none"){delete LA[id][lanTab];bLan();toast("Animation hata diya");return}
 if(d.k!==undefined){LA[id][lanTab]={k:+d.k,d:LD};bLan();toast(lanTab==="in"?"In: ":"Out: ")}
});
q("lnb").addEventListener("input",function(e){
 if(e.target.id!=="ldr")return;
 LD=e.target.value/10;q("ldn").textContent=LD.toFixed(1)+"s";
 var l=dashedLayer();if(!l)return;var a=LA[l.dataset.id];
 if(a){["in","out"].forEach(function(k){if(a[k])a[k].d=LD})}
});

/* ---------- crop ---------- */
var OVB=!!(window.CSS&&CSS.supports&&CSS.supports("object-view-box","inset(0px)"));
function setCrop(c,cr){
 c.crop=cr;
 var z=!(cr.l||cr.t||cr.r||cr.b),s=z?"":"inset("+cr.t+"% "+cr.r+"% "+cr.b+"% "+cr.l+"%)";
 if(OVB)c.el.style.objectViewBox=s;else c.el.style.clipPath=s;
}
window.FFCROP=setCrop;
var KM=[["l","cl"],["t","ct"],["r","cr"],["b","cb"]];
function rd(){var o={};KM.forEach(function(a){var i=document.querySelector('#lb input[data-k="'+a[1]+'"]');o[a[0]]=i?+i.value:0});return o}
function wr(cr){KM.forEach(function(a){var i=document.querySelector('#lb input[data-k="'+a[1]+'"]');if(i){i.value=cr[a[0]];i.dispatchEvent(new Event("input",{bubbles:true}))}})}
var PS=[["Free",0],["1:1",1],["9:16",9/16],["16:9",16/9],["4:5",.8],["3:4",.75]];
function tgt(){
 var c=FFTL.sel(),lay=dashedLayer();
 if(lay&&(FFTL.mode()==="layer"||!c))return{u:1,l:lay};
 if(c)return{u:0,c:c};
 return null;
}
function bCrp(){
 var box=q("crb"),t=tgt();
 if(!t){box.innerHTML='<div class="lbl" style="color:#ffd24a">Pehle timeline mein clip ya video par layer select karo.</div>';return}
 var cr=t.u?rd():(t.c.crop||{l:0,t:0,r:0,b:0});
 var h='<div class="lbl" style="color:#ffd24a">'+(t.u?"Select ki hui layer":"Select ki hui timeline clip")+' ko kaato'+((!t.u&&!OVB)?" (purane phone par crop thoda alag dikh sakta hai)":"")+'</div><div class="chips">'+PS.map(function(p,i){return '<button class="chip" data-p="'+i+'">'+p[0]+'</button>'}).join("")+'<button class="chip" data-r="1">Reset</button></div>';
 KM.forEach(function(a){h+='<div class="lbl" style="display:flex;justify-content:space-between"><span>'+{l:"Left",t:"Top",r:"Right",b:"Bottom"}[a[0]]+'</span><span id="cv_'+a[0]+'">'+Math.round(cr[a[0]])+'%</span></div><input type="range" min="0" max="45" value="'+cr[a[0]]+'" data-c="'+a[0]+'" style="width:100%;accent-color:#ff4f81">'});
 box.innerHTML=h;
}
function putCrop(cr){
 var t=tgt();if(!t)return;
 if(t.u)wr(cr);else setCrop(t.c,cr);
}
q("crb").addEventListener("input",function(e){
 var k=e.target.dataset.c;if(!k)return;
 var cr={};["l","t","r","b"].forEach(function(x){cr[x]=+q("crb").querySelector('[data-c="'+x+'"]').value});
 q("cv_"+k).textContent=Math.round(cr[k])+"%";putCrop(cr);
});
q("crb").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var t=tgt();if(!t)return;
 if(b.dataset.r){putCrop({l:0,t:0,r:0,b:0});bCrp();return}
 if(b.dataset.p===undefined)return;
 var ta=PS[+b.dataset.p][1];
 if(!ta){putCrop({l:0,t:0,r:0,b:0});bCrp();return}
 var el=t.u?t.l.querySelector("img,video"):t.c.el,w=el&&(el.naturalWidth||el.videoWidth),h=el&&(el.naturalHeight||el.videoHeight),na=w&&h?w/h:1,cr;
 if(na>ta){var x=Math.min(45,(1-ta/na)/2*100);cr={l:x,r:x,t:0,b:0}}else{var y=Math.min(45,(1-na/ta)/2*100);cr={t:y,b:y,l:0,r:0}}
 putCrop(cr);bCrp();
});

/* ---------- buttons + sheets ---------- */
var tb=q("tlbar");
if(tb)tb.insertAdjacentHTML("beforeend",'<button data-z="crp"><b>✂️</b>Crop</button><button data-z="trn"><b>🔀</b>Trans</button><button data-z="lan"><b>🎬</b>Anim</button>');
if(tb)tb.addEventListener("click",function(e){var b=e.target.closest("[data-z]");if(b)window.sheet(b.dataset.z)});
var bar=document.querySelector(".bar");
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>🔀</i>Transition";nb.onclick=function(){window.sheet("trn")};
bar.insertBefore(nb,bar.children[2]||null);
var sh0=window.sheet;
window.sheet=function(n){
 sh0(n);
 if(n==="trn")bTrn();
 if(n==="lan")bLan();
 if(n==="crp")bCrp();
};
requestAnimationFrame(loop);
})();
