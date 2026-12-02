const stocks = [
 {code:"CK001",name:"旗津國際控股",price:128.50,change:4.50,pct:3.63,volume:84215,open:125,high:132.8,low:121.2},
 {code:"CK002",name:"海峽能源",price:84.20,change:-1.60,pct:-1.86,volume:52680,open:86.1,high:87.2,low:82.5},
 {code:"CK003",name:"皇家航運",price:216.80,change:12.50,pct:6.12,volume:128420,open:205,high:220,low:202.5},
 {code:"CK004",name:"子午線金融",price:56.73,change:.47,pct:.84,volume:96300,open:56.2,high:57.8,low:55.6},
 {code:"CK005",name:"南島生技",price:42.15,change:-.85,pct:-1.98,volume:38210,open:43,high:43.5,low:41.8},
 {code:"CK006",name:"王國電信",price:102.40,change:1.2,pct:1.19,volume:61750,open:101.2,high:103.6,low:100.5},
 {code:"CK007",name:"旗津建設",price:73.80,change:0,pct:0,volume:21450,open:73.8,high:74.2,low:73.1},
 {code:"CK008",name:"白沙文化",price:31.60,change:.9,pct:2.93,volume:18320,open:30.7,high:32.1,low:30.2}
];
let currentStock=stocks[0], side="buy", orders=[];
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const sign=n=>n>0?"+":"";
function stockRow(s,detail=false){return `<tr><td><button class="stock-link" data-stock="${s.code}">${s.code}<small>${s.name}</small></button></td>${detail?`<td>${s.name}</td>`:""}<td class="mono">${fmt(s.price)}</td><td class="${s.change>=0?"positive":"negative"} mono">${sign(s.change)}${fmt(s.change)}</td><td class="${s.pct>=0?"positive":"negative"} mono">${sign(s.pct)}${s.pct.toFixed(2)}%</td><td class="mono">${s.volume.toLocaleString()}</td><td><button class="text-btn" data-stock="${s.code}">詳情 →</button></td></tr>`}
function renderTables(){
 $("topStocks").innerHTML=stocks.slice(0,5).map(s=>stockRow(s)).join("");
 $("marketStocks").innerHTML=stocks.map(s=>stockRow(s,true)).join("");
 $("holdings").innerHTML=[["CK001",200,128.5,25700,1250],["CK003",100,216.8,21680,1680],["CK004",1000,56.73,56730,-270]].map(r=>`<tr><td>${r[0]}</td><td>${r[1].toLocaleString()} 股</td><td>${fmt(r[2])}</td><td>${fmt(r[3])} UKD</td><td class="${r[4]>=0?"positive":"negative"}">${sign(r[4])}${fmt(r[4])} UKD</td></tr>`).join("");
 $("tradeStock").innerHTML=stocks.map(s=>`<option value="${s.code}">${s.code}｜${s.name}</option>`).join("");
}
function showPage(name){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 const target=$("page-"+name);if(target)target.classList.add("active");
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
 const labels={overview:"市場總覽",market:"股票行情",stock:"股票詳細資訊",trade:"交易中心",portfolio:"我的資產",orders:"委託與成交",performance:"投資績效"};
 $("crumb").textContent=labels[name]||"市場總覽";
 if(name==="stock")drawCandles();
 window.scrollTo({top:0,behavior:"smooth"});
}
function openStock(code){currentStock=stocks.find(s=>s.code===code)||stocks[0];$("stockCode").textContent=currentStock.code;$("stockName").textContent=currentStock.name;$("stockPrice").textContent=fmt(currentStock.price);$("stockChange").textContent=`${currentStock.pct>=0?"▲":"▼"} ${Math.abs(currentStock.pct).toFixed(2)}%`;$("stockChange").className=currentStock.pct>=0?"positive":"negative";$("openPrice").textContent=fmt(currentStock.open);$("highPrice").textContent=fmt(currentStock.high);$("lowPrice").textContent=fmt(currentStock.low);$("stockVolume").textContent=currentStock.volume.toLocaleString()+" 股";renderBook();showPage("stock")}
function renderBook(){const bid=[128.4,128.3,128.2,128.1,128],ask=[128.5,128.6,128.7,128.8,128.9],bq=[1200,2350,1800,3100,4250],aq=[980,1680,2100,2500,3600];$("orderBook").innerHTML=bid.map((p,i)=>`<div class="book-row"><span>${bq[i].toLocaleString()}</span><span class="bid">${p.toFixed(2)}</span><span class="ask">${ask[i].toFixed(2)}</span><span>${aq[i].toLocaleString()}</span></div>`).join("")}
function drawCandles(){const c=$("candles");if(!c)return;const rect=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;c.width=rect.width*dpr;c.height=310*dpr;const ctx=c.getContext("2d");ctx.scale(dpr,dpr);const w=rect.width,h=310;ctx.clearRect(0,0,w,h);ctx.strokeStyle="#223044";ctx.lineWidth=1;ctx.fillStyle="#718198";ctx.font="10px DM Mono";for(let i=0;i<5;i++){let y=15+i*62;ctx.beginPath();ctx.moveTo(36,y);ctx.lineTo(w-8,y);ctx.stroke();ctx.fillText((140-i*5).toFixed(0),3,y-4)}let seed=19,rand=()=>{seed=(seed*9301+49297)%233280;return seed/233280};let prev=124;const n=Math.max(24,Math.floor((w-65)/13)),step=(w-60)/n;for(let i=0;i<n;i++){let open=prev,close=open+(rand()-.46)*8,high=Math.max(open,close)+rand()*3,low=Math.min(open,close)-rand()*3;let y=v=>h-20-(v-100)*5.2;let x=43+i*step;ctx.strokeStyle=close>=open?"#36c7a1":"#f06c79";ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(x+step/2,y(high));ctx.lineTo(x+step/2,y(low));ctx.stroke();ctx.fillRect(x+2,Math.min(y(open),y(close)),Math.max(3,step-4),Math.max(2,Math.abs(y(open)-y(close))));prev=close}}
function updateEstimate(){let p=Number($("tradePrice").value)||0,q=Number($("tradeQty").value)||0;$("estimate").textContent=fmt(p*q)+" UKD"}
function renderOrders(){$("ordersList").innerHTML=orders.length?orders.map(o=>`<tr><td>${o.time}</td><td>${o.code}</td><td class="${o.side==="買進"?"positive":"negative"}">${o.side}</td><td class="mono">${fmt(o.price)} UKD</td><td>${o.qty} 股</td><td><span class="tag">模擬委託</span></td></tr>`).join(""):`<tr><td colspan="6" class="empty">目前沒有示範委託紀錄。</td></tr>`}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
document.addEventListener("click",e=>{const nav=e.target.closest("[data-page]");if(nav){e.preventDefault();showPage(nav.dataset.page)}const go=e.target.closest("[data-goto]");if(go)showPage(go.dataset.goto);const st=e.target.closest("[data-stock]");if(st)openStock(st.dataset.stock)});
$("stockSearch").addEventListener("input",e=>{const q=e.target.value.toLowerCase();$("marketStocks").innerHTML=stocks.filter(s=>(s.code+s.name).toLowerCase().includes(q)).map(s=>stockRow(s,true)).join("")});
document.querySelectorAll("[data-side]").forEach(b=>b.addEventListener("click",()=>{side=b.dataset.side;document.querySelectorAll("[data-side]").forEach(x=>x.classList.toggle("selected",x===b));$("submitOrder").textContent=side==="buy"?"提交買進委託":"提交賣出委託"}));
$("tradePrice").addEventListener("input",updateEstimate);$("tradeQty").addEventListener("input",updateEstimate);
$("tradeStock").addEventListener("change",e=>{const s=stocks.find(x=>x.code===e.target.value);$("tradePrice").value=s.price;updateEstimate()});
$("submitOrder").addEventListener("click",()=>{const qty=Number($("tradeQty").value),price=Number($("tradePrice").value),code=$("tradeStock").value;if(!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<=0){toast("請輸入有效的價格與股數。");return}orders.unshift({time:new Date().toLocaleString("zh-TW"),code,side:side==="buy"?"買進":"賣出",price,qty});renderOrders();toast("已建立本機示範委託，尚未真正成交。")});
$("loginBtn").addEventListener("click",()=>toast("會員登入功能將於下一階段連接 Supabase。"));
$("today").textContent=new Date().toLocaleDateString("zh-TW",{year:"numeric",month:"long",day:"numeric"});
renderTables();renderBook();updateEstimate();renderOrders();
window.addEventListener("resize",()=>{if($("page-stock").classList.contains("active"))drawCandles()});
