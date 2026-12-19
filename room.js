// 房间里的坐标也用于碰撞检测。
const desk = { x: 238, y: 72, w: 98, h: 42 };
const furniture = [
    desk,
    { x: 273, y: desk.y+45, w: 29, h: 30 }, // 椅子
    { x: 14, y: 84, w: 58, h: 91 },  // 床
    { x: 75, y: 86, w: 28, h: 27 },  // 床头柜
    { x: 108, y: 76, w: 47, h: 26 }, // 衣柜
    { x: 161, y: 76, w: 32, h: 27 }, // 衣架
    { x: 348, y: 76, w: 44, h: 31 }, // 书架
    { x: 196, y: 74, w: 32, h: 4 } // 门
];

function drawRoom(p) {
    const ink = "#603f42", wood = "#b86d48", light = "#f4b775", cream = "#fff2ce";
    const teal = "#327879", mint = "#84c7af", rose = "#c9575b";
    function rect(x,y,w,h,c) {
        p.fillStyle = c;
        p.fillRect(x,y,w,h);
    }
    function box(x,y,w,h,c) {
        rect(x,y,w,h,ink);
        rect(x+2,y+2,w-4,h-4,c);
    }
    function cabinet(x,y,w,h) {
        box(x,y,w,h,wood);
        box(x-2,y-3,w+4,8,light);
        rect(x+3,y+5,2,h-8,light);
        rect(x+w-6,y+5,4,h-7,"#924f40");
    }
    // 墙裙、错缝木地板
    rect(0,0,400,240,"#f7dcb2");
    for(let x=0;x<400;x+=12) rect(x,0,2,70,"#f2d1a8");
    rect(0,62,400,16,ink);
    rect(0,64,400,10,wood);
    rect(0,64,400,2,light);
    for(let y=78;y<240;y+=14) {
        for(let x=-(y%28)*2;x<400;x+=66) {
            rect(x,y,66,14,"#ba7650");
            rect(x+1,y+1,65,13,((x+y)%3)?"#e7a869":"#eeb678");
            rect(x+1,y+1,65,1,"#f7c98a");
            rect(x+12,y+8,17,1,"#d99760");
            rect(x+44,y+5,8,1,"#d99760");
        }
    }
    // 织毯
    function rug(x,y,w,h,base,trim) {
        for(let i=3;i<h;i+=4) rect(x-4,y+i,w+8,2,cream);
        rect(x,y,w,h,base);
        rect(x+3,y+3,w-6,h-6,trim);
        rect(x+5,y+5,w-10,h-10,base);
        for(let i=10;i<w-6;i+=10) {
            rect(x+i,y+8,3,2,trim);
            rect(x+i,y+h-10,3,2,trim);
        }
    }
    rug(10,122,109,71,finishColor("地毯","#b85454"),"#f4bb80");
    rug(224,desk.y+19,126,70,teal,mint);
    // 窗外的云、树冠与窗帘
    box(238,10,98,58,"#92d6e7");
    p.drawImage(landscape,240,12,94,53);
    if (windowOpen) {
        for (const edge of [248,320]) {
            rect(edge,12,6,53,cream);
            rect(edge+2,15,2,47,"#86bad0");
        }
    } else {
        rect(285,12,4,54,cream);
        rect(240,36,94,3,cream);
    }
    box(233,65,108,7,light);
    for(let i=0;i<2;i++) {
        const x=234+i*92;
        rect(x,10,14,54,teal);
        rect(x+3,11,5,53,mint);
        rect(x,39,14,4,"#ffc965");
    }
    rect(230,7,114,4,ink);
    if (curtains) {
        p.fillStyle="#347b7c"; p.fillRect(242,11,89,54);
        p.fillStyle="#509c93";
        for(let i=246;i<330;i+=9) p.fillRect(i,11,4,54);
    }
    p.save(); p.translate(0,-doorDepth);
    box(195,16,34,62,doorOpen ? "#423245" : wood);
    if (doorOpen) {
        rect(198,19,22,54,"#967364");
        rect(198,56,22,18,"#d59964");
        for (let y=57;y<74;y+=6) rect(198,y,22,1,wood);
        box(218,18,10,59,wood);
        rect(219,48,3,4,"#ffd86d");
    } else {
        box(200,21,24,22,light);
        box(200,52,24,21,"#a15a43");
        rect(201,46,4,4,"#ffdf79");
    }
    rect(194,76,36,3,ink);
    p.restore();
    rug(196,81,32,15,"#a35643",light);
    // 床头风景画
    box(22,14,44,34,cream);
    rect(27,19,34,24,finishColor("挂画","#f6aa82"));
    rect(48,22,7,7,cream);
    for(let i=0;i<34;i++) {
        const h=14-Math.min(Math.abs(i-10),Math.abs(i-26)+4);
        rect(27+i,43-h,1,h,teal);
    }
    for(const f of furniture) rect(f.x+3,f.y+f.h-4,f.w,8,"#61354044");
    // 床与绗缝被
    cabinet(14,69,58,106);
    box(17,80,52,85,finishColor("床单",cream));
    box(25,84,36,17,finishColor("枕套","#fffbdf"));
    rect(29,97,28,2,"#e6c9ad");
    box(16,102,54,60,teal);
    rect(19,104,46,54,finishColor("被套","#509c93"));
    rect(18,104,50,8,finishColor("被套",mint));
    for(let y=119;y<157;y+=13) for(let x=24;x<65;x+=12) {
        rect(x,y,5,1,cream);
        rect(x+2,y-2,1,5,cream);
    }
    box(14,161,58,9,light);
    cabinet(75,87,28,26);
    box(79,94,20,14,light);
    rect(87,99,5,3,ink);
    rect(87,70,4,16,ink);
    rect(82,83,14,3,ink);
    box(81,60,16,13,finishColor("台灯","#ffcf62"));
    rect(80,70,18,3,light);
    // 衣柜、挂衣架
    cabinet(108,32,47,70);
    for(const x of [113,133]) {
        box(x,40,17,55,finishColor("衣柜","#d88e56"));
        rect(x+3,43,11,2,light);
        rect(x+3,48,2,42,light);
    }
    rect(125,67,3,5,ink);
    rect(135,67,3,5,ink);
    rect(175,40,4,60,ink);
    rect(165,98,24,4,ink);
    rect(164,52,26,3,ink);
    for(const x of [164,187]) rect(x,46,3,8,ink);
    if (hanger[1]) rect(163,55,12,26,hanger[1].color);
    if (hanger[1]) rect(160,57,18,9,hanger[1].color);
    if (hanger[0]) rect(161,50,16,5,hanger[0].color);
    if (hanger[2]) rect(184,55,7,30,hanger[2].color);
    if (hanger[3]) rect(182,85,11,4,hanger[3].color);
    if (hanger[4]) rect(174,58,6,7,hanger[4].color);
    // 书架
    cabinet(348,24,44,83);
    for(let y=32;y<100;y+=23) {
        rect(352,y,36,19,ink);
        for(let i=0;i<6;i++) {
            if (y===32 && i>=shelfBooks.length) continue;
            const h=11+(i*5+y)%8;
            const x=353+i*6;
            const spine=y===32 ? products.find(p=>p.name===shelfBooks[i])?.color : null;
            rect(x,y+19-h,5,h,spine || [rose,mint,light,teal,cream][(i+y)%5]);
            rect(x,y+22-h,5,1,cream);
        }
    }
    // 桌面、笔筒、摊开的本子、铅笔和水杯
    // 桌面和椅子共用同一个偏移，碰撞区域也跟随 desk.y。
    p.save();
    p.translate(0,desk.y-88);
    cabinet(desk.x,91,desk.w,39);
    box(238,88,98,32,finishColor("书桌","#e7a562"));
    rect(241,90,92,2,light);
    for(let i=0;i<(atHome("画笔") ? 3 : 2);i++) {
        rect(246+i*4,77-i*3,2,20,ink);
        rect(245+i*4,75-i*3,4,5,[rose,teal,light][i]);
    }
    box(243,87,16,15,finishColor("笔筒",mint));
    if (atHome("本子")) { rect(263,97,28,18,ink);
    rect(264,95,26,18,finishColor("本子",cream));
    rect(276,95,1,18,"#bf926c");
    for(let y=99;y<111;y+=4) rect(266,y,8,1,"#bdab99");
    rect(280,99,6,6,mint);
    } if (atHome("铅笔")) { rect(293,98,3,16,finishColor("铅笔","#ffdc58"));
    rect(293,113,3,2,ink);
    } if (atHome("水杯")) { box(323,90,9,9,light);
    box(313,87,14,15,cream);
    rect(315,89,10,3,"#72b5ce");
    }
    // 椅子
    box(273,133,29,24,light);
    box(276,136,23,17,finishColor("椅子",rose));
    box(273,153,29,10,wood);
    rect(276,155,23,2,light);
    p.restore();
}



// 从书桌或椅子看到的窗外景色。
function drawLandscape(p,t) {
    function block(x,y,w,h,color) {
        p.fillStyle=color;
        p.fillRect(x,y,w,h);
    }
    const white="#fff6d9", frame="#74463e";
    drawSky(block,t);
    for(let x=0;x<400;x+=4) {
        const peak=Math.min(Math.abs(x-92),Math.abs(x-164)+23,Math.abs(x-278)+10);
        const y=58+Math.floor(peak/6)*4;
        block(x,y,4,150-y,"#729aa6");
        if(peak<27) block(x,y,4,6+(x%9),white);
        const hill=115+Math.round(Math.sin(x/38)*5)*3;
        block(x,hill,4,164-hill,"#569f87");
    }
    block(0,146,400,70,"#5bb7c7");
    for(let i=0;i<44;i++) block(i*83%395,149+i*7%53,6+i%15,2,"#a3dfda");
    for (let x=0;x<400;x+=12) {
        const y=185+Math.round(Math.sin(x/21)*9)-x%7;
        block(x,y,12,45,"#41846b");
        block(x,y,12,9,"#81ba69");
        block(x+3,y-4,7,5,"#81ba69");
        block(x+5,y+12,4,4,x%8?"#ffbf88":white);
    }
    drawWeather(block,t);
}

function drawView(p) {
    p.drawImage(landscape,0,0);
    const white="#fff6d9", frame="#74463e";
    function block(x,y,w,h,color) {
        p.fillStyle=color;
        p.fillRect(x,y,w,h);
    }
    if (!windowOpen) {
        block(195,0,10,230,white);
        block(0,108,400,8,white);
    }
    for(const x of [0,380]) block(x,0,20,240,frame);
    block(0,0,400,10,frame);
    block(0,219,400,21,frame);
    block(0,219,400,6,"#eab277");
}




