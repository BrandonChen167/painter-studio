// 书和画册分别保存进度。读完后，下次打开才生成新的一本。
const books = {书: null, 画册: null};
let reading = null;

const thoughts = {
    坐在沙发上: ["这靠垫好软。","腿伸直真舒服。","坐一会儿再忙吧。"],
    坐在沙发上看书: ["这儿看书倒是舒服。","再看一章吧。","把靠垫垫高点。"],
    坐在床上: ["先坐一会儿吧。","床垫又陷下去一点。","脚终于能歇歇了。"],
    躺在床上: ["枕头这样垫刚好。","再躺五分钟……","被子里好暖和。"],
    坐在椅子上: ["这把椅子又吱了一声。","坐好，伸个懒腰。","桌边的光线真好。"],
    坐在床上看书: ["靠着枕头读吧。","这一段得慢慢看。","咦，上次读到这儿了？"],
    躺在床上看书: ["可别把书砸脸上……","换只手举着吧。","再看两页就睡。","这页好像读了三遍。"],
    坐在椅子上看书: ["胳膊靠着桌子舒服多了。","这句值得抄下来。","好想给这段配幅画。"],
    看书: ["这一页好有意思。","原来是这么回事。","下一章会讲什么呢？"],
    画册: ["这幅画用了几种蓝呢？","留白真好看。","原来树影能这样画。"],
    读完: ["呼，又读完一本。","啊？这就完了？","总算看完了，没太看懂。","读完了，真舍不得合上。","最后一页居然藏了个彩蛋！"],
    画册读完: ["最后一幅，我最喜欢。","翻完啦，下次试试水彩。","看完了，好想动笔！"],
    玩手机: ["嗯？这个视频我看过。","电量还够吧？","这条先收藏起来。","怎么又刷到这条了？","这只小猫也太可爱了。","再看一条就放下。","刚才想搜什么来着？"],
    画画: ["这里加一点蓝呢？","哎，线画歪了。","这块阴影还挺好看。","先别动笔，退远点看看。"],
    发呆: ["刚才在想什么呢……","脑子里一点声音也没有。","今天过得好慢呀。"],
    睡觉: ["明天再画吧……","困得睁不开眼了。","晚安，小画室。"],
    窗户: ["要不要透透气？","玻璃上有个指印。","窗台该擦擦了。"],
    喝水: ["嗯，舒服多了。","嗓子终于不干了。","差点忘了喝水。"],
    欣赏: ["这抹橙色真暖和。","当时画了好久呢。","那座山后面是什么呢？"]
};

let speech = "", speechUntil = 0, nextThought = 0, lastState = "";
function speakLine(lines) {
    const choices=lines.filter(line=>line!==speech);
    speech=choices[Math.floor(Math.random()*choices.length)];
    const now=performance.now();
    speechUntil=now+Math.min(2800,1350+speech.length*115);
    nextThought=now+8000+Math.random()*6000;
}

function say(key) {
    if (thoughts[key]) speakLine(thoughts[key]);
}

function updateThought(now) {
    let state=activity || pose;
    if (reading) state=reading.kind==="画册" ? "画册" : pose+"看书";
    if (menu==="窗户" || menu==="窗外") state=menu;
    const changed=state!==lastState;
    if (changed) {
        lastState=state;
        speechUntil=0;
        say(state);
    }
    updateEvent(now,changed);
    if (!momentEvent && now>=nextThought && !night && !reading?.finished) say(state);
}
function drawSpeech(ctx,left,top) {

    if (performance.now()>speechUntil || menu==="窗外" || mode) return;
    ctx.save();
    ctx.font='11px "Microsoft YaHei", sans-serif';
    const width=Math.ceil(ctx.measureText(speech).width)+14;
    const tip=left+12;
    const start=Math.max(3,Math.min(397-width,Math.round(tip-width/2)));
    const base=top-(momentEvent?.kind==="砸脸" ? 15 : 10);
    ctx.fillStyle="#fff9e8";
    ctx.strokeStyle="#573b44";
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.roundRect(start,base-21,width,21,5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tip-4,base-1);
    ctx.lineTo(tip,base+5);
    ctx.lineTo(tip+4,base-1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle="#392938";
    ctx.fillText(speech,start+7,base-7);
    ctx.restore();
}

function startReading(kind="书") {
    if (!books[kind] || books[kind].finished) {
        books[kind]={kind,page:1,total:5+Math.floor(Math.random()*8),finished:false};
    }
    reading=books[kind];
    activity="看书";
    refresh();
}

function turnPage() {
    if (!reading || reading.finished) return;
    reading.page++;
    if (reading.page===reading.total) {
        reading.finished=true;
        say(reading.kind==="画册" ? "画册读完" : "读完");
    }
    refresh();
}

function endReading() {
    reading=null;
    activity="";
    if (usingItem) return finishUse();
    if (pose==="躺在床上") pose="坐在床上";
    refresh();
}

function readingMenu(add,title) {
    const {kind,page,total,finished}=reading;
    const topic=kind==="画册" ? " · "+["风景速写","静物练习","人物剪影"][(page-1)%3] : "";
    title((pose || (usingItem ? "阅读" : "书架"))+" · "+itemLabel(kind)+" "+page+" / "+total+" 页"+topic+(finished?" · 已读完":""));
    add("翻页",turnPage);
    actions.lastElementChild.disabled=finished;
    add("结束看书",endReading);
}



