// 每种活动有自己的小插曲。delay 是动作开始到人物开口的毫秒数。
const surprises = {
    砸脸: {delay:650, lines:["哎哟！砸鼻子了……","嘶，好痛！手又滑了。","我的脸接住了手机……"]},
    消息: {delay:300, lines:["谁又给我发消息啦？","咦，居然回我了！","又是群消息呀。"]},
    书签: {delay:550, lines:["哎，书签掉了！","差点找不到这页了。","夹紧点，别再溜了。"]},
    墨点: {delay:450, lines:["糟了，滴了一点！","干脆把墨点画成花吧。","笔上水太多了……"]},
    蝴蝶: {delay:500, lines:["咦，小蝴蝶！","别动，让我看看你。","它翅膀上有两个小点。"]},
    梦话: {delay:300, lines:["唔……颜料别跑……","再睡五分钟嘛……","呼……画完了……"]},
    伸懒腰: {delay:250, lines:["唔——舒服多了。","肩膀都僵啦。","伸个懒腰，嘿！"]}
};
let momentEvent=null, nextEvent=Infinity;

function eventForState() {
    if (reading) return "书签";
    if (activity==="玩手机") return pose==="躺在床上" ? "砸脸" : "消息";
    if (activity==="画画") return "墨点";
    if (activity==="发呆") return "蝴蝶";
    if (night) return "梦话";
    if (pose) return "伸懒腰";
}

function updateEvent(now,changed) {
    if (changed) {
        momentEvent=null;
        nextEvent=now+14000+Math.random()*12000;
    }
    if (reading?.finished || mode || menu==="窗户" || menu==="窗外") {
        momentEvent=null;
        return;
    }
    const kind=eventForState();
    if (!kind) return;
    if (!momentEvent && now>=nextEvent && now>speechUntil+1200) {
        momentEvent={kind,start:now,spoken:false};
        nextEvent=now+30000+Math.random()*25000;
    }
    if (!momentEvent) return;
    const age=now-momentEvent.start;
    if (age>=3200) {
        momentEvent=null;
        return;
    }
    const event=surprises[kind];
    if (!momentEvent.spoken && age>=event.delay) {
        speakLine(event.lines);
        momentEvent.spoken=true;
    }
}

// 使用人物所在位置作为原点。所有动作结束后恢复原来姿势和物品。
function drawIncident(ctx,left,top,now) {
    if (!momentEvent) return;
    const t=(now-momentEvent.start)/1000;
    const kind=momentEvent.kind;
    const lying=pose==="躺在床上";
    const face=lying?14:9;
    ctx.save();
    ctx.translate(left,top);
    function pixel(x,y,w,h,color) {
        ctx.fillStyle=color;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    const skin="#ffca98", ink="#47263b", gold="#ffcf48";
    if (kind==="砸脸") {
        let px=12, py=11;
        if (t<0.35) {
            px-=3*t/0.35;
            py-=16*t/0.35;
        } else if (t<0.65) {
            py=-5+15*((t-0.35)/0.3)**2;
            px=9;
        } else {
            const slide=Math.min(1,(t-0.65)/0.45);
            const recover=Math.max(0,Math.min(1,(t-2.5)/0.65));
            px=9+14*slide-11*recover;
            py=10+10*slide-5*Math.sin(slide*Math.PI)-9*recover;
        }
        if (t>0.65 && t<2.45) {
            pixel(6,12,13,6,skin);
            for(const eye of [8,14]) pixel(eye,14,3,1,ink);
            pixel(10,16,4,2,"#ef7973");
            const hand=8+Math.sin(t*16)*2;
            pixel(hand,16,5,5,skin);
            pixel(hand-2,19,4,5,skin);
            if(t<1.35) {
                for(const x of [0,22]) {
                    pixel(x,4,2,8,gold);
                    pixel(x-3,7,8,2,gold);
                }
            }
        }
        pixel(px,py,7,10,"#372d44");
        pixel(px+1,py+1,5,7,"#89eaff");
    }
    if (kind==="消息" && t<2.6) {
        const x=20+Math.sin(25*t);
        pixel(x,5,11,8,"#f0575c");
        pixel(x+4,7,3,4,"#fff");
        pixel(13,13,5,2,"#fff");
    }
    if (kind==="书签") {
        const fall=Math.min(t/0.9,1)-Math.max(0,(t-2.3)/0.9);
        pixel(16+9*fall,14+13*fall*fall,3,8,"#d73b54");
        pixel(16+9*fall,15+13*fall*fall,3,1,gold);
        if (t>1.5) pixel(18+7*fall,18+9*fall,4,4,skin);
    }
    if (kind==="墨点") {
        const color="#41345b";
        if(t<0.45) pixel(17,11+32*t*t,2,3,color);
        else {
            pixel(13,18,4,3,color);
            pixel(11,17,1,1,color);
            if(t>1.7) {
                pixel(12,18,6,2,"#f56581");
                pixel(14,16,2,6,"#f56581");
                pixel(14,18,2,2,gold);
            }
        }
    }
    if (kind==="蝴蝶") {
        const x=42-16*t, y=face-5+4*Math.sin(t*6);
        const wing=2+Math.round(2*Math.sin(t*16));
        pixel(x-wing,y-2,wing,5,"#ff8a39");
        pixel(x+1,y-2,wing,5,gold);
        pixel(x,y,1,4,ink);
    }
    if (kind==="梦话") {
        const size=Math.round(2+2*Math.sin(t*5));
        pixel(14,face+2-size,size+2,size+2,"#bce4f9");
        pixel(15,face+2-size,1,1,"#fff");
        pixel(8,face,3,1,ink);
        pixel(14,face,3,1,ink);
    }
    if (kind==="伸懒腰") {
        const lift=Math.sin(Math.PI*t/3.2);
        for(const side of [-1,1]) {
            for(let j=0;j<9;j++) pixel(11+side*(5+j*lift*0.6),face+5+j*(1-2*lift),3,3,skin);
        }
    }
    ctx.restore();
}
