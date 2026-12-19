// 时间与天气独立运行。下拉菜单可以单独固定其中一项。
const periods=["清晨","上午","下午","深夜"];
const weathers=["晴天","阴天","大风天","下雨天","雷雨天","下雪天"];
const lights=["冷白光","暖黄光","关灯"];
let roomLight="暖黄光";
const periodSelect=document.querySelector("#period");
const weatherSelect=document.querySelector("#weather");
const lightState=document.querySelector("#lightState");
const landscape=document.createElement("canvas");
landscape.width=400;
landscape.height=240;
const viewPen=landscape.getContext("2d");
const startTime=Date.now();
let period=0, weather=Math.floor(Math.random()*6), lastMinute=0;

function setupSelect(select,names) {
    select.add(new Option("自动","auto"));
    names.forEach((name,index)=>select.add(new Option(name,index)));
    select.onchange=()=>{
        select.blur();
        updateEnvironment();
    };
}
setupSelect(periodSelect,periods);
setupSelect(weatherSelect,weathers);

function drawSky(block,t) {
    const dark=period===3;
    const cloudy=[1,3,4,5].includes(weather);
    const sky=["#f5af98","#80d2eb","#ffbd76","#172448"][period];
    const horizon=["#ffe2b3","#c6efed","#ffdf95","#625685"][period];
    block(0,0,400,240,sky);
    block(0,78,400,70,horizon);
    if (!cloudy) {
        if (dark) {
            for(let i=1;i<48;i++) block(i*79%400,i*i*3%88,2,2,"#fff5c8");
            block(296,29,28,28,"#fff9cb");
            block(304,25,22,23,sky);
        } else {
            const sx=[124,190,317][period], sy=[61,20,47][period];
            block(sx,sy,28,28,"#fff5b2");
            block(sx+4,sy-4,20,36,"#fff5b2");
        }
    } else block(0,0,400,145,dark?"#303958":"#92a6bc");
    for(let i=0;i<(cloudy?16:4);i++) {
        const x=(i*137+Math.floor(t*(weather===2?48:3)))%520-90;
        const y=25+i*23%65;
        const color=dark?"#485576":cloudy?(i%2?"#b1bfce":"#ccd3dd"):"#fff6dd";
        block(x,y,78,8,color);
        block(x+14,y-7,46,8,color);
        block(x+25,y-12,22,6,color);
    }
}

function drawWeather(block,t) {
    block(0,90,400,150,["#ed8f8833","#ffffff00","#ff993e33","#101735a8"][period]);
    block(0,0,400,240,["#00000000","#36445648","#42697922","#24365866","#131c46a0","#dae9fa44"][weather]);
    if (weather===2) {
        for(let i=0;i<24;i++) {
            const x=(i*103+Math.floor(t*135))%460-40;
            const y=Math.floor(44+i*67%165+8*Math.sin(t*4+i));
            block(x,y,24,1,"#fff8ceaa");
            block(x+24,y-2,6,3,i%2?"#ffba4c":"#9ed15c");
        }
    }
    if (weather===3 || weather===4) {
        if (weather===4 && t%7<0.55) {
            for(let i=0;i<26;i++) block(250-i*2+(i>=13?16:0),10+i*4,5,5,"#fff7bb");
        }
        for(let i=0;i<115;i++) {
            const y=(i*71+Math.floor(t*196))%250;
            const x=(i*131+500-Math.floor(y/4))%400;
            block(x,y,1,5,"#d5f4ff");
            block(x-1,y+5,1,5,"#c2def7");
        }
    }
    if (weather===5) {
        for(let i=0;i<120;i++) {
            const x=Math.floor(i*97%400+7*Math.sin(t*1.5+i));
            block(x,(i*53+Math.floor(t*(20+i%18)))%240,2+i%3,2+i%3,"#fff");
        }
    }
}

function illuminate(p) {
    const off=roomLight==="关灯";
    const shade=[0.12,0,0.07,0.32][period]+[0,0.08,0.03,0.12,0.18,0.04][weather]+(curtains?0.12:0);
    p.save();
    // 玻璃外的景物不受室内灯色影响。
    p.beginPath();
    p.rect(0,-24,400,300);
    if (currentRoom===bedroom && !curtains) p.rect(248,12,78,53);
    p.clip("evenodd");
    p.fillStyle="rgba(14,19,51,"+(off ? Math.min(0.77,0.34+shade) : shade*0.36)+")";
    p.fillRect(0,-24,400,300);
    if (!off) {
        p.fillStyle=roomLight==="暖黄光"?"#ffb13028":"#c2eaff55";
        p.fillRect(0,-24,400,300);
    }
    p.restore();
    if (currentRoom!==bedroom) return;
    // 门边开关
    p.fillStyle="#573c42"; p.fillRect(183,30,10,14);
    p.fillStyle="#fff5d3"; p.fillRect(184,31,8,12);
    p.fillStyle=off?"#584e62":roomLight==="暖黄光"?"#ffa623":"#6cc4f5";
    p.fillRect(186,off?37:33,4,5);
    if (lightState.textContent!=="主灯 · "+roomLight) lightState.textContent="主灯 · "+roomLight;
}

function updateEnvironment(now=Date.now()) {
    const seconds=(now-startTime)/1000;
    const minute=Math.floor(seconds/60);
    period=periodSelect.value==="auto" ? Math.floor(minute/2)%4 : Number(periodSelect.value);
    if (weatherSelect.value!=="auto") weather=Number(weatherSelect.value);
    else if (minute!==lastMinute) weather=(weather+1+Math.floor(Math.random()*5))%6;
    lastMinute=minute;
    const timeLabel="自动 · "+periods[period];
    const weatherLabel="随机 · "+weathers[weather];
    if (periodSelect.options[0].text!==timeLabel) periodSelect.options[0].text=timeLabel;
    if (weatherSelect.options[0].text!==weatherLabel) weatherSelect.options[0].text=weatherLabel;
    drawLandscape(viewPen,seconds);
    drawScene();
}
window.addEventListener("load",()=>{
    updateEnvironment();
    setInterval(()=>{if (!document.hidden) updateEnvironment()},100);
});



