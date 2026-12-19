const panel = document.querySelector("#panel");
const toggle = document.querySelector("#toggle");
const preview = document.querySelector("#preview").getContext("2d");
const equipment = document.querySelector("#equipment");
const storage = document.querySelector("#storage");

const clothes = styles.map(({name}, part) =>
    outfits.map((outfit, variant) => ({
        name, variant, color: outfit.colors[part], title: outfit.name + " · " + name
    }))
);

function garmentButton(item, equipped) {
    const button = document.createElement("button");
    button.title = (equipped ? "脱下" : "穿上") + item.title;
    button.setAttribute("aria-label", button.title);
    const picture = document.createElement("canvas");
    picture.width = picture.height = 24;
    const ctx = picture.getContext("2d");
    const centers = { 帽子: 4, 上衣: 15, 裤子: 20, 鞋子: 23, 手套: 17 };
    ctx.translate(0, 12 - centers[item.name]);
    drawGarment(ctx, item);
    button.append(picture);
    return button;
}

// 每件衣物始终只有一个位置。背包每类四格，衣柜每类八格。
const pack = clothes.map(row => row.slice(0,4));
const wardrobe = clothes.map(row => [...row.slice(4), ...Array(5).fill(null)]);
const hanger = Array(5).fill(null);
const dressed = Array(5).fill(null);
let mode = "";


function toggleBag(next = "背包") {
    if (usingItem) return refresh("请先结束使用。");
    if (reading) return refresh("请先结束看书。");
    if (pose) return refresh("请先起身，再打开背包。");
    mode = panel.hidden ? next : "";
    panel.dataset.mode = mode;
    panel.hidden = !mode;
    toggle.textContent = mode ? "关闭 · Tab" : "背包 · Tab";
    toggle.setAttribute("aria-expanded", String(!!mode));
    menu = "";
    refresh();
}
toggle.onclick = () => toggleBag();

function refresh(message = "") {
    wearing.clear();
    for (const item of dressed) if (item) wearing.add(item);
    if (mode) showOutfit();
    draw();
    document.querySelector("#notice").textContent = message;
}

function swap(a,i,b,j) {
    [a[i], b[j]] = [b[j], a[i]];
}
function changeSet() {
    // 连空位一起交换，不需要背包空格。
    for (let i=0; i<5; i++) swap(hanger,i,dressed,i);
    menu="";
    refresh("已换上衣架穿搭，原来的衣服已挂上。");
}

// 每个格子记录自己对应的数组、下标和类别。
function bindSlot(button, list, index, category) {
    button.slotInfo = {list,index,category};
    button.classList.add("dropSlot");
    if (list[index]) button.classList.add("occupied");
}

function clothingCell(list,index,part,target,verb,withName=false) {
    const item=list[index];
    const cell=item ? garmentButton(item,list===dressed) : document.createElement("button");
    const name=styles[part].name;
    cell.title=item ? verb+item.title : name+"空格";
    cell.setAttribute("aria-label",cell.title);
    if (withName) cell.append(name);
    bindSlot(cell,list,index,name);
    if (item) cell.onclick=()=>{
        const to=target===pack[part] || target===wardrobe[part] ? target.indexOf(null) : part;
        if (to<0) return refresh("这一行已满。可拖到同类衣物上交换位置。");
        swap(list,index,target,to);
        refresh();
    };
    return cell;
}

function showOutfit() {
    const closet=document.querySelector("#closet");
    const rack=document.querySelector("#rack");
    const tips=document.querySelector("#tips");
    const normal=mode==="背包";
    const editing=mode==="衣架";
    equipment.closest(".fitting").parentElement.hidden=!normal;
    document.querySelector("#items").parentElement.hidden=!normal;
    closet.hidden=mode!=="衣柜";
    rack.hidden=!editing;
    for (const node of [equipment,storage,closet,rack]) node.replaceChildren();
    if (normal) {
        preview.clearRect(0,0,24,24);
        drawCharacter(preview,0,0);
        tips.textContent="拖动或点击衣物穿脱。通用物品和随身栏之间也可以拖动。";
    } else if (editing) {
        rack.innerHTML="<h2>我的衣架</h2>";
        tips.textContent="从背包拖到衣架，或点击挂上。可以只挂几件。拖回背包可取下，拖到已有衣物上可互换。";
    } else {
        closet.innerHTML="<h2>衣柜 · 40 格</h2>";
        tips.textContent="在衣柜和背包之间拖动同类衣物。拖到已有衣物上可互换，点击可移到空格。";
    }
    for (let i=0;i<5;i++) {
        if (normal) equipment.append(clothingCell(dressed,i,i,pack[i],"脱下",true));
        if (editing) rack.append(clothingCell(hanger,i,i,pack[i],"取下",true));
        for (const area of closet.hidden ? [pack] : [pack,wardrobe]) {
            const row=document.createElement("div");
            const label=document.createElement("strong");
            label.textContent=styles[i].name;
            row.append(label);
            const target=area===wardrobe ? pack[i] : normal ? dressed : editing ? hanger : wardrobe[i];
            const verb=area===wardrobe ? "取出" : normal ? "穿上" : editing ? "挂上" : "存入";
            area[i].forEach((_,j)=>row.append(clothingCell(area[i],j,i,target,verb)));
            (area===pack ? storage : closet).append(row);
        }
    }
    if (editing) rack.append(action("完成搭配",()=>toggleBag()));
}


