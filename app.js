// ====== 保存キー ======
const KEY_HOUSES = "mc_houses_v1";
const KEY_NEXTID = "mc_nextid_v1";
const KEY_CALC = "mc_calc_v1";
const KEY_WB_ORDER = "mc_wb_order_v1";
const KEY_BTNSET = "mc_btnset_v1";
const KEY_WB_ROW_ORDER = "mc_wb_row_order_v1";

// ====== ボタン定義 ======
const BUTTONS = [
  { key:"L1",   label:"1ℓ",  mandatory:true },
  { key:"L15",  label:"1.5ℓ",mandatory:true },
  { key:"L2",   label:"2ℓ",  mandatory:true },

  { key:"L25",  label:"2.5ℓ" },
  { key:"L3",   label:"3ℓ" },
  { key:"L35",  label:"3.5ℓ" },
  { key:"L4",   label:"4ℓ" },

  { key:"L45",  label:"4.5ℓ" },
  { key:"L5",   label:"5ℓ" },
  { key:"L55",  label:"5.5ℓ" },
  { key:"L6",   label:"6ℓ" },
  { key:"L65",  label:"6.5ℓ" },
  { key:"L7",   label:"7ℓ" },
  { key:"L75",  label:"7.5ℓ" },
  { key:"L8",   label:"8ℓ" },

  { key:"DE",   label:"デ" },
  { key:"HATSU",label:"初" },
  { key:"E",    label:"E" },

  { key:"SECOND", label:"2回目" },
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
  return { id, name, l2:0, l15:0, l1:0, de:0, hatsu:0, e:0, second:0 };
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
    if(Array.isArray(parsed) && parsed.length>0){
      parsed.forEach(h=>{
        if(typeof h.second !== "number") h.second = 0;
        if(typeof h.l2 !== "number") h.l2 = 0;
        if(typeof h.l15 !== "number") h.l15 = 0;
        if(typeof h.l1 !== "number") h.l1 = 0;
        if(typeof h.de !== "number") h.de = 0;
        if(typeof h.hatsu !== "number") h.hatsu = 0;
        if(typeof h.e !== "number") h.e = 0;
      });
      return parsed;
    }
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

// ====== 書き写し画面の行（並び替え可能な行のみ。H名・総本数・乳量は固定） ======
const WB_ROWS = [
  { key:"l2",     label:"2ℓ",   cls:"" },
  { key:"l15",    label:"1.5ℓ", cls:"" },
  { key:"l1",     label:"1ℓ",   cls:"" },
  { key:"de",     label:"デ",   cls:"de" },
  { key:"hatsu",  label:"初",   cls:"hatsu" },
  { key:"e",      label:"E",    cls:"e" },
  { key:"second", label:"2回目", cls:"" },
];
function loadWBRowOrder(){
  const valid = WB_ROWS.map(r=>r.key);
  let arr = [];
  try{
    const parsed = JSON.parse(localStorage.getItem(KEY_WB_ROW_ORDER) || "[]");
    if(Array.isArray(parsed)) arr = parsed.filter(k=>valid.includes(k));
  }catch(_){}
  arr = [...new Set(arr)];
  valid.forEach(k=>{ if(!arr.includes(k)) arr.push(k); });
  return arr;
}
function saveWBRowOrder(keys){
  localStorage.setItem(KEY_WB_ROW_ORDER, JSON.stringify(keys));
}

// ====== ボタン設定 ======
function defaultBtnSet(){
  const o = {};
  BUTTONS.forEach(b=>{
    o[b.key] = true;
    if(b.mandatory) o[b.key] = true;
  });
  return o;
}
function loadBtnSet(){
  const s = localStorage.getItem(KEY_BTNSET);
  if(!s){
    const init = defaultBtnSet();
    saveBtnSet(init);
    return init;
  }
  try{
    const o = JSON.parse(s) || {};
    BUTTONS.forEach(b=>{
      if(b.mandatory) o[b.key] = true;
      if(typeof o[b.key] !== "boolean") o[b.key] = true;
    });
    return o;
  }catch(_){
    const init = defaultBtnSet();
    saveBtnSet(init);
    return init;
  }
}
function saveBtnSet(o){
  BUTTONS.forEach(b=>{ if(b.mandatory) o[b.key] = true; });
  localStorage.setItem(KEY_BTNSET, JSON.stringify(o));
}

// ====== 計算 ======
function milkLiters(h){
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

// ====== 音声 ======
const SOUND_MAP = {
  "1ℓ": "./sounds/1l.mp3",
  "1.5ℓ": "./sounds/1_5l.mp3",
  "2ℓ": "./sounds/2l.mp3",
  "2.5ℓ": "./sounds/2_5l.mp3",
  "3ℓ": "./sounds/3l.mp3",
  "3.5ℓ": "./sounds/3_5l.mp3",
  "4ℓ": "./sounds/4l.mp3",
  "4.5ℓ": "./sounds/4_5l.mp3",
  "5ℓ": "./sounds/5l.mp3",
  "5.5ℓ": "./sounds/5_5l.mp3",
  "6ℓ": "./sounds/6l.mp3",
  "6.5ℓ": "./sounds/6_5l.mp3",
  "7ℓ": "./sounds/7l.mp3",
  "7.5ℓ": "./sounds/7_5l.mp3",
  "8ℓ": "./sounds/8l.mp3",

  "デ": "./sounds/de.mp3",
  "初": "./sounds/hatsu.mp3",
  "E": "./sounds/e.mp3",

  "2回目": "./sounds/second.mp3",
  "Test": "./sounds/test.wav",
};

const audioCache = new Map();
function preloadSounds(){
  Object.values(SOUND_MAP).forEach(url=>{
    if(audioCache.has(url)) return;
    const a = new Audio(url);
    a.preload = "auto";
    audioCache.set(url, a);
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
function playSound(label){
  const url = SOUND_MAP[label];
  if(!url){ speakTTS(label); return; }

  const base = audioCache.get(url) || new Audio(url);
  audioCache.set(url, base);

  const a = base.cloneNode(true);
  a.volume = 1.0;
  a.play().catch(()=> speakTTS(label));
}
function voiceTest(){ playSound("Test"); }

// ====== 確認・入力ダイアログ ======
// window.confirm() / prompt() はブラウザや埋め込み環境によっては表示されず
// 即キャンセル扱いになるため、ページ内のダイアログを使う。
// withInput=false: OK→true / キャンセル→false
// withInput=true : OK→入力文字列 / キャンセル→null
function openModal(message, { withInput=false, defaultValue="", okDanger=false }={}){
  return new Promise(resolve=>{
    const overlay = document.createElement("div");
    overlay.className = "modalOverlay";

    const box = document.createElement("div");
    box.className = "modalBox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");

    const msg = document.createElement("div");
    msg.className = "modalMsg";
    msg.textContent = message;
    box.appendChild(msg);

    let input = null;
    if(withInput){
      input = document.createElement("input");
      input.type = "text";
      input.className = "modalInput";
      input.value = defaultValue;
      box.appendChild(input);
    }

    const btns = document.createElement("div");
    btns.className = "modalBtns";
    const cancel = document.createElement("button");
    cancel.textContent = "キャンセル";
    const ok = document.createElement("button");
    ok.textContent = "OK";
    if(okDanger) ok.className = "danger";

    const close = (result)=>{ overlay.remove(); resolve(result); };
    const cancelResult = withInput ? null : false;
    cancel.onclick = ()=> close(cancelResult);
    ok.onclick = ()=> close(withInput ? input.value : true);
    overlay.onclick = (e)=>{ if(e.target===overlay) close(cancelResult); };
    if(input){
      input.addEventListener("keydown", (e)=>{
        if(e.key==="Enter"){ e.preventDefault(); ok.click(); }
        if(e.key==="Escape"){ e.preventDefault(); cancel.click(); }
      });
    }

    btns.appendChild(cancel);
    btns.appendChild(ok);
    box.appendChild(btns);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    if(input){ input.focus(); input.select(); } else { ok.focus(); }
  });
}
function appConfirm(message){
  return openModal(message, { okDanger:true });
}
function appPrompt(message, defaultValue=""){
  return openModal(message, { withInput:true, defaultValue });
}

// ====== DOM取得（無ければ落ちないようガード） ======
const tabHome = document.getElementById("tabHome");
const tabWhiteboard = document.getElementById("tabWhiteboard");
const tabSettings = document.getElementById("tabSettings");

const viewHome = document.getElementById("viewHome");
const viewCount = document.getElementById("viewCount");
const viewWB = document.getElementById("viewWhiteboard");
const viewSettings = document.getElementById("viewSettings");

function setHidden(el, hidden){ if(el) el.classList.toggle("hidden", hidden); }
function setActive(el, active){ if(el) el.classList.toggle("active", active); }

function showView(name){
  setHidden(viewHome, name!=="home");
  setHidden(viewCount, name!=="count");
  setHidden(viewWB, name!=="wb");
  setHidden(viewSettings, name!=="settings");

  setActive(tabHome, name==="home");
  setActive(tabWhiteboard, name==="wb");
  setActive(tabSettings, name==="settings");
}

if(tabHome) tabHome.onclick = ()=> { showView("home"); renderAll(); };
if(tabWhiteboard) tabWhiteboard.onclick = ()=> { showView("wb"); renderAll(); };
if(tabSettings) tabSettings.onclick = ()=> { showView("settings"); renderAll(); };

// ====== 状態 ======
let houses = loadHouses();
let selectedHouseId = null;

// ====== HOME ======
const houseList = document.getElementById("houseList");
const homeTotalMilk = document.getElementById("homeTotalMilk");
// ★追加：ホームのハウス追加
const btnAddHouse = document.getElementById("btnAddHouse");
if (btnAddHouse) btnAddHouse.onclick = async () => {
  const name = await appPrompt("ハウス名（例: H10）");
  if(!name || !name.trim()) return;
  const id = nextId();
  houses.push(newHouseObj(id, name.trim()));
  saveHouses(houses);
  renderAll();
};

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

function renderHouseList(){
  if(!houseList) return;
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
    btns.appendChild(pillBtn("名前変更", async ()=>{
      const v = await appPrompt("新しいハウス名", h.name);
      if(v && v.trim()){
        h.name = v.trim();
        saveHouses(houses);
        renderAll();
      }
    }));
    btns.appendChild(pillBtn("個別リセット", async ()=>{
      if(await appConfirm(`${h.name} のカウントをリセットします。よろしいですか？`)){
        h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0; h.second=0;
        saveHouses(houses);
        renderAll();
      }
    }));
    btns.appendChild(pillBtn("削除", async ()=>{
      if(await appConfirm(`${h.name} を削除します。よろしいですか？`)){
        houses = houses.filter(x=>x.id!==h.id);
        saveHouses(houses);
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

function renderTotalMilk(){
  const total = houses.reduce((sum,h)=>sum+milkLiters(h), 0);
  if(homeTotalMilk) homeTotalMilk.textContent = `${fmt1(total)}ℓ`;
  const calcTotalMilk = document.getElementById("calcTotalMilk");
  if(calcTotalMilk) calcTotalMilk.textContent = fmt1(total);
  const wbTotalMilk = document.getElementById("wbTotalMilk");
  if(wbTotalMilk) wbTotalMilk.textContent = `${fmt1(total)}ℓ`;
}

// ====== 計算フォーム ======
const inpTransition = document.getElementById("inpTransition");
const inpPowder = document.getElementById("inpPowder");
const inpAdditive = document.getElementById("inpAdditive");
const calcResult = document.getElementById("calcResult");

let calcInitialized = false;

function initCalcInputsOnce(){
  if(calcInitialized) return;
  const c = loadCalc();
  if(inpTransition) inpTransition.value = c.transition ?? "0";
  if(inpPowder) inpPowder.value = c.powder ?? "0";
  if(inpAdditive) inpAdditive.value = c.additive ?? "0";
  calcInitialized = true;
}

function updateCalcFromInputs(){
  const total = houses.reduce((sum,h)=>sum+milkLiters(h), 0);

  const transitionL = parseFloat((inpTransition && inpTransition.value) || "0") || 0;
  const powderPerL  = parseFloat((inpPowder && inpPowder.value) || "0") || 0;
  const additivePerL= parseFloat((inpAdditive && inpAdditive.value) || "0") || 0;

  const rows = calcRows(total, transitionL, powderPerL, additivePerL);

  if(calcResult){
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
  }

  saveCalc({
    transition: (inpTransition && inpTransition.value) || "0",
    powder: (inpPowder && inpPowder.value) || "0",
    additive: (inpAdditive && inpAdditive.value) || "0"
  });
}

[inpTransition, inpPowder, inpAdditive].forEach(el=>{
  if(!el) return;
  el.addEventListener("input", updateCalcFromInputs);
});

// ====== COUNT ======
const btnBackHome = document.getElementById("btnBackHome");
const btnResetHouse = document.getElementById("btnResetHouse");
const countTitle = document.getElementById("countTitle");
const countMilk = document.getElementById("countMilk");
const countLines = document.getElementById("countLines");
const chkSubtract = document.getElementById("chkSubtract");
const btnGrid = document.getElementById("btnGrid");

if(btnBackHome) btnBackHome.onclick = ()=>{ showView("home"); renderAll(); };

if(btnResetHouse) btnResetHouse.onclick = async ()=>{
  const h = houses.find(x=>x.id===selectedHouseId);
  if(!h) return;
  if(await appConfirm(`${h.name} のカウントをリセットします。よろしいですか？`)){
    h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0; h.second=0;
    saveHouses(houses);
    renderAll();
  }
};

function clamp0(n){ return Math.max(0, n); }

function applyButton(h, key, subtract){
  const s = subtract ? -1 : 1;
  const add = (field, delta)=>{ h[field] = clamp0((h[field]||0) + delta); };

  switch(key){
    case "L1":  add("l1", 1*s); break;
    case "L15": add("l15",1*s); break;
    case "L2":  add("l2", 1*s); break;

    case "L25": add("l1", 1*s); add("l15",1*s); break;
    case "L3":  add("l15",2*s); break;
    case "L35": add("l15",1*s); add("l2", 1*s); break;
    case "L4":  add("l2", 2*s); break;

    case "L45": add("l15", 3*s); break;
    case "L5":  add("l2", 2*s); add("l1", 1*s); break;
    case "L55": add("l2", 2*s); add("l15",1*s); break;
    case "L6":  add("l2", 3*s); break;
    case "L65": add("l15",3*s); add("l2", 1*s); break;
    case "L7":  add("l2", 3*s); add("l1", 1*s); break;
    case "L75": add("l2", 3*s); add("l15",1*s); break;
    case "L8":  add("l2", 4*s); break;

    case "DE":    add("de",   1*s); break;
    case "HATSU": add("hatsu",1*s); break;
    case "E":     add("e",    1*s); break;

    case "SECOND": add("second", 1*s); break;
  }
}

function renderCount(){
  if(!viewCount || viewCount.classList.contains("hidden")) return;

  const h = houses.find(x=>x.id===selectedHouseId);
  if(!h){ showView("home"); return; }

  if(countTitle) countTitle.textContent = `${h.name} のカウント`;
  if(countMilk) countMilk.textContent = `${fmt1(milkLiters(h))}ℓ`;

  if(countLines){
    const lines = [
      {k:"2ℓ", v:h.l2, cls:""},
      {k:"1.5ℓ", v:h.l15, cls:""},
      {k:"1ℓ", v:h.l1, cls:""},
      {k:"デ", v:h.de, cls:"de"},
      {k:"初", v:h.hatsu, cls:"hatsu"},
      {k:"E", v:h.e, cls:"e"},
      {k:"2回目", v:h.second, cls:""},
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
  }

  if(btnGrid){
    const btnset = loadBtnSet();
    btnGrid.innerHTML = "";
    BUTTONS.forEach(b=>{
      if(!btnset[b.key]) return;
      const btn = document.createElement("button");
      btn.textContent = b.label;
      btn.onclick = ()=>{
        const subtract = (chkSubtract && chkSubtract.checked) || false;
        applyButton(h, b.key, subtract);
        saveHouses(houses);
        renderAll();
        playSound(b.label);
      };
      btnGrid.appendChild(btn);
    });
  }
}

// ====== WHITEBOARD ======
const wbCols = document.getElementById("wbCols");
const btnWBResetOrder = document.getElementById("btnWBResetOrder");

if(btnWBResetOrder) btnWBResetOrder.onclick = async ()=>{
  if(await appConfirm("書き写し画面の並び順を初期に戻します。よろしいですか？")){
    localStorage.removeItem(KEY_WB_ORDER);
    renderAll();
  }
};

const btnWBResetRowOrder = document.getElementById("btnWBResetRowOrder");
const wbRowLabels = document.getElementById("wbRowLabels");

// 並び替えモード：ONのときだけ並び替え・リセットボタンを表示（保存しない＝開くたびOFF）
const chkWBSortMode = document.getElementById("chkWBSortMode");
if(chkWBSortMode){
  chkWBSortMode.checked = false;
  chkWBSortMode.addEventListener("change", ()=>{
    if(viewWB) viewWB.classList.toggle("sortMode", chkWBSortMode.checked);
  });
}

if(btnWBResetRowOrder) btnWBResetRowOrder.onclick = async ()=>{
  if(await appConfirm("書き写し画面の行の並び順を初期に戻します。よろしいですか？")){
    localStorage.removeItem(KEY_WB_ROW_ORDER);
    renderAll();
  }
};

function renderWBRowLabels(rows){
  if(!wbRowLabels) return;
  wbRowLabels.innerHTML = "";
  rows.forEach((r, idx)=>{
    const cell = document.createElement("div");
    cell.className = "wbCell wbRowLabel";

    const label = document.createElement("span");
    label.textContent = r.label;

    const move = document.createElement("div");
    move.className = "wbRowMove";

    const swap = (a, b)=>{
      const keys = rows.map(x=>x.key);
      [keys[a], keys[b]] = [keys[b], keys[a]];
      saveWBRowOrder(keys);
      renderAll();
    };

    const up = document.createElement("button");
    up.textContent = "↑";
    up.disabled = idx===0;
    up.onclick = ()=> swap(idx-1, idx);

    const down = document.createElement("button");
    down.textContent = "↓";
    down.disabled = idx===rows.length-1;
    down.onclick = ()=> swap(idx, idx+1);

    move.appendChild(up);
    move.appendChild(down);
    cell.appendChild(label);
    cell.appendChild(move);
    wbRowLabels.appendChild(cell);
  });
}

function renderWhiteboard(){
  if(!viewWB || viewWB.classList.contains("hidden")) return;
  if(!wbCols) return;

  const rowByKey = new Map(WB_ROWS.map(r=>[r.key, r]));
  const rows = loadWBRowOrder().map(k=>rowByKey.get(k));
  renderWBRowLabels(rows);

  const order = loadWBOrder();
  const byId = new Map(houses.map(h=>[h.id,h]));
  let list = [];

  if(order.length>0){
    list = order.map(id=>byId.get(id)).filter(Boolean);
    houses.forEach(h=>{ if(!order.includes(h.id)) list.push(h); });
  }else{
    list = [...houses];
  }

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

    rows.forEach(r=> addCell(String(h[r.key]), r.cls));

    const div = document.createElement("div");
    div.className = "wbDivider";
    col.appendChild(div);

    // 総本数：上の各行の数値をそのまま合計
    addCell(String(h.l2 + h.l15 + h.l1 + h.de + h.hatsu + h.e + h.second));
    addCell(fmt0or1(milkLiters(h)));

    wbCols.appendChild(col);
  });

  saveWBOrder(list.map(h=>h.id));
}

// ====== SETTINGS ======
const btnResetAll2 = document.getElementById("btnResetAll2");
const btnVoiceTest2 = document.getElementById("btnVoiceTest2");
const btnsetList = document.getElementById("btnsetList");

if(btnResetAll2) btnResetAll2.onclick = async ()=>{
  if(await appConfirm("すべてのハウスのカウントをリセットします。よろしいですか？")){
    houses.forEach(h=>{
      h.l2=0; h.l15=0; h.l1=0; h.de=0; h.hatsu=0; h.e=0; h.second=0;
    });
    saveHouses(houses);
    renderAll();
  }
};

if(btnVoiceTest2) btnVoiceTest2.onclick = ()=>voiceTest();

function renderSettings(){
  if(!viewSettings || viewSettings.classList.contains("hidden")) return;
  if(!btnsetList) return;

  const btnset = loadBtnSet();
  btnsetList.innerHTML = "";

  const hint = document.createElement("div");
  hint.className = "hint";
  btnsetList.appendChild(hint);

  BUTTONS.forEach(b=>{
      // ★変更：必須ボタンは設定に表示しない（ON固定）
  if (b.mandatory) return;

    const row = document.createElement("label");
    row.className = "setRow";

    const left = document.createElement("div");
    left.className = "setLabel";
    left.textContent = b.label + (b.mandatory ? "（必須）" : "");

    const sw = document.createElement("input");
    sw.type = "checkbox";
    sw.checked = !!btnset[b.key];
    if(b.mandatory) sw.disabled = true;

    sw.addEventListener("change", ()=>{
      btnset[b.key] = !!sw.checked;
      saveBtnSet(btnset);
      renderAll();
    });

    row.appendChild(left);
    row.appendChild(sw);
    btnsetList.appendChild(row);
  });
}

// ====== 全体描画 ======
function renderAll(){
  preloadSounds();
  houses = loadHouses();

  renderTotalMilk();
  renderHouseList();

  initCalcInputsOnce();
  updateCalcFromInputs();

  renderCount();
  renderWhiteboard();
  renderSettings();
}

// サービスワーカー
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}

// 初回
showView("home");
renderAll();
