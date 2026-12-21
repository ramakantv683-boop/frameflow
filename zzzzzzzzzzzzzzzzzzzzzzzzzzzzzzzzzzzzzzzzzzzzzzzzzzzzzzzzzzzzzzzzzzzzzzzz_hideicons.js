(function(){
/* Jo naam yahan likhe hain, un naam wale icon app mein chhup jayenge. */
var HIDE=["edit text","select","animation","animations","animate","template","templates","caption","captions","text"];
function norm(s){return String(s||"").replace(/[^A-Za-z ]/g,"").replace(/\s+/g," ").trim().toLowerCase()}
function tidy(){
 document.querySelectorAll("#tools2,.bar,#tlbar,#dock").forEach(function(r){
  r.querySelectorAll("*").forEach(function(el){
   if(el.dataset&&el.dataset.ffh)return;
   if(el.children.length>3)return;
   var own="";
   el.childNodes.forEach(function(n){if(n.nodeType===3)own+=n.textContent});
   if(HIDE.indexOf(norm(own))<0)return;
   var item=el;
   while(item.parentElement&&item.parentElement!==r&&item.parentElement.children.length<3)item=item.parentElement;
   item.style.display="none";
   item.dataset.ffh="1";
  });
 });
}
var tm=null;
function later(){clearTimeout(tm);tm=setTimeout(tidy,150)}
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});
setInterval(tidy,1500);
tidy();
})();
