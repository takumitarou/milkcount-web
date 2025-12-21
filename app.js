// ====== 保存キー ======
const KEY_HOUSES = "mc_houses_v1";
const KEY_NEXTID = "mc_nextid_v1";
const KEY_CALC = "mc_calc_v1";
const KEY_WB_ORDER = "mc_wb_order_v1";

// ====== ボタン定義 ======
const BUTTONS = [
  { key:"L1",   label:"1ℓ" },
  { key:"L15",  label:"1.5ℓ" },
  { key:"L2",   label:"2ℓ" },
  { key:"L25",  label:"2.5ℓ" },
  { key:"L3",   label:"3ℓ" },
  { key:"L35",  label:"3.5ℓ" },
  { key:"L4",   label:"4ℓ" },
  { key:"DE",   label:"デ" },
  { key:"HATSU",label:"初" },
  { key:"E",    label:"E" },
];

// ====== 初期ハウス（H1～H9） ======
function defaultHouses(){
  const arr = [];
  for(let i=1;i<=9;i++){
    arr.push(newHouseObj(i, `H${i}`));
  }
  localStorage.setItem(KEY_NEXTID, "10");
  return arr;
}
function newHouseObj(id, name){
  return { id, name, l2:0, l15:0, l1:0, de:0, hatsu:0, e:0 };
}

// ====== 読み書き ======
function loadHouses(){
  const s = localStorage.getItem(KEY_HOUSES);
  if(!s){
    const init = defaultHouses();
    saveHouses(init);
    return init;
  }
  try{
    const parsed = JSON.parse(s);
    if(Array.isArray(parsed) && parsed.length>0) return parsed;
  }catch(_){}
  const init = defaultHouses();
  saveHouses(init);
  return init;
}
function saveHouses(houses){
  localStorage.setItem(KEY_HOUSES, JSON.stringify(houses));
}
function nextId(){
  const n = parseInt(localStorage.getItem(KEY_NEXTID) || "1", 10);
  localStorage.setItem(KEY_NEXTID, String(n+1));
  return n;
}

function loadCalc(){
  const s = localStorage.getItem(KEY_CALC);
  if(!s) return { transition:"0", powder:"0", additive:"0" };
  try{
    const o = JSON.parse(s);
    return {
      transition: (o.transition ?? "0"),
      powder: (o.powder ?? "0"),
      additive: (o.additive ?? "0"),
    };
  }catch(_){
    return { transition:"0", powder:"0", additive:"0" };
  }
}
function saveCalc(obj){
  localStorage.setItem(KEY_CALC, JSON.stringify(obj));
}

function loadWBOrder(){
  const s = localStorage.getItem(KEY_WB_ORDER);
  if(!s) return [];
  try{
    const arr = JSON.parse(s);
    return Array.isArray(arr) ? arr : [];
  }catch(_){ return []; }
}
function saveWBOrder(ids){
  localStorage.setItem(KEY_WB_ORDER, JSON.stringify(ids));
}

// ====== 計算 ======
function milkLiters(h){
  // デ/初/Eは含めない
  return h.l2*2 + h.l15*1.5 + h.l1*1;
}
function fmt1(x){ return (Math.round(x*10)/10).toFixed(1); }
function fmt0or1(x){
  return (x % 1 === 0) ? String(x|0) : fmt1(x);
}
function calcRows(totalL, transitionL, powderPerL, additivePerL){
  const rows = [];
  let remaining = totalL;
  let idx = 1;
  while(remaining > 0.0001){
    const chunkTotal = Math.min(270, remaining);
    let transUsed = 0;
    if(idx === 1){
      transUsed = Math.min(transitionL, chunkTotal);
    }
    const milk = Math.max(0, chunkTotal - transUsed);
    const powderG = Math.round(milk * powderPerL);
    const additiveG = Math.round(milk * additivePerL);
    rows.push({ idx, transUsed, milk, powderG, additiveG });
    remaining -= chunkTotal;
    idx++;
  }
  return rows;
}

// ====== 音声（合成音声） ======
let speechReady = false;
// ====== 音声（自作音声ファイル優先） ======
const SOUND_MAP = {
  "1ℓ": "./sounds/1l.mp3",
  "1.5ℓ": "./sounds/1_5l.mp3",
  "2ℓ": "./sounds/2l.mp3",
  "2.5ℓ": "./sounds/2_5l.mp3",
  "3ℓ": "./sounds/3l.mp3",
  "3.5ℓ": "./sounds/3_5l.mp3",
  "4ℓ": "./sounds/4l.mp3",
  "デ": "./sounds/de.mp3",
  "初": "./sounds/hatsu.mp3",
  "E": "./sounds/e.mp3",
  "Test": "./sounds/test.wav",
};

const audioCache = new Map();

// できるだけ遅延を減らすため先読み
function preloadSounds(){
  Object.values(SOUND_MAP).forEach(url=>{
    if(audioCache.has(url)) return;
    const a = new Audio(url);
    a.preload = "auto";
    audioCache.set(url, a);
  });
}

function playSound(label){
  const url = SOUND_MAP[label];
  if(!url){
    // 音が無い場合は合成音声にフォールバック
    speakTTS(label);
    return;
  }

  // 同じ音を連打しても鳴るように、cloneして再生（重なってもOK）
  const base = audioCache.get(url) || new Audio(url);
  audioCache.set(url, base);

  const a = base.cloneNode(true);
  a.volume = 1.0;
  a.play().catch(()=>{
    // iOS等で失敗した場合の保険
    speakTTS(label);
  });
}

function speakTTS(text){
  try{
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }catch(_){}
}

function voiceTest(){
  // 音声が鳴るか確認（自作音声があればそれ優先）
  playSound("Test");
}

// ====== 画面制御 ======
const tabHome = document.getElementById("tabHome");
const tabWhiteboard = document.getElementById("tabWhiteboard");
const viewHome = document.getElementById("viewHome");
const viewCount = document.getElementById("viewCount");
const viewWB = document.getElementById("viewWhiteboard");

function showView(name){
  viewHome.classList.toggle("hidden", name!=="home");
  viewCount.classList.toggle("hidden", name!=="count");
  viewWB.classList.toggle("hidden", name!=="wb");

  tabHome.classList.toggle("active", name==="home");
  tabWhiteboard.classList.toggle("active", name==="wb");
}

tabHome.onclick = ()=> { showView("home"); renderAll(); };
tabWhiteboard.onclick = ()=> { showView("wb"); renderAll(); };

// ====== 状態 ======
let houses = loadHouses();
let selectedHouseId = null;

// ====== HOME: ハウス一覧 ======
const houseList = document.getElementById("houseList");
const homeTotalMilk = document.getElementById("homeTotalMilk");

function renderHouseList(){
  houseList.innerHTML = "";
  houses.forEach(h=>{
    const row = document.createElement("div");
    row.className = "houseRow";

    const main = document.createElement("div");
    main.className = "houseMain";
    const name = document.createElement("div");
    name.className = "houseName";
    name.textContent = h.name;
    const milk = document.createElement("div");
    milk.className = "houseMilk";
    milk.textContent = `${fmt1(milkLiters(h))}ℓ`;
    main.appendChild(name);
    main.appendChild(milk);

    main.style.cursor = "pointer";
    main.onclick = ()=>{
      selectedHouseId = h.id;
      showView("count");
      renderAll();
    };

    const btns = document.createElement("div");
    btns.className = "houseBtns";
    btns.appendChild(pillBtn("名前変更", ()=>{
      const v = prompt("新しいハウス名", h.name);
      if(v && v.trim()){
        h.name = v.trim();
        saveHouses(houses);
        renderAll();
      }
    }));
    btns.appendChild(pillBtn("個別リセット", ()=>{
      if(confirm(`${h.name} のカウントをリセットします。よろしいですか？`)){
        h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0;
        saveHouses(houses);
        renderAll();
      }
    }));
    btns.appendChild(pillBtn("削除", ()=>{
      if(confirm(`${h.name} を削除します。よろしいですか？`)){
        houses = houses.filter(x=>x.id!==h.id);
        saveHouses(houses);
        // 書き写しの並びも存在しないIDを除去
        const order = loadWBOrder().filter(id => houses.some(hh=>hh.id===id));
        saveWBOrder(order);
        renderAll();
      }
    }, true));

    row.appendChild(main);
    row.appendChild(btns);
    houseList.appendChild(row);
  });
}

function pillBtn(text, onClick, danger=false){
  const b = document.createElement("button");
  b.className = "pill" + (danger ? " danger":"");
  b.textContent = text;
  b.onclick = (e)=>{ e.stopPropagation(); onClick(); };
  if(danger){
    b.style.borderColor = "#c00";
    b.style.color = "#c00";
  }
  return b;
}

function renderTotalMilk(){
  const total = houses.reduce((sum,h)=>sum+milkLiters(h), 0);
  homeTotalMilk.textContent = `${fmt1(total)}ℓ`;
  document.getElementById("calcTotalMilk").textContent = fmt1(total);
  document.getElementById("wbTotalMilk").textContent = `${fmt1(total)}ℓ`;
}

// ====== 計算フォーム（入力できない問題の修正版） ======
const inpTransition = document.getElementById("inpTransition");
const inpPowder = document.getElementById("inpPowder");
const inpAdditive = document.getElementById("inpAdditive");
const calcResult = document.getElementById("calcResult");

let calcInitialized = false;

// 初回だけ localStorage → 入力欄へ反映
function initCalcInputsOnce(){
  if(calcInitialized) return;
  const c = loadCalc();
  inpTransition.value = c.transition ?? "0";
  inpPowder.value = c.powder ?? "0";
  inpAdditive.value = c.additive ?? "0";
  calcInitialized = true;
}

// 入力欄の「現在値」を使って計算＆表示＆保存
function updateCalcFromInputs(){
  const total = houses.reduce((sum,h)=>sum+milkLiters(h), 0);

  const transitionL = parseFloat(inpTransition.value || "0") || 0;
  const powderPerL  = parseFloat(inpPowder.value || "0") || 0;
  const additivePerL= parseFloat(inpAdditive.value || "0") || 0;

  const rows = calcRows(total, transitionL, powderPerL, additivePerL);

  if(rows.length===0){
    calcResult.textContent = "";
  }else{
    const lines = rows.map(r=>{
      const head = (r.idx===1 && r.transUsed>0)
        ? `${r.idx}: 移行乳${fmt0or1(r.transUsed)}ℓ、ミルク${fmt0or1(r.milk)}ℓ`
        : `${r.idx}: ミルク${fmt0or1(r.milk)}ℓ`;
      return `${head}、粉${r.powderG}g、添加剤${r.additiveG}g`;
    });
    calcResult.textContent = lines.join("\n");
  }

  // 入力値を保持
  saveCalc({
    transition: inpTransition.value || "0",
    powder: inpPowder.value || "0",
    additive: inpAdditive.value || "0"
  });
}

// 入力イベント：上書きしない（計算更新だけ）
[inpTransition, inpPowder, inpAdditive].forEach(el=>{
  el.addEventListener("input", ()=>{
    updateCalcFromInputs();
  });
});


[inpTransition, inpPowder, inpAdditive].forEach(el=>{
  el.addEventListener("input", ()=>renderCalc());
});

// ====== COUNT画面 ======
const btnBackHome = document.getElementById("btnBackHome");
const btnResetHouse = document.getElementById("btnResetHouse");
const countTitle = document.getElementById("countTitle");
const countMilk = document.getElementById("countMilk");
const countLines = document.getElementById("countLines");
const chkSubtract = document.getElementById("chkSubtract");
const btnGrid = document.getElementById("btnGrid");

btnBackHome.onclick = ()=>{
  showView("home");
  renderAll();
};

btnResetHouse.onclick = ()=>{
  const h = houses.find(x=>x.id===selectedHouseId);
  if(!h) return;
  if(confirm(`${h.name} のカウントをリセットします。よろしいですか？`)){
    h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0;
    saveHouses(houses);
    renderAll();
  }
};

function renderCount(){
  const h = houses.find(x=>x.id===selectedHouseId);
  if(!h){
    // 何らかで消えた時
    showView("home");
    return;
  }
  countTitle.textContent = `${h.name} のカウント`;
  countMilk.textContent = `${fmt1(milkLiters(h))}ℓ`;

  // 値表示（色分け：デ/初/E）
  const lines = [
    {k:"2ℓ", v:h.l2, cls:""},
    {k:"1.5ℓ", v:h.l15, cls:""},
    {k:"1ℓ", v:h.l1, cls:""},
    {k:"デ", v:h.de, cls:"de"},
    {k:"初", v:h.hatsu, cls:"hatsu"},
    {k:"E", v:h.e, cls:"e"},
  ];
  countLines.innerHTML = "";
  lines.forEach(x=>{
    const d = document.createElement("div");
    d.className = "countLine";
    const k = document.createElement("div");
    k.className = "countKey";
    k.textContent = x.k;
    const v = document.createElement("div");
    v.className = "countVal " + x.cls;
    v.textContent = String(x.v);
    d.appendChild(k);
    d.appendChild(v);
    countLines.appendChild(d);
  });

  // ボタングリッド
  btnGrid.innerHTML = "";
  BUTTONS.forEach(b=>{
    const btn = document.createElement("button");
    btn.textContent = b.label;
    btn.onclick = ()=>{
      applyButton(h, b.key, chkSubtract.checked);
      saveHouses(houses);
      renderAll();
      playSound(b.label);
    };
    btnGrid.appendChild(btn);
  });
}

function clamp0(n){ return Math.max(0, n); }

function applyButton(h, key, subtract){
  const s = subtract ? -1 : 1;
  const add = (field, delta)=>{
    h[field] = clamp0((h[field]||0) + delta);
  };

  switch(key){
    case "L1":  add("l1", 1*s); break;
    case "L15": add("l15",1*s); break;
    case "L2":  add("l2", 1*s); break;

    case "L25": // 1 + 1.5
      add("l1", 1*s);
      add("l15",1*s);
      break;

    case "L3": // 1.5 x2
      add("l15",2*s);
      break;

    case "L35": // 1.5 + 2
      add("l15",1*s);
      add("l2", 1*s);
      break;

    case "L4": // 2 x2
      add("l2", 2*s);
      break;

    case "DE":    add("de",   1*s); break;
    case "HATSU": add("hatsu",1*s); break;
    case "E":     add("e",    1*s); break;
  }
}

// ====== WHITEBOARD（表形式 + 列並び保存） ======
const wbCols = document.getElementById("wbCols");
const btnWBResetOrder = document.getElementById("btnWBResetOrder");

btnWBResetOrder.onclick = ()=>{
  if(confirm("書き写し画面の並び順を初期に戻します。よろしいですか？")){
    localStorage.removeItem(KEY_WB_ORDER);
    renderAll();
  }
};

function renderWhiteboard(){
  // 書き写し画面専用の並び（保存済みがあればそれを使用）
  const order = loadWBOrder();
  const byId = new Map(houses.map(h=>[h.id,h]));
  let list = [];

  if(order.length>0){
    list = order.map(id=>byId.get(id)).filter(Boolean);
    // 新しく追加されたハウスは末尾に
    houses.forEach(h=>{ if(!order.includes(h.id)) list.push(h); });
  }else{
    list = [...houses];
  }

  // 表の列を描画
  wbCols.innerHTML = "";
  list.forEach((h, idx)=>{
    const col = document.createElement("div");
    col.className = "wbCol";

    const head = document.createElement("div");
    head.className = "wbHeadRow";

    const name = document.createElement("div");
    name.style.fontWeight = "900";
    name.style.fontSize = "18px";
    name.textContent = h.name;

    const move = document.createElement("div");
    move.className = "wbMoveBtns";

    const left = document.createElement("button");
    left.textContent = "←";
    left.disabled = idx===0;
    left.onclick = ()=>{
      const arr = list.map(x=>x.id);
      [arr[idx-1], arr[idx]] = [arr[idx], arr[idx-1]];
      saveWBOrder(arr);
      renderAll();
    };

    const right = document.createElement("button");
    right.textContent = "→";
    right.disabled = idx===list.length-1;
    right.onclick = ()=>{
      const arr = list.map(x=>x.id);
      [arr[idx], arr[idx+1]] = [arr[idx+1], arr[idx]];
      saveWBOrder(arr);
      renderAll();
    };

    move.appendChild(left);
    move.appendChild(right);

    head.appendChild(name);
    head.appendChild(move);

    col.appendChild(head);

    const addCell = (text, cls="")=>{
      const c = document.createElement("div");
      c.className = "wbCell center " + cls;
      c.textContent = text;
      col.appendChild(c);
    };

    addCell(String(h.l2));
    addCell(String(h.l15));
    addCell(String(h.l1));
    addCell(String(h.de), "de");
    addCell(String(h.hatsu), "hatsu");
    addCell(String(h.e), "e");

    const div = document.createElement("div");
    div.className = "wbDivider";
    col.appendChild(div);

    addCell(fmt0or1(milkLiters(h)));

    wbCols.appendChild(col);
  });

  // 並び保存（初回も保存しておくと次回の復元が安定）
  saveWBOrder(list.map(h=>h.id));
}

// ====== HOMEのボタン ======
document.getElementById("btnResetAll").onclick = ()=>{
  if(confirm("すべてのハウスのカウントをリセットします。よろしいですか？")){
    houses.forEach(h=>{
      h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0;
    });
    saveHouses(houses);
    renderAll();
  }
};

document.getElementById("btnAddHouse").onclick = ()=>{
  const name = prompt("ハウス名（例: H10）");
  if(!name || !name.trim()) return;
  const id = nextId();
  houses.push(newHouseObj(id, name.trim()));
  saveHouses(houses);
  renderAll();
};

document.getElementById("btnVoiceTest").onclick = ()=>voiceTest();

// ====== 全体描画 ======
function renderAll(){
    preloadSounds();
  // 最新取得（他画面での変更反映）
  houses = loadHouses();

  renderTotalMilk();
  renderHouseList();
  initCalcInputsOnce();
updateCalcFromInputs();


  if(!viewCount.classList.contains("hidden")){
    renderCount();
  }
  if(!viewWB.classList.contains("hidden")){
    renderWhiteboard();
  }
}

// サービスワーカー（PWAっぽくする）
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

// 初回
showView("home");
renderAll();
