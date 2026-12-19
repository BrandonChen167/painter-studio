// 单位为游戏像素。每扇门都通往客厅，返回时站在对应门前。
let currentRoom="卧室兼画室";
const bedroom="卧室兼画室";
const living="客厅";
const roomTitle=document.querySelector("#roomName");
function doorway(x,to) {
    return {x,y:74,w:36,h:4,to,name:"进入"+to};
}
const apartment={
    [bedroom]:{w:400,h:240,blocks:furniture},
    客厅:{w:310,h:194,blocks:[
        doorway(18,bedroom),doorway(80,"浴室"),doorway(256,"厨房"),
        {x:135,y:162,w:90,h:32,name:"沙发"},
        {x:155,y:113,w:50,h:19,name:"茶几"},
        {x:138,y:72,w:84,h:16,name:"电视"},
        {x:10,y:208,w:26,h:35,name:"鞋架"},
        {x:88,y:209,w:15,h:22,name:"雨伞筒"},
        {x:41,y:253,w:41,h:13,name:"出门",to:"楼道"},
        {x:246,y:165,w:56,h:16,name:"晾衣架"},
    ]},
    楼道:{w:178,h:158,blocks:[doorway(69,living)]},
    浴室:{w:226,h:162,blocks:[
        doorway(7,living),
        {x:49,y:77,w:38,h:23,name:"洗手池"},
        {x:91,y:78,w:26,h:28,name:"马桶"},
        {x:122,y:78,w:52,h:39,name:"淋浴间"},
        {x:180,y:78,w:41,h:33,name:"洗衣机"}
    ]},
    厨房:{w:216,h:168,blocks:[
        doorway(7,living),
        {x:50,y:76,w:37,h:27,name:"冰箱"},
        {x:88,y:76,w:62,h:27,name:"水槽"},
        {x:150,y:76,w:63,h:27,name:"灶台"},
        {x:181,y:136,w:30,h:25,name:"菜篮子"}
    ]}
};
let tvOn=false, fridgeOpen=false, showerOn=false, faucetOn=false;

function enterRoom(to) {
    const from=currentRoom;
    currentRoom=to;
    const room=apartment[to];
    const entry=room.blocks.find(f=>f.to===from) || furniture[7];
    x=entry.x+Math.floor((entry.w-24)/2);
    y=from==="楼道" ? 225 : to===bedroom ? 78 : 86;
    canvas.width=room.w;
    canvas.height=room.h+doorDepth+(to===living ? 76 : 0);
    canvas.style.width=(room.w/4)+"%";
    canvas.style.margin="auto";
    pen.imageSmoothingEnabled=false;
    roomTitle.textContent=to;
    canvas.setAttribute("aria-label",to);
    menu=pose=activity="";
    doorOpen=false;
    refresh();
}

function useFixture(name) {
    const f=apartment[currentRoom].blocks.find(f=>f.name===name);
    if (f?.to) return enterRoom(f.to);
    if (name==="遥控器") return useFixture("电视");
    if (name==="洗衣机") {
        washing=!washing;
        return refresh(washing?"洗衣机开始转动。":"洗衣机停了。");
    }
    if (name==="晾衣架") {
        drying=!drying;
        return refresh(drying?"挂上了两条毛巾。":"收好了毛巾。");
    }
    if (name==="鞋架") {
        shoesOut=!shoesOut;
        return refresh(shoesOut?"拿出了一双拖鞋。":"把拖鞋收回鞋架。");
    }
    if (name==="雨伞筒") {
        umbrella=!umbrella;
        return refresh(umbrella?"带上了雨伞。":"把伞放回去了。");
    }
    if (name==="菜篮子") {
        basketFull=!basketFull;
        return refresh(basketFull?"把蔬菜装进菜篮子。":"把蔬菜收进冰箱。");
    }
    if (name==="沙发") {
        pose="坐在沙发上";
        menu="沙发";
        return refresh();
    }
    if (name==="电视") {
        tvOn=!tvOn;
        return refresh(tvOn?"电视正在播放风景节目。":"关掉了电视。");
    }
    if (name==="冰箱") {
        fridgeOpen=!fridgeOpen;
        return refresh(fridgeOpen?"冰箱里还有牛奶和蔬菜。":"关上了冰箱。");
    }
    if (name==="淋浴间") {
        showerOn=!showerOn;
        return refresh(showerOn?"打开了花洒。":"关掉了花洒。");
    }
    if (name==="洗手池") {
        faucetOn=!faucetOn;
        return refresh(faucetOn?"打开了水龙头。":"关掉了水龙头。");
    }
    if (name==="水槽" && (quick.includes("水杯") || pockets.includes("水杯"))) {
        water=3;
        return refresh("水杯装满了。");
    }
    const messages={水槽:"带上水杯就可以在这里接水。",马桶:"冲了水。",灶台:"灶台擦干净了。",茶几:"把茶几上的杂志摆整齐了。"};
    refresh(messages[name]);
}

function drawApartment(p) {
    const room=apartment[currentRoom];
    const ink="#593e41", timber="#bc7851", honey="#efad6b", ivory="#fff1cc";
    const sea="#437f82", glass="#a2d9db", coral="#c95e59";
    const bath=currentRoom==="浴室";
    function r(x,y,w,h,c) {p.fillStyle=c;p.fillRect(x,y,w,h)}
    function box(x,y,w,h,c) {r(x,y,w,h,ink);r(x+2,y+2,w-4,h-4,c)}
    function plant(x,y) {
        box(x,y,15,12,coral);
        r(x+6,y-13,3,14,sea);
        r(x+2,y-17,8,8,"#658f57");
        r(x-4,y-10,10,6,"#81b25f");
        r(x+8,y-13,10,7,"#47896c");
    }
    r(0,0,room.w,78,bath?"#89bbbc":"#efc999");
    for(let x=0;x<room.w;x+=14) r(x,0,1,72,bath?"#d3eae0":"#ffe1b0");
    if(bath) for(let y=0;y<73;y+=14) r(0,y,room.w,1,"#d3eae0");
    r(0,70,room.w,8,ink);
    r(0,72,room.w,4,bath?sea:timber);
    const tiled=currentRoom!==living;
    for(let y=78;y<room.h;y+=14) {
        const step=tiled?14:52;
        for(let x=tiled?0:-(y%28);x<room.w;x+=step) {
            r(x,y,step,14,tiled?"#b3a88e":"#c08552");
            const tile=bath?["#cfeae2","#a4cec9"]:["#f4dcaf","#e8c699"];
            r(x+1,y+1,step-1,13,tiled?tile[(x/14+(y-78)/14)%2]:honey);
            if (!tiled) r(x+10,y+7,18,1,"#d48c57");
        }
    }
    if (currentRoom==="楼道") drawLanding(p);
    for (const f of room.blocks) {
        if (f.name==="出门") continue;
        if (!f.to) { r(f.x+2,f.y+f.h-2,f.w,5,"#52254233"); continue }
        p.save(); p.translate(0,-doorDepth);
        box(f.x,16,36,62,timber);
        box(f.x+5,21,26,24,ivory);
        box(f.x+5,51,26,21,honey);
        r(f.x+27,47,4,4,"#ffdc55");
        p.fillStyle=ink;
        p.font="10px Microsoft YaHei, sans-serif";
        p.fillText(f.to===bedroom?"卧室":currentRoom==="楼道"?"回家":f.to,f.x+8,36);
        p.restore();
    }
    if (currentRoom==="楼道") return;
    if (currentRoom===living) {
        // 电视墙、窄茶几、双人沙发共用一条中心线。门前留一条横向通道。
        const [sofa,table,tv]=room.blocks.slice(3);
        const center=sofa.x+sofa.w/2;
        box(center-78,99,156,91,sea);
        r(center-74,103,148,83,"#8fc6ac");
        r(center-71,106,142,77,sea);
        for(let j=0;j<8;j++) {
            for(const side of [-1,1]) r(center+side*65-2,111+9*j,4,3,ivory);
        }

        // 窄电视柜和壁挂电视
        box(tv.x,tv.y-9,tv.w,tv.h+9,timber);
        box(tv.x-2,tv.y-10,tv.w+4,8,honey);
        for(const x of [tv.x+4,tv.x+44]) {
            box(x,tv.y,36,13,honey);
            r(x+15,tv.y+4,6,2,ink);
        }
        box(center-33,13,66,43,"#302d40");
        r(center-29,17,58,34,"#45435a");
        r(center-21,22,3,17,"#5f5e72");
        r(center+24,52,3,2,tvOn?"#a3efa1":coral);
        if(tvOn) {
            r(center-29,17,58,34,glass);
            r(center+12,21,9,9,ivory);
            for(let i=0;i<58;i++) {
                const height=20-Math.min(Math.abs(i-14),Math.abs(i-38)+5);
                r(center-29+i,49-height,1,height,sea);
            }
            r(center-29,45,58,6,"#638e64");
        }
        plant(112,59); plant(229,59);
        box(109,68,21,6,honey); box(226,68,21,6,honey);

        box(table.x,table.y,table.w,table.h,timber);
        box(table.x,table.y-3,table.w,table.h,honey);
        r(table.x+7,table.y,14,12,ivory);
        r(table.x+9,table.y+2,10,4,sea);
        box(table.x+33,table.y+1,9,9,coral);

        r(180,115,5,11,ink);r(181,116,2,2,coral);r(181,120,3,2,ivory);
        // 靠背在画面下方，座垫朝向电视。
        box(sofa.x,sofa.y,sofa.w,sofa.h,"#a24b47");
        for(const x of [sofa.x+9,center]) box(x,sofa.y,36,22,"#ef997e");
        for(const x of [sofa.x,sofa.x+79]) box(x,sofa.y,11,29,coral);
        box(sofa.x+12,sofa.y+2,14,13,"#ffcd7b");
        box(sofa.x+64,sofa.y+2,14,13,ivory);
        box(sofa.x+3,sofa.y+17,84,15,coral);
        r(sofa.x+6,sofa.y+20,78,2,"#f08770");
    } else if (bath) {
        box(53,18,30,40,glass);
        for(let i=0;i<9;i++) r(58+i,35-i,3,3,ivory);
        box(49,75,38,25,ivory);box(49,65,38,20,"#fffaf1");
        box(54,69,28,11,glass);r(66,60,4,14,ink);
        if(faucetOn) r(67,72,2,8,"#40a2fa");
        box(91,59,26,26,ivory);box(92,79,24,27,"#fffaf5");
        box(96,83,16,15,glass);r(99,62,9,3,sea);
        box(122,15,52,102,"#c2e6df");
        r(127,21,3,90,ivory);r(149,17,2,98,sea);
        r(156,28,15,3,ink);box(153,30,11,6,sea);
        if(showerOn) for(let i=0;i<16;i++) r(154+i%4*4,38+Math.floor((performance.now()/28+i*13)%65),2,5,"#5095c8");
        box(80,124,67,25,sea);r(85,129,57,15,glass);
    } else {
        // 单排小厨房
        box(50,16,37,87,ivory);r(52,45,33,2,ink);
        r(78,52,3,18,ink);r(58,24,10,11,coral);
        if(fridgeOpen) {
            r(53,48,29,51,"#80a0a4");
            for(let y=62;y<=96;y+=16) r(53,y,29,2,ivory);
            r(57,51,7,11,ivory);r(68,56,10,6,coral);r(60,85,13,9,"#82ba64");
        }
        for(let x=88;x<212;x+=31) {
            box(x,73,31,30,sea);r(x+10,81,10,3,ivory);
        }
        box(88,58,125,22,"#ffe3b1");
        box(94,61,48,15,glass);r(108,48,4,18,ink);r(108,48,10,4,ink);
        for(const x of [159,184]) {box(x,61,19,15,ink);r(x+4,64,11,9,"#908383")}
        box(151,9,57,25,"#8c8880");box(148,30,63,8,ivory);
        for(const x of [90,117]) {box(x,8,27,32,honey);r(x+9,32,9,3,ink)}
        r(100,117,92,25,coral);r(104,121,84,17,"#f2b472");
    }
}




