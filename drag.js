// 鼠标或触屏拖动。移动超过 5 像素才算拖拽，轻点仍走原来的点击操作。
let drag = null;
function cancelDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.target?.classList.remove("dropReady");
    drag.cell.classList.remove("moving");
    drag=null;
}

document.addEventListener("pointerdown",event=>{
    const cell=event.target.closest(".occupied");
    if (!cell || event.button!==0 || drag) return;
    drag={cell,id:event.pointerId,x:event.clientX,y:event.clientY};
    if (cell.hasPointerCapture(event.pointerId) || event.isTrusted) cell.setPointerCapture(event.pointerId);
});

function destination(event) {
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest(".dropSlot");
    if (target && target.slotInfo.category===drag.cell.slotInfo.category) return target;
}

document.addEventListener("pointermove",event=>{
    if (!drag || event.pointerId!==drag.id) return;
    if (!drag.cell.isConnected) return cancelDrag();
    if (!drag.ghost) {
        if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<5) return;
        drag.ghost=document.createElement("div");
        drag.ghost.id="dragIcon";
        const picture=drag.cell.querySelector("canvas");
        if (picture) {
            const copy=picture.cloneNode();
            copy.removeAttribute("id");
            copy.getContext("2d").drawImage(picture,0,0);
            drag.ghost.append(copy);
        } else drag.ghost.textContent=drag.cell.textContent;
        document.body.append(drag.ghost);
        drag.cell.classList.add("moving");
    }
    drag.ghost.style.left=event.clientX+"px";
    drag.ghost.style.top=event.clientY+"px";
    drag.target?.classList.remove("dropReady");
    drag.target=destination(event);
    drag.target?.classList.add("dropReady");
});

document.addEventListener("pointerup",event=>{
    if (!drag || event.pointerId!==drag.id) return;
    if (!drag.ghost || !drag.cell.isConnected) return cancelDrag();
    const from=drag.cell.slotInfo;
    const to=destination(event)?.slotInfo;
    cancelDrag();
    // 重绘移除旧按钮，防止松手后又触发一次点击。
    if (!to) return refresh("没有移动，请拖到同类格子。");
    swap(from.list,from.index,to.list,to.index);
    refresh();
});
window.addEventListener("blur",cancelDrag);
document.addEventListener("pointercancel",cancelDrag);
document.addEventListener("keydown",cancelDrag,true);
document.addEventListener("dragstart",event=>{
    if (event.target.closest(".dropSlot")) event.preventDefault();
});
