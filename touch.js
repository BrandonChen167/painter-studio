const arrows=document.querySelector("#arrows");
const runKey=document.querySelector("#runKey");
let moveTimer, movingPointer=null;
function stopWalking() {
    clearInterval(moveTimer);
    movingPointer=null;
}
arrows.addEventListener("pointerdown",event=>{
    const button=event.target.closest("[data-key]");
    if (!button || movingPointer!==null || event.button!==0) return;
    event.preventDefault();
    movingPointer=event.pointerId;
    if (button.hasPointerCapture(event.pointerId) || event.isTrusted) button.setPointerCapture(event.pointerId);
    const step=()=>movePlayer(button.dataset.key,runKey.getAttribute("aria-pressed")==="true");
    step();
    moveTimer=setInterval(step,110);
});
for(const type of ["pointerup","pointercancel","lostpointercapture"]) {
    arrows.addEventListener(type,event=>{
        if (event.pointerId===movingPointer) stopWalking();
    });
}
window.addEventListener("blur",stopWalking);
document.addEventListener("visibilitychange",stopWalking);
document.addEventListener("pointerdown",event=>{
    if (!arrows.contains(event.target)) stopWalking();
},true);
document.querySelector("#interactKey").onclick=interact;
document.querySelector("#backKey").onclick=leave;
document.querySelector("#dropKey").onclick=()=>{
    if (!pose && !menu && !usingItem) drop();
    else refresh("请先结束当前互动。");
};
runKey.onclick=()=>{
    const fast=runKey.getAttribute("aria-pressed")!=="true";
    runKey.setAttribute("aria-pressed",String(fast));
    runKey.textContent=fast?"慢走":"加速";
};
