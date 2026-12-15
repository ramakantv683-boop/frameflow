(function(){
if(!document.getElementById("phone")){
 var d=document.createElement("div");
 d.id="phone";
 d.style.cssText="position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:30";
 document.body.appendChild(d);
 var s=document.createElement("style");
 s.textContent="#phone>*{pointer-events:auto}";
 document.head.appendChild(s);
}
})();
