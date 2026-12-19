const shelfBooks=["书","山间小记","星空图鉴"];
const itemLabel=item=>item==="书"?"画室日记":item || "";
const useItem=document.querySelector("#useItem");
const phone=document.querySelector("#phone");
const phonePage=document.querySelector("#phonePage");
const tapHand=document.querySelector("#tapHand");
let usingItem=null;

function useSelected() {
    const item=quick[selected];
    if (!item || useItem.hidden) return;
    if (item==="水杯") {
        if (water===0) return refresh("杯子空了，到书桌旁添水吧。");
        water--;
        say("喝水");
        return refresh("杯中余量 "+water+"/3");
    }
    usingItem={item,menu,activity};
    menu="";
    if (shelfBooks.includes(item)) return startReading(item);
    activity=item==="手机"?"玩手机":"画画";
    refresh();
    if (item==="手机") openPhone();
}
useItem.onclick=useSelected;

function finishUse() {
    menu=usingItem.menu;
    activity=usingItem.activity;
    usingItem=null;
    refresh();
}

const apps=[
    ["消息","💬","#67cf9c"],["天气","🌤️","#80bbf6"],["便签","📝","#ffd486"],
    ["相机","📷","#e5e3ef"],["相册","🌷","#ffb3bc"],["阅读","📚","#c4acee"],["商城","🛍️","#ffb873"]
];
const photos=[];
const messages=["小林　今天画什么呀？","阿晴　有空来看看我的速写吧！"];
let note="", appName="", tapAnimation=null;

function openPhone() {
    phone.showModal();
    homeScreen();
}
function closePhone() {
    tapAnimation?.cancel();
    phone.close();
    if (usingItem?.item==="手机") finishUse();
}
document.querySelector("#putAway").onclick=closePhone;
document.querySelector("#homeKey").onclick=homeScreen;
phone.oncancel=e=>{
    e.preventDefault();
    if (appName || tapAnimation) homeScreen();
    else closePhone();
};

function homeScreen() {
    tapAnimation?.cancel();
    tapAnimation=null;
    appName="";
    document.querySelector("#phoneTime").textContent=periods[period];
    phonePage.innerHTML='<h2>我的画室</h2><div class="apps"></div>';
    const grid=phonePage.querySelector(".apps");
    for (const [name,emoji,color] of apps) {
        const button=action("",()=>tapApp(button,name));
        button.setAttribute("aria-label",name);
        const iconBox=document.createElement("span");
        iconBox.textContent=emoji;
        iconBox.style.background=color;
        button.append(iconBox,name);
        grid.append(button);
    }
}

// 指尖相对于手机外框定位，先碰到图标，再切换应用。
function tapApp(button,name) {
    if (tapAnimation) return;
    const target=button.firstChild.getBoundingClientRect();
    const frame=phone.getBoundingClientRect();
    const hand=tapHand.getBoundingClientRect();
    const x=target.left+target.width/2-frame.left-hand.width*0.1;
    const y=target.top+target.height/2-frame.top-hand.height*0.05;
    const reach="translate("+x+"px,"+y+"px)";
    const rest="translate("+frame.width+"px,"+frame.height+"px)";
    const animation=tapHand.animate([
        {transform:rest,opacity:0},
        {transform:reach,opacity:1,offset:0.42},
        {transform:reach+" scale(.94)",opacity:1,offset:0.56},
        {transform:reach,opacity:1,offset:0.67},
        {transform:rest,opacity:0}
    ],{duration:650,easing:"ease-in-out"});
    tapAnimation=animation;
    animation.onfinish=()=>{
        if (tapAnimation!==animation || !phone.open) return;
        tapAnimation=null;
        showApp(name);
    };
}

function showApp(name) {
    appName=name;
    if (name==="商城") return openShop();
    phonePage.replaceChildren(action("‹ 桌面",homeScreen));
    const title=document.createElement("h2");
    title.textContent=name;
    phonePage.append(title);
    function line(text) {
        const p=document.createElement("p");
        p.textContent=text;
        phonePage.append(p);
    }
    function photo(url) {
        const img=document.createElement("img");
        img.src=url;
        img.alt="画室快照";
        phonePage.append(img);
    }
    if (name==="天气") {
        line(periods[period]+" · "+weathers[weather]);
        line(["适合在窗边写生。","今天的光线很柔和。","记得压好画纸。","窗外开始下雨了。","远处有闪电。","屋顶要变白了。"][weather]);
    }
    if (name==="便签") {
        const input=document.createElement("textarea");
        input.placeholder="记下今天的灵感……";
        input.value=note;
        input.oninput=()=>{note=input.value};
        phonePage.append(input);
    }
    if (name==="消息") {
        line("画友群 · 3 人");
        for (const message of messages) line(message);
        if (messages.length===2) phonePage.append(action("回复「我在画室呢」",()=>{
            messages.push("我　我在画室呢！","小林　等你分享新画～");
            showApp(name);
        }));
    }
    if (name==="相机") {
        photo(canvas.toDataURL());
        phonePage.append(action("拍照",()=>{
            photos.unshift(canvas.toDataURL());
            showApp("相册");
        }));
    }
    if (name==="相册") {
        if (!photos.length) line("还没有照片，去相机拍一张吧。");
        photos.forEach(photo);
    }
    if (name==="阅读") {
        line("我的阅读记录");
        for (const k of shelfBooks) {
            const book=books[k];
            line(itemLabel(k)+" · "+(!book?"未读":book.finished?"已读完":book.page+" / "+book.total+" 页"));
        }
    }
}


