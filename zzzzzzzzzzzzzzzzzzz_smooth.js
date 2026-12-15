(function(){
var q=function(id){return document.getElementById(id)};
var rafO=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=function(cb){
 var s=Function.prototype.toString.call(cb);
 if(s.indexOf("t.r-s.left")>-1)return setTimeout(function(){cb(performance.now())},80);
 return rafO(cb);
};
function len(c){return c.type==="vid"?c.out-c.in:c.len}
var good=0;
(function loop(){
 try{
  if(S.play&&window.FFTL&&FFTL.clips&&FFTL.setT&&q("ed").classList.contains("on")){
   var cs=FFTL.clips(),t=curT(),c=null;
   for(var i=0;i<cs.length;i++){if(t<cs[i].start+len(cs[i])-1e-6){c=cs[i];break}}
   if(c&&c.type==="vid"){
    var v=c.el;
    if(!v.paused&&!v.seeking&&v.readyState>=3){
     var tv=c.start+(v.currentTime-c.in);
     if(isFinite(tv)){good=tv;if(Math.abs(tv-t)>.012)FFTL.setT(tv)}
    }else if(!v.ended&&(v.seeking||v.readyState<3)){
     if(good&&Math.abs(good-t)>.012&&good>=c.start-.5&&good<=c.start+len(c))FFTL.setT(good);
    }
   }else good=t;
  }
 }catch(e){}
 rafO(loop);
})();
setInterval(function(){
 try{
  if(!window.FFTL||!FFTL.clips)return;
  var cs=FFTL.clips(),t=curT(),ci=0;
  for(var i=0;i<cs.length;i++){ci=i;if(t<cs[i].start+len(cs[i])-1e-6)break}
  cs.forEach(function(c,i){
   if(c.type!=="vid")return;
   var pr=Math.abs(i-ci)<=1?"auto":"metadata";
   if(c.el.preload!==pr)c.el.preload=pr;
  });
  var n=cs[ci+1];
  if(n&&n.type==="vid"&&S.play&&n.start-t<1.5&&n.el.paused&&!n.el.seeking&&Math.abs(n.el.currentTime-n.in)>.15){try{n.el.currentTime=n.in}catch(e){}}
 }catch(e){}
},300);
})();
