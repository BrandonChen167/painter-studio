// 商品分为可更换的款式和可永久加入书架的书。
const products = [
    ["家具","书桌","胡桃木书桌",85,"#955840"],
    ["家具","书桌","白橡木书桌",85,"#ffe4b4"],
    ["家具","衣柜","鼠尾草绿衣柜",90,"#78a994"],
    ["家具","衣柜","奶油白衣柜",90,"#fff0cd"],
    ["家具","椅子","海盐蓝坐垫",35,"#568fc0"],
    ["床品","被套","莓果红被套",50,"#c75774"],
    ["床品","被套","薰衣草紫被套",50,"#9373c4"],
    ["床品","床单","天蓝色床单",30,"#9dcfe9"],
    ["床品","枕套","蜜桃粉枕套",25,"#ffac9d"],
    ["床品","枕套","薄荷绿枕套",25,"#8ad8b9"],
    ["装饰","挂画","月夜山谷",55,"#494781"],
    ["装饰","挂画","晴空山谷",55,"#86caea"],
    ["装饰","台灯","丁香紫台灯",40,"#b486d2"],
    ["装饰","地毯","靛蓝编织地毯",55,"#495e9a"],
    ["文具","笔筒","珊瑚红笔筒",25,"#ed7062"],
    ["文具","铅笔","松绿铅笔",15,"#298970"],
    ["文具","本子","浅蓝速写本",25,"#afdaec"],
    ["书籍","书","海边来信",35,"#599bd2"],
    ["书籍","书","花园手札",35,"#4c9356"],
    ["书籍","书","晚霞色彩课",40,"#d56566"]
].map(([category,slot,name,price,color])=>({category,slot,name,price,color}));

const shopKey="painter-studio.shop.v1";
let coins=1000;
const purchases=new Set();
const furnishings={};

function addBook(product) {
    const name=product.name;
    shelfBooks.push(name);
    things.push(name);
    symbols.push(["📘","📗","📕"][products.filter(p=>p.slot==="书").indexOf(product)]);

}
function storeShop() {
    try {
        localStorage.setItem(shopKey,JSON.stringify({owned:[...purchases],chosen:furnishings}));
        return true;
    } catch { return false; }
}
function loadShop() {
    let saved;
    try { saved=JSON.parse(localStorage.getItem(shopKey)); } catch { return; }
    if (!Array.isArray(saved?.owned)) return;
    for (const p of products) {
        if (!saved.owned.includes(p.name) || coins<p.price) continue;
        purchases.add(p.name);
        coins-=p.price;
        if (p.slot==="书") addBook(p);
        else if (saved.chosen?.[p.slot]===p.name) furnishings[p.slot]=p.name;
    }
}
loadShop();
function finishColor(slot,original) {
    return products.find(p=>p.name===furnishings[slot])?.color || original;
}

function openShop() {
    phonePage.innerHTML='<div class="shopHead"><button type="button">‹ 桌面</button><b>商城</b><strong></strong></div>'+
        '<input type="search" placeholder="搜索商品、类别或颜色" aria-label="搜索商品">'+
        '<div class="filters"></div><div class="shopNote" role="status"></div><div class="goods"></div>';
    phonePage.querySelector("button").onclick=homeScreen;
    const search=phonePage.querySelector("input");
    const filters=phonePage.querySelector(".filters");
    const goods=phonePage.querySelector(".goods");
    const note=phonePage.querySelector(".shopNote");
    let category="全部";
    for(const label of ["全部",...new Set(products.map(p=>p.category)),"已购"]) {
        filters.append(action(label,()=>{category=label; list()}));
    }
    search.oninput=()=>list();
    function choose(p) {
        const first=!purchases.has(p.name);
        if (first) {
            if (coins<p.price) return list("画室币不足");
            coins-=p.price;
            purchases.add(p.name);
        }
        let message;
        if (p.slot==="书") {
            if (first) addBook(p);
            message="《"+p.name+"》已放上书架";
        } else if (furnishings[p.slot]===p.name) {
            delete furnishings[p.slot];
            message="已恢复原款"+p.slot;
        } else {
            furnishings[p.slot]=p.name;
            message="已换上"+p.name;
        }
        if (!storeShop()) message+="（仅本次有效）";
        list(message);
        draw();
    }
    function list(message) {
        phonePage.querySelector(".shopHead strong").textContent=coins+" 币";
        for(const b of filters.children) b.setAttribute("aria-pressed",b.textContent===category);
        const terms=search.value.trim().split(/\s+/);
        const aliases={枕套:"枕头 枕头套",挂画:"画 风景画",被套:"被子",本子:"笔记本",书:"读物",椅子:"座椅"};
        const matches=products.filter(p=>{
            const haystack=[p.name,p.slot,p.category,aliases[p.slot]].join(" ");
            return (category==="全部" || category===p.category || (category==="已购" && purchases.has(p.name)))
                && terms.every(word=>haystack.includes(word));
        });
        note.textContent=message || (matches.length ? "共 "+matches.length+" 件 · 购买后自动使用" : "没有找到商品，试试换个词或分类");
        const scroll=message ? goods.scrollTop : 0;
        goods.replaceChildren();
        for(const p of matches) {
            const row=document.createElement("div");
            const owned=purchases.has(p.name);
            const applied=furnishings[p.slot]===p.name;
            const swatch=document.createElement("i");
            swatch.style.background=p.color;
            const label=document.createElement("span");
            label.textContent=p.name;
            const button=action(!owned ? "买 "+p.price : p.slot==="书" ? "已购" : applied ? "恢复" : "换上",()=>choose(p));
            button.disabled=owned && p.slot==="书";
            button.title=button.textContent+" · "+p.name;
            row.append(swatch,label,button);
            goods.append(row);
        }
        goods.scrollTop=scroll;
    }
    list();
}

