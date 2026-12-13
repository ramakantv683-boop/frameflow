(function(){
Object.keys(TXT).forEach(function(k){TXT[k]=""});
var g0=window.gen;
window.gen=function(q){
 if(!$("gt").value.trim()){
  S.lines=[];S.picked.clear();render();syncTa();
  if(!q)toast("Pehle caption text likho, ya mic wale button se auto captions banao");
  return;
 }
 g0(q);
};
$("gt").value="";S.lines=[];render();syncTa();

var vid=document.getElementById("vid");
vid.setAttribute("playsinline","");
vid.onplay=function(){S.play=true;$("play").textContent="⏸"};
vid.onpause=function(){S.play=false;$("play").textContent="▶"};
var sv=window.setVid;
window.setVid=function(i){
 sv(i);
 S.play=false;$("play").textContent="▶";
 toast("Video chun liya. Ab ▶ dabao");
};
window.togglePlay=function(){
 if(S.hasVid){
  if(vid.paused){
   var p=vid.play();
   if(p&&p.catch)p.catch(function(e){toast("Video play nahi hua: "+(e.message||e))});
  }else{vid.pause()}
  return;
 }
 S.play=!S.play;
 $("play").textContent=S.play?"⏸":"▶";
 if(S.aud){if(S.play){S.aud.play().catch(function(){})}else{S.aud.pause()}}
};
})();
