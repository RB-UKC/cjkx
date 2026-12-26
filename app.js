const stocks = [
 {code:"CK001",name:"旗津國皇家金",price:152.80,change:3.20,pct:2.14,volume:84215,open:150.1,high:155.6,low:149.2},
 {code:"CK002",name:"子午線金控",price:88.40,change:1.15,pct:1.32,volume:52680,open:87.3,high:89.2,low:86.8},
 {code:"CK003",name:"旗津國皇家主權基金",price:126.50,change:-0.80,pct:-0.63,volume:128420,open:127.8,high:129.1,low:125.4},
 {code:"CK004",name:"矽津",price:74.20,change:2.60,pct:3.63,volume:96300,open:72.1,high:75.8,low:71.6},
 {code:"CK005",name:"沛英電",price:63.80,change:-1.25,pct:-1.92,volume:38210,open:65.2,high:65.5,low:62.9},
 {code:"CK006",name:"皇家郵政",price:48.60,change:0.35,pct:0.73,volume:61750,open:48.2,high:49.1,low:47.9}
];
let currentStock=stocks[0], side="buy", orders=[];
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const sign=n=>n>0?"+":"";
function stockRow(s,detail=false){return `<tr><td><button class="stock-link" data-stock="${s.code}">${s.code}<small>${s.name}</small></button></td>${detail?`<td>${s.name}</td>`:""}<td class="mono">${fmt(s.price)}</td><td class="${s.change>=0?"positive":"negative"} mono">${sign(s.change)}${fmt(s.change)}</td><td class="${s.pct>=0?"positive":"negative"} mono">${sign(s.pct)}${s.pct.toFixed(2)}%</td><td class="mono">${s.volume.toLocaleString()}</td><td><button class="text-btn" data-stock="${s.code}">詳情 →</button></td></tr>`}
function renderTables(){
 $("topStocks").innerHTML=stocks.slice(0,5).map(s=>stockRow(s)).join("");
 $("marketStocks").innerHTML=stocks.map(s=>stockRow(s,true)).join("");
 $("holdings").innerHTML=[["CK001",200,152.8,30560,640],["CK003",100,126.5,12650,-80],["CK004",1000,74.2,74200,2600]].map(r=>{const s=stocks.find(x=>x.code===r[0]);return `<tr><td>${r[0]}｜${s.name}</td><td>${r[1].toLocaleString()} 股</td><td>${fmt(r[2])}</td><td>${fmt(r[3])} UKD</td><td class="${r[4]>=0?"positive":"negative"}">${sign(r[4])}${fmt(r[4])} UKD</td></tr>`}).join("");
 $("tradeStock").innerHTML=stocks.map(s=>`<option value="${s.code}">${s.code}｜${s.name}</option>`).join("");
}
function showPage(name){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 const target=$("page-"+name);if(target)target.classList.add("active");
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
 const labels={overview:"市場總覽",market:"股票行情",stock:"股票詳細資訊",trade:"交易中心",portfolio:"我的資產",orders:"委託與成交",performance:"投資績效"};
 $("crumb").textContent=labels[name]||"市場總覽";
 if(name==="stock")drawCandles();
 if(name==="portfolio"||name==="orders") loadMemberData();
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
// Supabase Auth：僅處理會員身分驗證；資產及交易仍是展示資料，尚未接入資料庫。
const SUPABASE_URL = "https://bovgclvvgobgaqfrdegm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Bhk-9oHc-wVD9tK-UbNMuQ_zMd2R2qf";
let supabaseClient = null;
let authMode = "login";
let currentUser = null;

function setAuthMessage(message, isError=false){
 const el=$("authMessage"); el.textContent=message; el.classList.toggle("error",isError);
}
function openAuthModal(mode="login"){
 authMode=mode; setAuthMessage("");
 $("authBackdrop").classList.add("open"); $("authBackdrop").setAttribute("aria-hidden","false");
 renderAuthMode(); setTimeout(()=>$("authEmail").focus(),50);
}
function closeAuthModal(){ $("authBackdrop").classList.remove("open"); $("authBackdrop").setAttribute("aria-hidden","true"); }
function renderAuthMode(){
 const signup=authMode==="signup", reset=authMode==="reset", update=authMode==="update";
 $("authTitle").textContent=update?"設定新密碼":(reset?"重設密碼":(signup?"建立會員帳戶":"會員登入"));
 $("authSubtitle").textContent=update?"請設定新的會員密碼。":(reset?"輸入註冊時使用的電子郵件，我們會寄送密碼重設連結。":(signup?"建立 CJKX 會員，開始使用個人帳戶。":"登入旗津聯合王國證券交易所會員帳戶。"));
 $("showLogin").classList.toggle("selected",!signup&&!reset); $("showSignup").classList.toggle("selected",signup);
 $("showLogin").style.display=(reset||update)?"none":""; $("showSignup").style.display=(reset||update)?"none":"";
 $("passwordLabel").classList.toggle("hidden",reset); $("authPassword").required=!reset;
 $("confirmPasswordLabel").classList.toggle("hidden",!(signup||update)); $("authConfirmPassword").required=signup||update;
 $("forgotPassword").style.display=(!signup&&!reset&&!update)?"inline-block":"none";
 $("authSubmit").textContent=update?"更新密碼":(reset?"寄送重設連結":(signup?"建立帳戶":"登入"));
 $("authPassword").autocomplete=(signup||update)?"new-password":"current-password";
}
function updateUserUI(user){
 currentUser=user||null;
 const btn=$("loginBtn");
 if(user){ const email=user.email||"已登入會員"; btn.textContent=email+"　⌄"; btn.title="點擊查看會員選項"; }
 else {btn.textContent="訪客模式　⌄";btn.title="登入或註冊 CJKX 會員"; renderEmptyMemberData();}
}
function renderEmptyMemberData(){
 if($("portfolioMember")) $("portfolioMember").textContent="尚未登入";
 if($("totalAssets")) $("totalAssets").innerHTML='— <em>UKD</em>';
 if($("cashBalance")) $("cashBalance").textContent="— UKD";
 if($("stockValue")) $("stockValue").textContent="— UKD";
 if($("assetUpdated")) $("assetUpdated").textContent="登入後載入個人資產";
 if($("holdings")) $("holdings").innerHTML='<tr><td colspan="4" class="empty">請先登入會員。</td></tr>';
 if($("ordersList")) $("ordersList").innerHTML='<tr><td colspan="4" class="empty">請先登入會員。</td></tr>';
}
async function loadMemberData(){
 if(!supabaseClient||!currentUser){renderEmptyMemberData();return;}
 const uid=currentUser.id;
 try{
  const [accountRes,holdingRes,transactionRes]=await Promise.all([
   supabaseClient.from("accounts").select("balance,currency").eq("user_id",uid).maybeSingle(),
   supabaseClient.from("holdings").select("stock_code,quantity").eq("user_id",uid),
   supabaseClient.from("transactions").select("transaction_type,amount,description,created_at").eq("user_id",uid).order("created_at",{ascending:false}).limit(50)
  ]);
  for(const r of [accountRes,holdingRes,transactionRes]) if(r.error) throw r.error;
  const balance=Number(accountRes.data?.balance||0);
  const holdings=holdingRes.data||[];
  let marketValue=0;
  const holdingRows=holdings.map(h=>{
   const s=stocks.find(x=>x.code===h.stock_code); const qty=Number(h.quantity||0); const price=s?.price||0; const value=qty*price; marketValue+=value;
   return `<tr><td>${h.stock_code}${s?"｜"+s.name:""}</td><td>${qty.toLocaleString("en-US")} 股</td><td>${fmt(price)} UKD</td><td>${fmt(value)} UKD</td></tr>`;
  }).join("");
  $("portfolioMember").textContent=currentUser.email||"CJKX 會員";
  $("cashBalance").textContent=fmt(balance)+" UKD";
  $("stockValue").textContent=fmt(marketValue)+" UKD";
  $("totalAssets").innerHTML=fmt(balance+marketValue)+' <em>UKD</em>';
  $("assetUpdated").textContent="已連線至會員資料庫";
  $("holdings").innerHTML=holdingRows||'<tr><td colspan="4" class="empty">目前尚無股票持倉。</td></tr>';
  const tx=transactionRes.data||[];
  $("ordersList").innerHTML=tx.length?tx.map(t=>`<tr><td>${new Date(t.created_at).toLocaleString("zh-TW")}</td><td>${t.transaction_type||"—"}</td><td>${fmt(t.amount||0)} UKD</td><td>${t.description||"—"}</td></tr>`).join(""):'<tr><td colspan="4" class="empty">目前尚無交易或資金紀錄。</td></tr>';
 }catch(err){console.error("讀取會員資產失敗：",err);toast("會員已登入，但資產資料讀取失敗。請檢查資料表欄位或 RLS 設定。");}
}
async function initSupabaseAuth(){
 if(!window.supabase?.createClient){ toast("Supabase SDK 載入失敗，請重新整理頁面。"); return; }
 supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 const {data:{session},error}=await supabaseClient.auth.getSession();
 if(error) console.error("讀取登入狀態失敗：",error);
 updateUserUI(session?.user||null);
 if(session?.user) await loadMemberData();
 supabaseClient.auth.onAuthStateChange((event,newSession)=>{
  updateUserUI(newSession?.user||null);
  if(newSession?.user) setTimeout(()=>loadMemberData(),0);
  if(event==="PASSWORD_RECOVERY"){openAuthModal("update");setAuthMessage("請輸入新的密碼。");}
 });
}
$("loginBtn").addEventListener("click",()=>{
 if(currentUser){
  const choice=window.confirm(`目前登入：${currentUser.email}\n\n按「確定」登出；按「取消」關閉。`);
  if(choice) supabaseClient?.auth.signOut().then(({error})=>{if(error)toast("登出失敗，請稍後再試。");else toast("已安全登出。");});
 } else openAuthModal("login");
});
$("authClose").addEventListener("click",closeAuthModal);
$("authBackdrop").addEventListener("click",e=>{if(e.target===$("authBackdrop"))closeAuthModal();});
$("showLogin").addEventListener("click",()=>{authMode="login";setAuthMessage("");renderAuthMode();});
$("showSignup").addEventListener("click",()=>{authMode="signup";setAuthMessage("");renderAuthMode();});
$("forgotPassword").addEventListener("click",()=>{authMode="reset";setAuthMessage("");renderAuthMode();});
$("authForm").addEventListener("submit",async e=>{
 e.preventDefault(); if(!supabaseClient){setAuthMessage("連線尚未初始化，請重新整理頁面。",true);return;}
 const email=$("authEmail").value.trim(), password=$("authPassword").value, submit=$("authSubmit");
 submit.disabled=true; submit.textContent="處理中…"; setAuthMessage("");
 try{
  if(authMode==="signup"||authMode==="update"){
   if(password.length<8) throw new Error("密碼至少需要 8 個字元。");
   if(password!==$("authConfirmPassword").value) throw new Error("兩次輸入的密碼不一致。");
   if(authMode==="update"){const {error}=await supabaseClient.auth.updateUser({password});if(error)throw error;closeAuthModal();toast("密碼已更新。");return;}
   const {data,error}=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname}});
   if(error) throw error;
   if(data.session){closeAuthModal();toast("會員註冊成功，已登入 CJKX。");}
   else setAuthMessage("註冊資料已送出！請至電子郵件收件匣完成驗證，再回到 CJKX 登入。");
  } else if(authMode==="reset"){
   const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
   if(error) throw error; setAuthMessage("若此信箱已註冊，系統會寄送密碼重設信，請檢查收件匣及垃圾郵件。");
  } else {
   const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
   if(error) throw error; updateUserUI(data.user); closeAuthModal(); toast("登入成功，歡迎回到 CJKX。");
  }
 }catch(err){
  const msg=err?.message||"操作失敗，請稍後再試。";
  setAuthMessage(msg,true);
 }finally{submit.disabled=false;renderAuthMode();}
});
initSupabaseAuth().catch(err=>{console.error(err);toast("Supabase 初始化失敗，請檢查網路與專案設定。");});
$("today").textContent=new Date().toLocaleDateString("zh-TW",{year:"numeric",month:"long",day:"numeric"});
renderTables();renderBook();updateEstimate();renderOrders();
window.addEventListener("resize",()=>{if($("page-stock").classList.contains("active"))drawCandles()});
