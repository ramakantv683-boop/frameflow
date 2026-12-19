(function(){
var q=function(id){return document.getElementById(id)};
var o=q("fxo"),fm=q("fxm"),fd=q("fxd");
if(!o||!fm||!fd)return;
var st=document.createElement("style");
st.textContent="#fxo #fxm,#fxo #fxd,#fxo small,#fxo .pb{display:none!important}#fxn{font-size:72px;font-weight:800;letter-spacing:-2px;color:#fff;font-variant-numeric:tabular-nums}";
document.head.appendChild(st);
o.insertAdjacentHTML("afterbegin",'<div id="fxn">0%</div>');
var best=0,shown=false;
function setP(p){
 if(p>best)best=p;
 q("fxn").textContent=Math.round(Math.min(100,best))+"%";
}
function calc(){
 var m=fm.textContent||"",d=fd.textContent||"",p=null,x;
 if((x=/Export ho raha hai (\d+)%/.exec(m)))p=45+.55*(+x[1]);
 else if(/Gallery mein save/.test(m))p=99;
 else if(/Captions aur layers/.test(m)){x=/^(\d+) \/ (\d+)/.exec(d);if(x)p=20+25*(+x[1]/+x[2])}
 else if(/Clip taiyaar/.test(m)){
  x=/Clip (\d+) \/ (\d+) · (\d+)%/.exec(d);
  p=x?(((+x[1]-1)+(+x[3])/100)/(+x[2]))*20:20;
 }
 if(p!==null)setP(p);
}
var cfg={childList:true,characterData:true,subtree:true};
new MutationObserver(calc).observe(fm,cfg);
new MutationObserver(calc).observe(fd,cfg);
new MutationObserver(function(){
 var on=o.style.display==="flex";
 if(on&&!shown){shown=true;best=0;q("fxn").textContent="0%"}
 if(!on)shown=false;
}).observe(o,{attributes:true,attributeFilter:["style"]});
setInterval(function(){
 if(o.style.display!=="flex")return;
 var P=window.Capacitor&&window.Capacitor.Plugins,f=P&&P.FastExport;
 if(!f||!f.status)return;
 f.status().then(function(s){
  if(s.state==="running")setP(45+.55*(s.p||0));
  else if(s.state==="saving")setP(99);
 }).catch(function(){});
},300);
})();
