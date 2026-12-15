(function(){
var q=function(id){return document.getElementById(id)};
var box=q("exb");if(!box)return;
function say(t){var e=q("exs");if(e)e.textContent=t}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
async function save(target){
 try{
  var v=box.querySelector("video");
  if(!v||!v.src)return say("Pehle export karo.");
  var blob=await (await fetch(v.src)).blob();
  var P=window.Capacitor&&Capacitor.Plugins,FS=P&&P.Filesystem,MS=P&&P.MediaSaver;
  var ext=/mp4/.test(blob.type)?"mp4":"webm",name="FRAMEFLOW_"+Date.now()+"."+ext;
  if(!FS||!MS){
   var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
   return say("Gallery plugin nahi mila. Step 26A, 26B aur 26C check karo.");
  }
  say("Save ho raha hai...");
  var o=0,first=true,CH=3*1024*1024;
  while(o<blob.size){
   var d64=(await rd(blob.slice(o,o+CH))).split(",")[1];
   if(first){await FS.writeFile({path:name,directory:"CACHE",data:d64,recursive:true});first=false}
   else await FS.appendFile({path:name,directory:"CACHE",data:d64});
   o+=CH;
  }
  var u=await FS.getUri({path:name,directory:"CACHE"});
  await MS.save({path:u.uri,name:name,mime:blob.type||"video/mp4",target:target});
  say(target==="downloads"?"Ho gaya! Files app mein Download/FRAMEFLOW folder dekho.":"Ho gaya! Gallery mein Movies/FRAMEFLOW album dekho.");
  try{await FS.deleteFile({path:name,directory:"CACHE"})}catch(e){}
 }catch(e){say("Save nahi hua: "+(e&&e.message?e.message:e))}
}
function inject(){
 if(!box.querySelector("video")||box.querySelector("#svb"))return;
 box.insertAdjacentHTML("beforeend",'<div class="chips" id="svb" style="margin-top:8px"><button class="chip on" data-sv="gallery">💾 Gallery mein save</button><button class="chip on" data-sv="downloads">⬇️ Downloads mein save</button></div>');
}
new MutationObserver(inject).observe(box,{childList:true});
box.addEventListener("click",function(e){var b=e.target.closest("[data-sv]");if(b)save(b.dataset.sv)});
inject();
})();
