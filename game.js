const canvas = document.querySelector("#room");
const pen = canvas.getContext("2d");
const paintIcon = document.querySelector("#paintIcon");
const icon = paintIcon.getContext("2d");

// 画一罐颜料，房间和随身栏共用这张图
icon.fillStyle = "#593947";
icon.fillRect(2, 2, 16, 14);
icon.fillRect(1, 0, 18, 5);
icon.fillStyle = "#fff4dd";
icon.fillRect(3, 1, 14, 2);
icon.fillRect(4, 5, 12, 9);
icon.fillStyle = "#d94b72";
icon.fillRect(4, 7, 12, 6);
icon.fillRect(7, 5, 3, 3);
icon.fillStyle = "#ffb4c5";
icon.fillRect(5, 8, 2, 4);

let x = 200;
let y = 144;

paintIcon.hidden=false;
const sprite=document.createElement("canvas");
sprite.width=sprite.height=24;
const person=sprite.getContext("2d");
pen.imageSmoothingEnabled=false;

function playerPosition() {
    if (pose==="躺在床上") return [31,87];
    if (pose==="坐在床上") return [52,121];
    if (pose==="坐在椅子上") return [275,furniture[1].y-7];
    if (pose==="坐在沙发上") {
        const sofa=apartment[living].blocks.find(f=>f.name==="沙发");
        return [sofa.x+sofa.w/2-12,sofa.y-4];
    }
    return [x,y];
}

function drawPlayer() {
    if (!pose && !usingItem) return drawCharacter(pen,x,y);
    person.clearRect(0,0,24,24);
    drawCharacter(person,0,0);
    if (pose==="坐在沙发上" && !activity) {
        person.fillStyle="#452e43";
        person.fillRect(6,6,12,6);
        person.fillRect(8,11,8,2);
        pen.drawImage(sprite,0,0,24,21,...playerPosition(),24,21);
        return;
    }
    const lying=pose==="躺在床上";
    const [left,top]=playerPosition();
    pen.save();
    const elapsed=momentEvent ? performance.now()-momentEvent.start : 0;
    const flinch=momentEvent?.kind==="砸脸" && elapsed>=650 && elapsed<950;
    pen.translate(left,top+(flinch ? 2 : 0));
    if (!pose) drawCharacter(pen,0,0);
    else if (lying) {
        pen.drawImage(sprite,0,0,24,24,-2,0,28,39);
        pen.fillStyle="#84c7af";
        pen.fillRect(-8,28,40,7);
    } else {
        pen.drawImage(sprite,0,0,24,19,0,0,24,19);
        pen.drawImage(sprite,6,19,5,5,4,18,6,5);
        pen.drawImage(sprite,13,19,5,5,14,18,6,5);
    }
    if (activity==="看书" || activity==="画画") {
        pen.fillStyle="#67424a"; pen.fillRect(3,13,18,10);
        pen.fillStyle="#ffedbe"; pen.fillRect(4,13,16,9);
        if (activity==="看书") {
            pen.fillStyle="#886158"; pen.fillRect(11,13,1,9);
            for(let i=0;i<3;i++) pen.fillRect(5,15+2*i,3+(reading.page+i)%3,1);
        } else {
            pen.fillStyle=["#eb7163","#448e79","#9361be"][art];
            pen.fillRect(7,15,6,5);
            pen.fillStyle="#593b35"; pen.fillRect(16,11,2,9);
        }
    }
    if (activity==="玩手机" && momentEvent?.kind!=="砸脸") {
        pen.fillStyle="#372d44"; pen.fillRect(12,11,7,10);
        pen.fillStyle="#89eaff"; pen.fillRect(13,12,5,7);
    }
    if (night || activity==="发呆") {
        pen.fillStyle="#513957"; pen.font="bold 11px monospace";
        pen.fillText(night?"Zzz":"...",20,0);
    }
    pen.restore();
}

function drawScene() {
    const now=performance.now();
    updateThought(now);
    pen.clearRect(0,0,canvas.width,canvas.height);
    pen.save();
    pen.translate(0,doorDepth);
    const outline=outlineHome(pen);
    if (currentRoom===bedroom) {
        drawRoom(pen);
        if (atHome("颜料")) pen.drawImage(paintIcon,desk.x+60,desk.y+14);
        if (atHome("手机") && activity!=="玩手机") {
            pen.fillStyle="#493443"; pen.fillRect(78,83,6,9);
            pen.fillStyle="#86c7ca"; pen.fillRect(79,84,4,6);
        }
        shelfBooks.forEach((book,i)=>{
            if (!atHome(book)) {
                pen.fillStyle="#603f42"; pen.fillRect(353+i*6,32,5,19);
            }
        });
    } else drawApartment(pen);
    drawDetails(pen);
    drawPlayer();
    drawIncident(pen,...playerPosition(),now);
    for(const [item,pos] of floor) {
        if (pos.room!==currentRoom) continue;
        if(item==="颜料") pen.drawImage(paintIcon,pos.x+2,pos.y+8);
        else {
            pen.font="16px sans-serif";
            pen.fillText(symbols[things.indexOf(item)],pos.x+2,pos.y+21);
        }
    }
    illuminate(pen);
    if (lamp && currentRoom===bedroom) {
        const glow=pen.createRadialGradient(89,69,1,89,69,48);
        glow.addColorStop(0,"#fffab4ed");
        glow.addColorStop(1,"#ffbb4500");
        pen.fillStyle=glow; pen.fillRect(40,20,100,100);
    }
    if (night) {
        pen.fillStyle="#1e194b88";
        pen.fillRect(0,0,400,240);
    }
    if (menu==="窗外") drawView(pen);
    pen.lineWidth=4; pen.strokeStyle="#654335"; pen.stroke(outline);
    drawSpeech(pen,...playerPosition());
    pen.restore();
}
function draw() {
    drawScene();
    renderItems();
    renderActions();
    document.querySelector("#touchPad").hidden=!!mode;
}
draw();

document.addEventListener("keydown", function (event) {
    if (phone.open || event.target.tagName==="SELECT") return;
    const key=event.key.toLowerCase();
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (key==="escape" && !event.repeat) return mode ? toggleBag() : leave();
    if (key==="tab") {
        event.preventDefault();
        if (!event.repeat && !pose) toggleBag();
        return;
    }
    if (mode) return;
    if (key==="f" && !event.repeat && !useItem.hidden) return useSelected();
    if (key==="e" && !event.repeat) return interact();
    if (pose || menu || usingItem) return;
    if (/^[1-6]$/.test(key)) { selected=Number(key)-1; return refresh(); }
    if (key==="q" && !event.repeat) return drop();
    if (!["w","a","s","d"].includes(key)) return;
    movePlayer(key,event.shiftKey);
});

function movePlayer(key,fast) {
    if (mode || phone.open || pose || menu || usingItem) return;
    const step = fast ? 12 : 8;
    const dx=key==="a" ? -1 : key==="d" ? 1 : 0;
    const dy=key==="w" ? -1 : key==="s" ? 1 : 0;
    // 每次只试走一像素，碰到障碍就停在边缘，Shift 加速也不会跳过窄路。
    for(let i=0;i<step;i++) {
        const nx=x+dx, ny=y+dy;
        if(!insideHome(nx,ny)) break;
        if(apartment[currentRoom].blocks.some(f=>{
            if (f.to && f.name!=="出门" || f===furniture[7]) return false;
            const gap=floorGap(f,nx,ny);
            return gap.horizontal<0 && gap.vertical<0;
        })) break;
        x=nx;
        y=ny;
    }

    refresh();
}

canvas.addEventListener("click",event=>{
    if (currentRoom!==bedroom || mode || pose || menu || usingItem) return;
    const px=(event.offsetX-canvas.clientLeft)*400/canvas.clientWidth;
    const py=(event.offsetY-canvas.clientTop)*canvas.height/canvas.clientHeight-doorDepth;
    if (px>=180 && px<=195 && py>=27 && py<=47) {
        if (nearby().includes("门")) openObject("灯光开关");
        else refresh("走到门边，就能操作灯光开关。");
    }
});


