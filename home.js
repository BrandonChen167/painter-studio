// 门洞和玄关使用同一套边界绘制与判断通行。
const doorDepth=24;
const foyer={left:6,right:107,bottom:270};
let washing=false, drying=true, shoesOut=false, umbrella=false, basketFull=true;
function doors() {
    return currentRoom===bedroom ? [furniture[7]] :
        apartment[currentRoom].blocks.filter(f=>f.to && f.name!=="出门");
}
function insideHome(nx,ny) {
    const room=apartment[currentRoom];
    if(nx<0 || nx+24>room.w || ny<78-doorDepth) return false;
    if(ny<78 && !doors().some(d=>nx+5>=d.x && nx+19<=d.x+d.w)) return false;
    if(ny+24<=room.h) return true;
    return currentRoom===living && nx+5>=foyer.left+2 && nx+19<=foyer.right-2 && ny+24<=foyer.bottom-2;
}
function outlineHome(p) {
    const room=apartment[currentRoom];
    const path=new Path2D();
    path.moveTo(0,0);
    for(const d of doors()) {
        path.lineTo(d.x-5,0);
        path.lineTo(d.x-5,-doorDepth);
        path.lineTo(d.x+d.w+5,-doorDepth);
        path.lineTo(d.x+d.w+5,0);
    }
    path.lineTo(room.w,0);
    path.lineTo(room.w,room.h);
    if (currentRoom===living) {
        path.lineTo(foyer.right,room.h);
        path.lineTo(foyer.right,foyer.bottom);
        path.lineTo(foyer.left,foyer.bottom);
        path.lineTo(foyer.left,room.h);
    }
    path.lineTo(0,room.h);
    path.closePath();
    p.clip(path);
    p.fillStyle="#ebbd8e";
    p.fill(path);
    return path;
}

function drawDetails(p) {
    const ink="#5b3c3b", cream="#fff0c9", red="#ce5a47", blue="#45768a";
    function r(x,y,w,h,c) {p.fillStyle=c;p.fillRect(x,y,w,h)}
    function box(x,y,w,h,c) {r(x,y,w,h,ink);r(x+2,y+2,w-4,h-4,c)}
    for(const d of doors()) {
        r(d.x,54,d.w,24,"#c68f65");
        r(d.x,54,d.w,3,ink);
        r(d.x+3,58,d.w-6,17,"#e2af76");
        for(let i=0;i<3;i++)r(d.x+6,61+i*5,d.w-12,2,"#a96948");
        r(d.x-3,54,3,24,ink);
        r(d.x+d.w,54,3,24,ink);
    }
    if (currentRoom===living) {
        // 玄关的方砖、鞋架和伞筒
        r(6,194,101,76,"#957460");
        for(let y=195;y<270;y+=14) for(let x=8;x<106;x+=14) r(x,y,13,13,"#dfbf96");
        box(10,203,26,40,"#b27550");
        for (const y of [211,223,235]) {
            r(10,y+3,26,3,ink);
            if(y!==235 || !shoesOut) for(const x of [14,24]) {
                r(x,y-2,7,5,y===211?red:blue);
                r(x,y+2,8,2,cream);
            }
        }
        if(shoesOut)for(const x of [18,27])box(x,245,8,13,blue);
        if(!umbrella) {
            r(93,192,3,24,ink);r(90,190,6,3,ink);
            r(90,197,10,17,red);r(93,198,2,16,cream);
        }
        box(88,211,15,20,blue);
        box(40,231,43,20,red);
        r(44,235,35,12,"#e99865");
        box(36,252,51,18,"#97533a");
        p.fillStyle=cream;p.font="bold 10px Microsoft YaHei";p.fillText("出门 ↓",46,264);
        p.save();p.translate(0,14);
        for(const x of [247,297]) {
            r(x,121,3,45,ink);r(x-4,164,11,3,ink);
        }
        r(244,120,60,4,ink);
        r(247,145,51,3,ink);
        if(drying)for(const x of [252,275]) {
            r(x,122,18,32,x===252?cream:"#95cede");
            r(x,147,18,3,x===252?red:blue);
            r(x+3,118,3,8,"#e09846");r(x+13,118,3,8,"#e09846");
        }
    }
    if(currentRoom===living) p.restore();
    if(currentRoom==="浴室") {
        box(179,56,42,55,"#f8f1d9");
        r(183,61,15,6,blue);r(210,62,6,4,red);
        for(const [size,color] of [[15,ink],[12,"#77959f"],[9,"#334458"]]) {
            p.beginPath();p.arc(200,87,size,0,Math.PI*2);p.fillStyle=color;p.fill();
        }
        p.save();p.translate(200,87);
        if(washing)p.rotate(performance.now()/350);
        r(-7,-4,9,6,cream);r(1,0,6,6,blue);p.restore();
        box(185,37,12,19,blue);r(188,33,6,5,red);
        r(201,47,17,8,red);r(200,42,17,5,cream);
    }
    if(currentRoom==="厨房") {
        box(186,121,19,20,"#ebc595");
        if(basketFull) {
            r(182,131,10,9,red);r(191,126,8,17,"#649456");r(199,130,9,12,"#f59434");
            r(201,126,5,6,"#33765c");
        }
        box(181,136,30,22,"#d39049");
        for(let x=185;x<210;x+=6)r(x,139,2,17,"#975038");
        for(let y=141;y<158;y+=6)r(183,y,26,2,"#ffcf74");
        for(const x of [123,132,141]) {
            r(x,49,6,10,x===132?red:blue);r(x+1,45,4,5,cream);
        }
    }
}
function drawLanding(p) {
    p.fillStyle="#789484";p.fillRect(0,38,178,31);
    p.fillStyle="#faf0c9";p.fillRect(19,12,31,42);
    p.fillStyle="#bd5c4c";p.fillRect(22,16,25,6);
    p.fillStyle="#967965";
    for(let i=0;i<4;i++)p.fillRect(24,27+i*6,18,2);
    p.fillStyle="#704231";p.fillRect(124,27,37,23);
    p.fillStyle="#ffeece";p.font="12px monospace";p.fillText("302",132,43);
}

