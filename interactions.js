const actions = document.querySelector("#actions");
const objects = ["书桌","椅子","床","床头柜","衣柜","衣架","书架","门"];
const things = ["颜料","本子","铅笔","水杯","画笔","书","手机","山间小记","星空图鉴"];
const symbols = ["","📓","✏️","🥛","🖌️","📖","📱","📗","📘"];
const quick = Array(6).fill(null);
const pockets = Array(18).fill(null);
const floor = new Map();
let selected=0, menu="", pose="", activity="", lamp=false, curtains=false;
let windowOpen=false, doorOpen=false, beforeWindow="";
let art=0, water=3, night=false;
const deskItems=things.slice(0,5);

function atHome(item) {
    return !quick.includes(item) && !pockets.includes(item) && !floor.has(item);
}
function action(text,fn) {
    const b=document.createElement("button");
    b.textContent=text;
    b.onclick=fn;
    return b;
}
// 人物图像 24×24，脚下占地 14×12。两方向都重叠才会被挡住。
function floorGap(f,left,top) {
    return {
        horizontal:Math.max(f.x-(left+19),left+5-f.x-f.w),
        vertical:Math.max(f.y-(top+24),top+12-f.y-f.h)
    };
}
function distance(f) {
    if (!f.to && f!==furniture[7]) {
        const gap=floorGap(f,x,y);
        return Math.hypot(Math.max(0,gap.horizontal),Math.max(0,gap.vertical));
    }
    return Math.hypot(Math.max(0,f.x-x-24,x-f.x-f.w),Math.max(0,f.y-y-24,y-f.y-f.h));
}
function nearby() {
    if (currentRoom!==bedroom) {
        return apartment[currentRoom].blocks.filter(f=>distance(f)<=18)
            .sort((a,b)=>distance(a)-distance(b)).map(f=>f.name);
    }
    return objects.filter((_,i)=>distance(furniture[i])<=18)
        .sort((a,b)=>distance(furniture[objects.indexOf(a)])-distance(furniture[objects.indexOf(b)]));
}
function ground() {
    return [...floor.keys()].filter(k=>floor.get(k).room===currentRoom && Math.hypot(x-floor.get(k).x,y-floor.get(k).y)<=24);
}
function take(item) {
    if (!atHome(item) && !ground().includes(item)) return;
    const target=quick.includes(null) ? quick : pockets;
    if (!target.includes(null)) return refresh("背包和随身栏都满了。");
    const i=target.indexOf(null);
    target[i]=item;
    if (target===quick) selected=i;
    floor.delete(item);
    refresh("已拿起"+itemLabel(item)+(target===pockets?"，已收入背包":""));
}
function putBack(item) {
    const source=quick.includes(item) ? quick : pockets;
    if (source.includes(item)) source[source.indexOf(item)]=null;
    refresh("已放回"+itemLabel(item));
}
function drop() {
    const item=quick[selected];
    if (!item) return refresh("请用数字键选中要丢下的物品。");
    floor.set(item,{x,y,room:currentRoom});
    quick[selected]=null;
    refresh("放下了"+item);
}
function renderItems() {
    const itemInHand=quick[selected];
    useItem.hidden=!itemInHand || !!mode || !!reading || !!usingItem || night || ["窗外","窗户"].includes(menu);
    useItem.textContent="使用 · "+itemLabel(itemInHand);
    for (const area of [quick,pockets]) {
        const container=document.querySelector(area===quick ? "#bag" : "#items");
        container.replaceChildren();
        area.forEach((item,i)=>{
            const cell=action("",()=>{
                if (!mode) { selected=i; return refresh(); }
                if (!item) return;
                const to=area===quick ? pockets : quick;
                if (!to.includes(null)) return refresh("没有空格了。");
                const j=to.indexOf(null);
                swap(area,i,to,j);
                if (to===quick) selected=j;
                refresh();
            });
            if (item==="颜料") cell.append(paintIcon);
            else if (item) cell.textContent=symbols[things.indexOf(item)];
            cell.title=itemLabel(item) || "空格";
            cell.setAttribute("aria-label",cell.title);
            if (area===quick && selected===i) cell.className="selected";
            if (mode==="背包") bindSlot(cell,area,i,"物品");
            container.append(cell);
        });
    }
}

function visitWindow() {
    beforeWindow=menu;
    menu="窗户";
    refresh();
}
function leave() {
    if (usingItem && !reading) return finishUse();
    if (reading) return endReading();
    if (menu==="窗外" || menu==="窗户") {
        menu=menu==="窗外" ? "窗户" : beforeWindow;
        return refresh();
    }
    menu=pose=activity="";
    night=false;
    refresh();
}
function openObject(name) {
    if (currentRoom!==bedroom) return useFixture(name);
    if (name==="门") {
        doorOpen=!doorOpen;
        return refresh(doorOpen ? "门开了。" : "门关上了。");
    }
    menu=name;
    if (name==="衣柜") return toggleBag("衣柜");
    if (name==="衣架" && !hanger.some(Boolean)) return toggleBag("衣架");
    if (name==="椅子") pose="坐在椅子上";
    refresh();
}
function interact() {
    if (pose || menu || usingItem) return leave();
    if (ground().length) return take(ground()[0]);
    const first=nearby()[0];
    if (first==="门" && doorOpen) return enterRoom(living);
    if (first==="书桌") {
        if (atHome("颜料")) return take("颜料");
        if (quick.includes("颜料") || pockets.includes("颜料")) return putBack("颜料");
    }
    if (first) openObject(first);
    else refresh("走近家具后按 E，或点击画面下方的选项。");
}
function renderActions() {
    actions.replaceChildren();
    if (mode) return;
    const add=(label,fn)=>actions.append(action(label,fn));
    const title=text=>{
        const strong=document.createElement("strong");
        strong.textContent=text;
        actions.append(strong);
    };
    function itemButton(item) {
        if (atHome(item)) add("拿起"+itemLabel(item),()=>take(item));
        else if (!floor.has(item)) add("放回"+itemLabel(item),()=>putBack(item));
    }
    if (reading) return readingMenu(add,title);
    if (menu==="窗外") {
        title(windowOpen ? "窗户已打开" : "隔着玻璃看风景");
        add("回到窗边",leave);
        return;
    }
    if (menu==="窗户") {
        title("窗户");
        add("看窗外",()=>{
            if (curtains) return refresh("先拉开窗帘，就能看到窗外了。");
            menu="窗外";
            refresh();
        });
        add(windowOpen?"关窗":"开窗",()=>{windowOpen=!windowOpen; refresh()});
        add(curtains?"拉开窗帘":"拉上窗帘",()=>{curtains=!curtains; refresh()});
        add("返回",leave);
        return;
    }
    if (usingItem?.item==="手机") return;
    if (usingItem) {
        title("正在使用"+usingItem.item);
        add("换一幅画",()=>{art=(art+1)%3;refresh()});
        add("结束画画",finishUse); return;
    }
    if (pose) {
        if (pose==="坐在沙发上") add(tvOn?"关电视":"开电视",()=>useFixture("电视"));
        if (pose==="坐在椅子上") add("窗户",visitWindow);
        title(pose+(activity ? " · "+activity : ""));
        if (activity==="玩手机") add("打开手机",openPhone);
        if (activity==="画画") add("换一幅画",()=>{art=(art+1)%3; refresh()});
        if (!night) {
            const list=["看书","玩手机","画画","发呆"];
            if (pose==="躺在床上") list.push("睡觉");
            for (const choice of list) add(choice,()=>{
                if (choice==="看书") return startReading();
                activity=choice;
                night=choice==="睡觉";
                refresh();
            });
            if (menu==="床") add(pose==="躺在床上"?"坐起来":"躺下",()=>{
                pose=pose==="躺在床上"?"坐在床上":"躺在床上";
                activity="";
                refresh();
            });
        }
        add(night?"醒来":"起身",leave);
        return;
    }
    if (!menu) {
        const options=nearby();
        const drops=ground();
        if (!options.length && !drops.length) title("走近家具，就能看到互动选项");
        for (const item of drops) add("捡起"+item,()=>take(item));
        for (const name of options) {
            const label=name==="衣架"?"使用衣架":name;
            add(name==="门" ? (doorOpen?"关门":"开门") : label,()=>openObject(name));
            if (name==="茶几") add("遥控器",()=>useFixture("遥控器"));
            if (name==="书桌") add("窗户",visitWindow);
            if (name==="门" && doorOpen) add("进入客厅",()=>enterRoom(living));
            if (name==="门") add("灯光开关",()=>openObject("灯光开关"));

        }
        if (!drops.length && options.length) title("E · "+(options[0]==="书桌" && !floor.has("颜料") ?
            (atHome("颜料")?"拿颜料":"放回颜料") : options[0]==="门" && doorOpen ? "进入客厅" : options[0]));
        return;
    }
    title(menu);
    if (menu==="灯光开关") {
        for (const light of lights) add(light,()=>{roomLight=light; refresh()});
    }
    if (menu==="衣架") {
        add("换上衣架上的衣服",changeSet);
        add("重新搭配衣架",()=>toggleBag("衣架"));
        title("换装会把身上的整套衣物留在架上，包括空位。Esc 取消");
        return;
    }
    if (menu==="床") {
        for (const choice of ["坐在床上","躺在床上"]) add(choice,()=>{pose=choice; refresh()});
        add("欣赏床头画",()=>{say("欣赏");refresh(furnishings["挂画"] || "《落日山谷》 · 金色的太阳快要落到山后了。")});
    }
    if (menu==="床头柜") {
        add(lamp?"关台灯":"开台灯",()=>{lamp=!lamp;refresh()});
        itemButton("手机");
    }
    if (menu==="书架") {
        for (const book of shelfBooks) itemButton(book);
        add("翻阅画册",()=>startReading("画册"));
    }
    if (menu==="书桌") {
        for (const item of deskItems) itemButton(item);
        if (atHome("水杯") || quick.includes("水杯") || pockets.includes("水杯"))
            add(water?"喝水":"倒满水",()=>{if(water) say("喝水");water=water?water-1:3;refresh("杯中余量 "+water+"/3")});
        add("窗户",visitWindow);
        add("坐下画画",()=>{pose="坐在椅子上";activity="画画";refresh()});
    }
    add("返回",leave);
}










