// 每个部位都使用同一套 24 × 24 像素坐标。
const styles = [
    { name: "帽子", color: "#cf4656" },
    { name: "上衣", color: "#278a89" },
    { name: "裤子", color: "#485ca3" },
    { name: "鞋子", color: "#a24d30" },
    { name: "手套", color: "#edaa36" }
];
const wearing = new Set();

const outfits = [
    { name: "画家", colors: styles.map(item => item.color) },
    { name: "海风", colors: ["#30528a","#4387bc","#427481","#38629b","#57abc5"] },
    { name: "秋日", colors: ["#e29033","#af4f38","#824634","#743c36","#ae6237"] },
    { name: "薄荷", colors: ["#38a998","#43ad93","#277065","#334d44","#348459"] },
    { name: "樱花", colors: ["#e67090","#e589a5","#af4d74","#bc527f","#ed83aa"] },
    { name: "沙丘", colors: ["#bc8546","#cc923d","#865231","#8d6149","#946734"] },
    { name: "星夜", colors: ["#7349a3","#583b85","#453866","#7e4eb3","#9563cb"] }
];

function drawPart(ctx, name, color) {
    ctx.fillStyle = color;
    if (name === "帽子") {
        ctx.fillRect(6, 2, 12, 3);
        ctx.fillRect(4, 4, 15, 2);
        ctx.fillRect(12, 1, 2, 1);
    }
    if (name === "上衣") {
        ctx.fillRect(7, 12, 10, 6);
        ctx.fillRect(5, 13, 14, 3);
        ctx.fillStyle = "#fff1cd";
        ctx.fillRect(11, 12, 2, 1);
        ctx.fillRect(13, 15, 2, 2);
    }
    if (name === "裤子") {
        ctx.fillRect(7, 18, 10, 2);
        ctx.fillRect(7, 20, 4, 2);
        ctx.fillRect(13, 20, 4, 2);
    }
    if (name === "鞋子") {
        ctx.fillRect(6, 22, 5, 2);
        ctx.fillRect(13, 22, 5, 2);
    }
    if (name === "手套") {
        ctx.fillRect(4, 16, 3, 3);
        ctx.fillRect(17, 16, 3, 3);
    }
}

function drawGarment(ctx, item) {
    const {name, color} = item; const variant = item.variant % 4;
    drawPart(ctx, name, color);
    if (!variant) return;
    const accent = ["", "#fff9e2", "#ffcd62", "#ff9cdc"][variant];
    ctx.fillStyle = accent;
    if (name === "帽子") {
        if (variant === 1) ctx.fillRect(5, 3, 14, 2);
        if (variant === 2) ctx.fillRect(10, 0, 4, 3);
        if (variant === 3) {
            ctx.fillRect(6, 0, 3, 4);
            ctx.fillRect(15, 0, 3, 4);
        }
        ctx.fillRect(7, 4, 2, 1);
    }
    if (name === "上衣") {
        if (variant === 1) {
            ctx.fillRect(6, 14, 12, 1);
            ctx.fillRect(7, 16, 10, 1);
        } else if (variant === 2) {
            ctx.fillRect(8, 12, 8, 2);
            ctx.fillRect(9, 14, 2, 4);
        } else {
            ctx.fillRect(10, 15, 5, 1);
            ctx.fillRect(12, 13, 1, 4);
        }
    }
    if (name === "裤子") {
        ctx.fillRect(7, 18, 10, 1);
        for (const x of [7, 13]) ctx.fillRect(x, 20, variant, 1);
    }
    if (name === "鞋子") {
        for (const x of [6, 13]) ctx.fillRect(x, 23, variant + 2, 1);
    }
    if (name === "手套") {
        for (const x of [4, 17]) ctx.fillRect(x, 16, variant, 1);
    }
}

function drawCharacter(ctx, left, top) {
    ctx.save();
    ctx.translate(left, top);
    ctx.fillStyle = "#452e43";
    ctx.fillRect(6, 4, 12, 7);
    ctx.fillRect(8, 3, 8, 2);
    ctx.fillStyle = "#ffca98";
    ctx.fillRect(7, 7, 10, 5);
    ctx.fillRect(11, 6, 5, 2);
    ctx.fillStyle = "#39293c";
    ctx.fillRect(9, 8, 1, 2);
    ctx.fillRect(14, 8, 1, 2);

    drawPart(ctx, "上衣", "#7658bb");
    drawPart(ctx, "裤子", "#494052");
    drawPart(ctx, "鞋子", "#38293c");
    drawPart(ctx, "手套", "#ffca98");
    for (const item of wearing) drawGarment(ctx, item);
    ctx.restore();
}


