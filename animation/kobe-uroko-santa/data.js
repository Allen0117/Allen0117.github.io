// Shared data and helpers for all animation versions.
const YEARS = [
  { y: 2004, n: 1,  t: "聖誕老人登場！", d: "「禮物呢……？」第一次出現在魚鱗之家" },
  { y: 2005, n: 2,  t: "衝過頭了", d: "連麋鹿一起卡在塔上" },
  { y: 2006, n: 1,  t: "聖誕老人好辛苦", d: "抱著塔樓努力往上爬" },
  { y: 2007, n: 1,  t: "不要啊！救命！", d: "吊在塔頂，快掉下去了" },
  { y: 2008, n: 1,  t: "喂！走開啦！", d: "乾脆坐在塔頂霸佔" },
  { y: 2009, n: 3,  t: "第1回 世相聖誕老人", d: "新型流感：戴口罩，袋子裡裝克流感" },
  { y: 2010, n: 5,  t: "聖誕老人 48", d: "智利礦工救援、諾貝爾獎、龍馬傳" },
  { y: 2011, n: 3,  t: "撫子奪冠", d: "日本女足拿下世界盃，佐佐木教練" },
  { y: 2012, n: 3,  t: "倫敦奧運", d: "體操聖誕老人、山中伸彌 iPS 諾貝爾獎" },
  { y: 2013, n: 3,  t: "磁浮新幹線", d: "國產火箭、神戶港塔聖誕老人" },
  { y: 2014, n: 8,  t: "冰雪奇緣", d: "羽生結弦、錦織圭、寶塚 100 年" },
  { y: 2015, n: 5,  t: "爆買與無人機", d: "國產噴射機、五郎丸姿勢" },
  { y: 2016, n: 4,  t: "PPAP", d: "小池都知事、里約奧運、川普聖誕老人" },
  { y: 2017, n: 5,  t: "神戶開港 150 年", d: "藤井聰太、桐生 9 秒 98、上野貓熊" },
  { y: 2018, n: 7,  t: "川普 × 金正恩", d: "大谷翔平、大坂直美、安室奈美惠引退" },
  { y: 2019, n: 6,  t: "令和元年", d: "消費稅 10%、八村壘、橄欖球世界盃" },
  { y: 2020, n: 7,  t: "阿瑪比埃", d: "半澤直樹、志村健、口罩聖誕老人" },
  { y: 2021, n: 4,  t: "英文縮寫時代", d: "疫苗、大谷 T 恤、SNS / AI / SDGs" },
  { y: 2022, n: 12, t: "村上三冠王", d: "女王逝世、各國代表、穿防彈背心" },
  { y: 2023, n: 10, t: "阪神「アレのアレ」", d: "大谷與 Decopin、北口榛花、鳳梨糖" },
  { y: 2024, n: 13, t: "巴黎奧運", d: "石破首相、川普、大谷一家" },
  { y: 2025, n: 15, t: "大阪萬博", d: "高市首相、扛米的小泉大臣、脈脈風聖誕老人" },
];
const img = (y) => `frames/${y}.jpg`;
YEARS.forEach((r) => { const i = new Image(); i.src = img(r.y); });

// Simple step player: calls onStep(i) every `ms`, then onEnd().
function Player({ count, ms, onStep, onEnd, onReset }) {
  let i = -1, timer = null, paused = false;
  const tick = () => {
    i++;
    if (i >= count) { onEnd && onEnd(); return; }
    onStep(i);
    timer = setTimeout(() => { if (!paused) tick(); else timer = null; }, ms(i));
  };
  const api = {
    start() { clearTimeout(timer); i = -1; paused = false; onReset && onReset(); setTimeout(tick, 600); },
    toggle() { paused = !paused; if (!paused && !timer) tick(); return paused; },
    get paused() { return paused; },
  };
  return api;
}

// Falling snow on a full-screen canvas.
function snow(canvas, count = 140) {
  const ctx = canvas.getContext("2d");
  let w, h; const flakes = [];
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  for (let k = 0; k < count; k++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + 0.6, s: Math.random() * 0.8 + 0.3, o: Math.random() * 6 });
  (function loop(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (const f of flakes) {
      f.y += f.s; f.x += Math.sin(t / 1400 + f.o) * 0.35;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(loop);
  })(0);
}

// Common control bar: play/pause, replay, back.
function controls(player) {
  const bar = document.createElement("div");
  bar.className = "ctl";
  bar.innerHTML = `<a href="index.html">← 選版本</a><button data-a="p">暫停</button><button data-a="r">重播</button>`;
  document.body.appendChild(bar);
  if (location.search.includes("rec")) bar.style.display = "none"; // hide controls while recording video
  const pb = bar.querySelector('[data-a="p"]');
  bar.querySelector('[data-a="r"]').onclick = () => { player.start(); pb.textContent = "暫停"; };
  pb.onclick = () => { pb.textContent = player.toggle() ? "播放" : "暫停"; };
  addEventListener("keydown", (e) => { if (e.code === "Space") { e.preventDefault(); pb.click(); } });
  const css = document.createElement("style");
  css.textContent = `.ctl{position:fixed;right:16px;bottom:16px;display:flex;gap:8px;z-index:99;font:14px system-ui,sans-serif;opacity:.35;transition:opacity .2s}
  .ctl:hover{opacity:1}.ctl a,.ctl button{background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:6px 14px;cursor:pointer;text-decoration:none;font:inherit}`;
  document.head.appendChild(css);
}
