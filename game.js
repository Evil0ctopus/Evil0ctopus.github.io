(function () {
  "use strict";

  var SAVE_KEY = "tidal-forge-v1";
  var REBIRTH_LEVEL = 15;
  var OFFLINE_MIN_MINUTES = 2;
  var OFFLINE_CAP_MINUTES = 480;

  var T = 24, VW = 20, VH = 12, W = VW * T, H = VH * T;
  var MW = 32, MH = 24;
  var SCALE = 2;
  var MOVE_MS = 130;

  var ITEMS = {
    kelp: ["🌿", "Kelp"], shell: ["🐚", "Shell"], coral: ["🪸", "Coral"], pearl: ["⚫", "Black pearl"],
    scale: ["🐟", "Fish scale"], fang: ["🦷", "Eel fang"], ink: ["🧪", "Ink vial"], trident: ["🔱", "Trident shard"],
    timber: ["🪵", "Driftwood"], brass: ["⚙️", "Brass cog"], glowcap: ["🍄", "Glowcap"], abyssite: ["💎", "Abyssite"],
    trophy: ["🏆", "Boss trophy"], potion: ["🍶", "Tide tonic"], bigpotion: ["🧴", "Deep tonic"]
  };

  var ZONES = [
    { id: "shallows", name: "Shallows", level: 1, gather: ["kelp", "shell"],
      theme: { a: "#3aa6b0", b: "#35999f", wall: "#c9a46a", deco: "🪨", bg: "#7fd6e0" },
      foes: [
        { name: "Crab", icon: "🦀", hp: 14, atk: 3, xp: 6, drops: { shell: 0.6, scale: 0.2 } },
        { name: "Pufferfish", icon: "🐡", hp: 18, atk: 4, xp: 8, drops: { scale: 0.5 } }],
      boss: { name: "Crab King", icon: "👑", hp: 70, atk: 8, xp: 45, drops: { shell: 1, scale: 1, trophy: 1 } } },
    { id: "reef", name: "Coral Reef", level: 3, gather: ["coral", "shell", "kelp"],
      theme: { a: "#2a8f8a", b: "#258380", wall: "#e0607a", deco: "🪸", bg: "#4cc2b0" },
      foes: [
        { name: "Moray eel", icon: "🐍", hp: 30, atk: 7, xp: 16, drops: { fang: 0.6, scale: 0.4 } },
        { name: "Lionfish", icon: "🐠", hp: 36, atk: 8, xp: 20, drops: { scale: 0.7, ink: 0.2 } }],
      boss: { name: "Tide Queen", icon: "🧜", hp: 140, atk: 13, xp: 90, drops: { fang: 2, coral: 3, trophy: 1 } } },
    { id: "abyss", name: "Abyss", level: 6, gather: ["pearl", "coral"],
      theme: { a: "#1d3a66", b: "#1a3360", wall: "#4a3a8a", deco: "🪨", bg: "#16284a" },
      foes: [
        { name: "Anglerfish", icon: "🎣", hp: 60, atk: 13, xp: 40, drops: { fang: 0.8, ink: 0.5 } },
        { name: "Kraken spawn", icon: "🦑", hp: 85, atk: 16, xp: 65, drops: { ink: 0.8, trident: 0.35, pearl: 0.3 } }],
      boss: { name: "Leviathan", icon: "🐋", hp: 260, atk: 22, xp: 180, drops: { trident: 2, ink: 3, trophy: 1 } } },
    { id: "wreck", name: "Sunken Wreck", level: 9, gather: ["timber", "brass", "pearl"],
      theme: { a: "#2d4a4a", b: "#284242", wall: "#7a5430", deco: "⚓", bg: "#1b3030" },
      foes: [
        { name: "Drowned sailor", icon: "🧟", hp: 110, atk: 21, xp: 95, drops: { timber: 0.8, brass: 0.5 } },
        { name: "Ghost shark", icon: "🦈", hp: 135, atk: 25, xp: 125, drops: { brass: 0.7, trident: 0.3 } }],
      boss: { name: "Ghost Captain", icon: "👻", hp: 420, atk: 32, xp: 320, drops: { brass: 3, timber: 3, trophy: 1 } } },
    { id: "trench", name: "Black Trench", level: 13, gather: ["glowcap", "abyssite", "pearl"],
      theme: { a: "#17133a", b: "#120f30", wall: "#5a2a7a", deco: "💠", bg: "#0a0820" },
      foes: [
        { name: "Gulper eel", icon: "🐉", hp: 190, atk: 33, xp: 190, drops: { glowcap: 0.8, abyssite: 0.35 } },
        { name: "Void jelly", icon: "🪼", hp: 220, atk: 38, xp: 240, drops: { glowcap: 0.7, abyssite: 0.5 } }],
      boss: { name: "Void Maw", icon: "🕳️", hp: 700, atk: 48, xp: 600, drops: { abyssite: 3, ink: 4, trophy: 2 } } }
  ];

  var RECIPES = [
    { id: "potion", name: "Tide tonic", desc: "Heal 40 HP when used.", cost: { kelp: 3, shell: 1 }, kind: "consumable", heal: 40 },
    { id: "bigpotion", name: "Deep tonic", desc: "Heal 120 HP when used.", cost: { glowcap: 3, ink: 1, kelp: 2 }, kind: "consumable", heal: 120 },
    { id: "shellblade", name: "Shell blade", desc: "Weapon, +4 attack.", cost: { shell: 4, coral: 1 }, kind: "weapon", atk: 4 },
    { id: "fangspear", name: "Fang spear", desc: "Weapon, +9 attack.", cost: { fang: 3, coral: 3, kelp: 2 }, kind: "weapon", atk: 9 },
    { id: "tridentblade", name: "Abyssal trident", desc: "Weapon, +18 attack.", cost: { trident: 2, pearl: 2, ink: 2 }, kind: "weapon", atk: 18 },
    { id: "cutlass", name: "Brass cutlass", desc: "Weapon, +30 attack.", cost: { brass: 4, timber: 3, trophy: 1 }, kind: "weapon", atk: 30 },
    { id: "voidlance", name: "Void lance", desc: "Weapon, +48 attack.", cost: { abyssite: 4, trident: 2, trophy: 2 }, kind: "weapon", atk: 48 },
    { id: "scalemail", name: "Scale mail", desc: "Armor, +3 defense.", cost: { scale: 5, kelp: 2 }, kind: "armor", def: 3 },
    { id: "pearlplate", name: "Pearl plate", desc: "Armor, +8 defense.", cost: { pearl: 3, scale: 6, ink: 1 }, kind: "armor", def: 8 },
    { id: "hullplate", name: "Hull plate", desc: "Armor, +15 defense.", cost: { timber: 5, brass: 4, trophy: 1 }, kind: "armor", def: 15 },
    { id: "abyssalshell", name: "Abyssal carapace", desc: "Armor, +26 defense.", cost: { abyssite: 5, glowcap: 3, trophy: 2 }, kind: "armor", def: 26 }
  ];

  var ACHIEVEMENTS = [
    { id: "first-gather", name: "Wet hands", desc: "Gather for the first time.", test: function (s) { return s.stats.gathered >= 1; } },
    { id: "gather-100", name: "Hoarder", desc: "Gather 100 times.", test: function (s) { return s.stats.gathered >= 100; } },
    { id: "kills-10", name: "Predator", desc: "Defeat 10 foes.", test: function (s) { return s.stats.kills >= 10; } },
    { id: "kills-100", name: "Apex", desc: "Defeat 100 foes.", test: function (s) { return s.stats.kills >= 100; } },
    { id: "boss-1", name: "Crowned", desc: "Defeat a boss.", test: function (s) { return s.stats.bosses >= 1; } },
    { id: "boss-5", name: "Tyrant of the deep", desc: "Defeat every boss.", test: function (s) { return s.stats.bossIds.length >= ZONES.length; } },
    { id: "craft-5", name: "Tinkerer", desc: "Craft 5 things.", test: function (s) { return s.stats.crafted >= 5; } },
    { id: "level-10", name: "Seasoned", desc: "Reach level 10.", test: function (s) { return s.level >= 10 || s.stats.bestLevel >= 10; } },
    { id: "rich", name: "Pearl baron", desc: "Hold 1000 pearls.", test: function (s) { return s.gold >= 1000; } },
    { id: "rebirth", name: "Tidal rebirth", desc: "Rebirth for the first time.", test: function (s) { return s.shards >= 1; } }
  ];

  var TABS = [["items", "Items"], ["forge", "Forge"], ["status", "Status"], ["quests", "Quests"],
    ["travel", "Travel"], ["rebirth", "Rebirth"], ["options", "Options"]];

  function fresh() {
    return {
      level: 1, xp: 0, hp: 50, gold: 0, inv: {}, weapon: null, armor: null, zone: "shallows", log: [],
      shards: 0, ach: {}, mute: false, last: Date.now(),
      stats: { gathered: 0, kills: 0, bosses: 0, bossIds: [], crafted: 0, bestLevel: 1 }
    };
  }

  var s = load();
  var enemy = null;
  var battle = null;
  var mode = "world";
  var world = null;
  var hero = { x: 0, y: 0 };
  var menuOpen = false;
  var menuTab = "items";
  var fx = [];
  var banner = { text: "", t0: 0 };
  var keys = {};
  var taps = {};
  var lastMove = 0;
  var lastRegen = 0;
  var grace = 0;
  var audioCtx = null;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $("screen");
  var ctx = canvas.getContext("2d");

  function load() {
    var base = fresh();
    try {
      var d = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (d && typeof d.level === "number" && d.inv) {
        var merged = Object.assign(base, d);
        merged.stats = Object.assign(base.stats, d.stats || {});
        merged.ach = d.ach || {};
        if (!Array.isArray(merged.stats.bossIds)) merged.stats.bossIds = [];
        if (typeof merged.last !== "number") merged.last = Date.now();
        if (!ZONES.some(function (z) { return z.id === merged.zone; })) merged.zone = "shallows";
        return merged;
      }
    } catch (e) { /* ignore corrupt save */ }
    return base;
  }
  function save() {
    s.last = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  function recipe(id) { return RECIPES.find(function (r) { return r.id === id; }); }
  function zone() { return ZONES.find(function (z) { return z.id === s.zone; }); }
  function bonus() { return 1 + 0.1 * s.shards; }
  function maxHp() { return 40 + s.level * 10; }
  function atk() { return Math.floor((4 + s.level * 2 + (s.weapon ? recipe(s.weapon).atk : 0)) * bonus()); }
  function def() { return Math.floor(s.level / 2) + (s.armor ? recipe(s.armor).def : 0); }
  function xpNeeded() { return 20 + s.level * s.level * 10; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function add(item, n) { s.inv[item] = (s.inv[item] || 0) + n; }
  function itemName(k) { return ITEMS[k][1]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function now() { return Date.now(); }

  function log(msg, cls) {
    s.log.unshift({ m: msg, c: cls || "" });
    s.log.length = Math.min(s.log.length, 40);
  }

  /* ---------- sound ---------- */
  function beep(freq, dur, type, vol) {
    if (s.mute) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.value = vol || 0.05;
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio unavailable */ }
  }
  var SFX = {
    gather: function () { beep(520, 0.08, "sine"); },
    hit: function () { beep(180, 0.1, "square"); },
    hurt: function () { beep(110, 0.18, "sawtooth"); },
    win: function () { beep(660, 0.1, "triangle"); setTimeout(function () { beep(880, 0.15, "triangle"); }, 90); },
    level: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 0.15, "triangle"); }, i * 100); }); },
    craft: function () { beep(400, 0.06, "square"); setTimeout(function () { beep(600, 0.1, "square"); }, 70); },
    step: function () { beep(90, 0.03, "triangle", 0.02); },
    encounter: function () { beep(300, 0.08, "sawtooth"); setTimeout(function () { beep(220, 0.14, "sawtooth"); }, 90); }
  };

  /* ---------- world generation ---------- */
  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function flood(map, from) {
    var seen = [];
    for (var y = 0; y < MH; y++) { seen.push([]); for (var x = 0; x < MW; x++) seen[y].push(false); }
    var q = [from]; seen[from.y][from.x] = true;
    while (q.length) {
      var p = q.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = p.x + d[0], ny = p.y + d[1];
        if (nx >= 0 && ny >= 0 && nx < MW && ny < MH && !seen[ny][nx] && map[ny][nx] === 0) { seen[ny][nx] = true; q.push({ x: nx, y: ny }); }
      });
    }
    return seen;
  }

  function buildWorld(z) {
    var r = rng(hashStr(z.id));
    var map = [];
    var y, x;
    for (y = 0; y < MH; y++) {
      map.push([]);
      for (x = 0; x < MW; x++) map[y].push(x === 0 || y === 0 || x === MW - 1 || y === MH - 1 ? 1 : (r() < 0.11 ? 1 : 0));
    }
    var spawn = { x: MW >> 1, y: MH >> 1 };
    var portal = { x: spawn.x - 3, y: spawn.y };
    var bossPos = { x: MW - 4, y: MH - 4 };
    [spawn, portal, bossPos].forEach(function (p) {
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) map[p.y + dy][p.x + dx] = 0;
    });
    var reach = flood(map, spawn);
    if (!reach[bossPos.y][bossPos.x]) {
      for (x = spawn.x; x <= bossPos.x; x++) map[spawn.y][x] = 0;
      for (y = spawn.y; y <= bossPos.y; y++) map[y][bossPos.x] = 0;
      reach = flood(map, spawn);
    }
    var free = [];
    for (y = 1; y < MH - 1; y++) for (x = 1; x < MW - 1; x++) {
      if (!reach[y][x]) map[y][x] = 1;
      else if (Math.abs(x - spawn.x) + Math.abs(y - spawn.y) > 3 && Math.abs(x - bossPos.x) + Math.abs(y - bossPos.y) > 3 &&
        Math.abs(x - portal.x) + Math.abs(y - portal.y) > 1) free.push({ x: x, y: y });
    }
    var w = { zone: z, map: map, free: free, spawn: spawn, portal: portal, nodes: [], foes: [], boss: { x: bossPos.x, y: bossPos.y, dead: 0 } };
    var i;
    for (i = 0; i < 9; i++) w.nodes.push(placeNode(w, { gone: 0 }));
    for (i = 0; i < 5; i++) w.foes.push(placeFoe(w, { dead: 0, next: now() + rnd(300, 900) }));
    return w;
  }

  function occupied(w, x, y) {
    if (x === hero.x && y === hero.y) return true;
    if (x === w.portal.x && y === w.portal.y) return true;
    if (x === w.boss.x && y === w.boss.y) return true;
    return w.nodes.some(function (n) { return !n.gone && n.x === x && n.y === y; }) ||
      w.foes.some(function (f) { return !f.dead && f.x === x && f.y === y; });
  }
  function pickFree(w, minDist) {
    for (var i = 0; i < 80; i++) {
      var p = w.free[rnd(0, w.free.length - 1)];
      if (!occupied(w, p.x, p.y) && Math.abs(p.x - hero.x) + Math.abs(p.y - hero.y) >= minDist) return p;
    }
    return w.free[0];
  }
  function placeNode(w, n) {
    var p = pickFree(w, 2);
    n.x = p.x; n.y = p.y; n.gone = 0;
    n.item = w.zone.gather[rnd(0, w.zone.gather.length - 1)];
    return n;
  }
  function placeFoe(w, f) {
    var p = pickFree(w, 6);
    f.x = p.x; f.y = p.y; f.dead = 0;
    f.def = w.zone.foes[rnd(0, w.zone.foes.length - 1)];
    return f;
  }

  function enterZone(id, silent) {
    s.zone = id;
    world = buildWorld(zone());
    hero.x = world.spawn.x; hero.y = world.spawn.y;
    banner = { text: zone().name, t0: now() };
    if (!silent) log("You swim into the " + zone().name + ".", "info");
    save();
  }

  /* ---------- effects ---------- */
  function addFx(text, color, x, y, space) { fx.push({ text: text, color: color, x: x, y: y, t0: now(), space: space }); }
  function worldFx(text, color, tx, ty) { addFx(text, color, tx * T + T / 2, ty * T, "world"); }

  function checkAchievements() {
    ACHIEVEMENTS.forEach(function (a) {
      if (!s.ach[a.id] && a.test(s)) {
        s.ach[a.id] = true;
        log("Achievement: " + a.name + "!", "info");
        SFX.win();
      }
    });
  }

  function gainXp(n) {
    s.xp += Math.floor(n * bonus());
    while (s.xp >= xpNeeded()) {
      s.xp -= xpNeeded();
      s.level++;
      s.stats.bestLevel = Math.max(s.stats.bestLevel, s.level);
      s.hp = maxHp();
      log("Level up! You are now level " + s.level + ".", "info");
      SFX.level();
      if (mode === "battle") addFx("LEVEL UP!", "#fde68a", W / 2, 120, "screen");
      else worldFx("LEVEL UP!", "#fde68a", hero.x, hero.y - 1);
    }
  }

  /* ---------- world actions ---------- */
  function gatherNode(n) {
    var z = zone();
    var amount = rnd(1, 3);
    add(n.item, amount);
    s.stats.gathered++;
    log("Gathered " + amount + " " + itemName(n.item) + ".", "good");
    worldFx("+" + amount + " " + ITEMS[n.item][0], "#34d399", n.x, n.y);
    if (Math.random() < 0.15) { var g = rnd(1, 3) * z.level; s.gold += g; log("Found " + g + " pearls.", "good"); }
    s.hp = Math.min(maxHp(), s.hp + 1);
    n.gone = now() + 8000;
    SFX.gather();
    gainXp(1 + Math.floor(z.level / 3));
    checkAchievements();
    save();
    render();
  }

  function tryMove(dx, dy) {
    var nx = hero.x + dx, ny = hero.y + dy;
    if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || world.map[ny][nx] === 1) return;
    var t = now();
    if (world.boss.x === nx && world.boss.y === ny && !world.boss.dead) { startBattle(world.boss, true); return; }
    var foe = world.foes.find(function (f) { return !f.dead && f.x === nx && f.y === ny; });
    if (foe) { startBattle(foe, false); return; }
    hero.x = nx; hero.y = ny;
    renderGameStatus();
    var node = world.nodes.find(function (n) { return !n.gone && n.x === nx && n.y === ny; });
    if (node) gatherNode(node); else SFX.step();
    if (nx === world.portal.x && ny === world.portal.y) { openMenu("travel"); return; }
    var near = world.foes.find(function (f) { return !f.dead && Math.abs(f.x - nx) + Math.abs(f.y - ny) === 1; });
    if (near && t > grace) startBattle(near, false);
  }

  function updateWorld(t) {
    var tapped = taps.up || taps.down || taps.left || taps.right;
    var dx = (keys.right || taps.right ? 1 : 0) - (keys.left || taps.left ? 1 : 0);
    var dy = (keys.down || taps.down ? 1 : 0) - (keys.up || taps.up ? 1 : 0);
    taps = {};
    if ((dx || dy) && (tapped || t - lastMove >= MOVE_MS)) {
      lastMove = t;
      if (dx && dy) { if (Math.random() < 0.5) dy = 0; else dx = 0; }
      tryMove(dx, dy);
      if (mode !== "world" || menuOpen) return;
    }
    world.nodes.forEach(function (n) { if (n.gone && t > n.gone) placeNode(world, n); });
    if (world.boss.dead && t > world.boss.dead) world.boss.dead = 0;
    world.foes.forEach(function (f) {
      if (f.dead) { if (t > f.dead) placeFoe(world, f); return; }
      if (t < f.next) return;
      f.next = t + rnd(500, 900);
      var sx = 0, sy = 0;
      var dist = Math.abs(f.x - hero.x) + Math.abs(f.y - hero.y);
      if (dist <= 4 && t > grace && Math.random() < 0.6) {
        if (Math.abs(hero.x - f.x) >= Math.abs(hero.y - f.y)) sx = Math.sign(hero.x - f.x); else sy = Math.sign(hero.y - f.y);
      } else if (Math.random() < 0.5) {
        var d = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd(0, 3)]; sx = d[0]; sy = d[1];
      }
      var nx = f.x + sx, ny = f.y + sy;
      if ((sx || sy) && world.map[ny][nx] === 0 && !occupied(world, nx, ny)) { f.x = nx; f.y = ny; }
      if (Math.abs(f.x - hero.x) + Math.abs(f.y - hero.y) === 1 && t > grace && mode === "world") startBattle(f, false);
    });
    if (mode === "world" && s.hp < maxHp() && t - lastRegen > 4000) {
      lastRegen = t;
      s.hp++;
      save();
      renderHud();
    }
  }

  /* ---------- battle ---------- */
  function startBattle(ref, isBoss) {
    var def = isBoss ? zone().boss : ref.def;
    enemy = { def: def, hp: def.hp, boss: isBoss, ref: ref };
    mode = "battle";
    battle = { cmd: 0, sub: null, busy: false, over: false, hitT: 0, hurtT: 0, started: now() };
    menuOpen = false;
    keys = {};
    log((isBoss ? "Boss! " : "") + "A " + def.name + " attacks!", "bad");
    SFX.encounter();
    render();
  }

  function endBattle(result) {
    var ref = enemy && enemy.ref;
    var wasBoss = enemy && enemy.boss;
    if (ref) {
      if (wasBoss) { if (result === "won") ref.dead = now() + 30000; }
      else ref.dead = now() + 8000;
    }
    if (result === "ko") { hero.x = world.spawn.x; hero.y = world.spawn.y; }
    grace = now() + 3000;
    enemy = null;
    battle = null;
    mode = "world";
    save();
    render();
  }

  function attack() {
    if (!enemy || battle.busy || battle.over) return;
    battle.busy = true;
    var dmg = Math.max(1, atk() + rnd(-2, 2));
    enemy.hp -= dmg;
    battle.hitT = now();
    log("You hit the " + enemy.def.name + " for " + dmg + ".");
    addFx("-" + dmg, "#fde68a", 130, 110, "screen");
    SFX.hit();
    if (enemy.hp <= 0) {
      var f = enemy.def;
      var g = rnd(Math.floor(f.xp / 2), f.xp);
      s.gold += g;
      log(f.name + " defeated! +" + f.xp + " XP, +" + g + " pearls.", "good");
      Object.keys(f.drops).forEach(function (k) {
        if (enemy.boss) {
          add(k, f.drops[k]);
          log("Dropped: " + f.drops[k] + " " + itemName(k) + ".", "good");
        } else if (Math.random() < f.drops[k]) {
          add(k, 1);
          log("Dropped: " + itemName(k) + ".", "good");
        }
      });
      s.stats.kills++;
      if (enemy.boss) {
        s.stats.bosses++;
        var zid = zone().id;
        if (s.stats.bossIds.indexOf(zid) < 0) s.stats.bossIds.push(zid);
      }
      SFX.win();
      gainXp(f.xp);
      battle.over = true;
      checkAchievements();
      save();
      render();
      setTimeout(function () { endBattle("won"); }, 1300);
      return;
    }
    save();
    render();
    setTimeout(enemyTurn, 600);
  }

  function enemyTurn() {
    if (!enemy || battle.over) return;
    var hit = Math.max(1, enemy.def.atk + rnd(-2, 2) - def());
    s.hp -= hit;
    battle.hurtT = now();
    log("The " + enemy.def.name + " hits you for " + hit + ".", "bad");
    addFx("-" + hit, "#f87171", 370, 130, "screen");
    SFX.hurt();
    if (s.hp <= 0) {
      var lost = Math.floor(s.gold / 4);
      s.gold -= lost;
      s.hp = Math.ceil(maxHp() / 2);
      battle.over = true;
      log("You were knocked out and washed ashore" + (lost ? ", losing " + lost + " pearls" : "") + ".", "bad");
      save();
      render();
      setTimeout(function () { endBattle("ko"); }, 1500);
      return;
    }
    battle.busy = false;
    save();
    render();
  }

  function flee() {
    if (!enemy || battle.busy || battle.over) return;
    battle.busy = true;
    if (Math.random() < (enemy.boss ? 0.35 : 0.6)) {
      log("You escaped into the current.", "info");
      battle.over = true;
      render();
      setTimeout(function () { endBattle("fled"); }, 700);
    } else {
      var hit = Math.max(1, enemy.def.atk - def());
      s.hp = Math.max(1, s.hp - hit);
      battle.busy = false;
      log("Failed to flee! Took " + hit + ".", "bad");
      addFx("-" + hit, "#f87171", 370, 130, "screen");
      SFX.hurt();
      save();
      render();
    }
  }

  function useConsumable(id) {
    var r = recipe(id);
    if (!r || (s.inv[id] || 0) < 1 || s.hp >= maxHp()) return;
    if (enemy && (battle.busy || battle.over)) return;
    s.inv[id]--;
    s.hp = Math.min(maxHp(), s.hp + r.heal);
    log("You drink a " + r.name + ".", "good");
    SFX.craft();
    if (enemy) {
      battle.sub = null;
      battle.cmd = 0;
      addFx("+" + r.heal, "#34d399", 370, 130, "screen");
    } else worldFx("+" + r.heal, "#34d399", hero.x, hero.y);
    save();
    render();
  }

  function battleOptions() {
    if (!battle) return [];
    if (battle.sub === "items") {
      var list = RECIPES.filter(function (r) { return r.heal && (s.inv[r.id] || 0) > 0; }).map(function (r) {
        return { label: ITEMS[r.id][0] + " " + r.name + " ×" + s.inv[r.id], fn: function () { useConsumable(r.id); }, disabled: s.hp >= maxHp() };
      });
      list.push({ label: "Back", fn: function () { battle.sub = null; battle.cmd = 0; render(); }, back: true });
      return list;
    }
    return [
      { label: "Fight", fn: attack },
      { label: "Item", fn: function () { battle.sub = "items"; battle.cmd = 0; render(); } },
      { label: "Run", fn: flee }
    ];
  }

  /* ---------- crafting and menu actions ---------- */
  function canCraft(r) {
    if (r.kind !== "consumable") {
      var cur = s[r.kind] ? recipe(s[r.kind]) : null;
      if (cur && (r.atk || r.def) <= (cur.atk || cur.def)) return false;
    }
    return Object.keys(r.cost).every(function (k) { return (s.inv[k] || 0) >= r.cost[k]; });
  }

  function craft(id) {
    var r = recipe(id);
    if (!r || !canCraft(r)) return;
    Object.keys(r.cost).forEach(function (k) { s.inv[k] -= r.cost[k]; });
    if (r.kind === "consumable") add(r.id, 1);
    else s[r.kind] = r.id;
    s.stats.crafted++;
    log("Crafted " + r.name + ".", "good");
    SFX.craft();
    checkAchievements();
    save();
    render();
  }

  function rebirthShards() { return 1 + Math.floor((s.level - REBIRTH_LEVEL) / 5); }

  function rebirth() {
    if (s.level < REBIRTH_LEVEL || enemy) return;
    var gain = rebirthShards();
    if (!window.confirm("Rebirth? You reset level, gear, items and pearls, and gain " + gain +
      " Tide shard" + (gain > 1 ? "s" : "") + " (+" + gain * 10 + "% attack and XP forever).")) return;
    var keep = { shards: s.shards + gain, ach: s.ach, mute: s.mute, stats: s.stats };
    keep.stats.bestLevel = Math.max(keep.stats.bestLevel, s.level);
    s = Object.assign(fresh(), keep);
    log("You are reborn with " + s.shards + " Tide shard" + (s.shards > 1 ? "s" : "") + ".", "info");
    checkAchievements();
    enterZone("shallows", true);
    render();
  }

  function travel(id) {
    var z = ZONES.find(function (q) { return q.id === id; });
    if (!z || s.level < z.level || enemy) return;
    $("ff").focus({ preventScroll: true });
    menuOpen = false;
    enterZone(id);
    render();
  }

  function offlineProgress() {
    var minutes = Math.min((now() - s.last) / 60000, OFFLINE_CAP_MINUTES);
    if (!(minutes >= OFFLINE_MIN_MINUTES)) return;
    var z = zone();
    var count = Math.min(240, Math.floor(minutes / 2));
    var got = {};
    for (var i = 0; i < count; i++) {
      var item = z.gather[rnd(0, z.gather.length - 1)];
      got[item] = (got[item] || 0) + 1;
      add(item, 1);
    }
    var xp = Math.floor(count * (1 + Math.floor(z.level / 3)) / 2);
    gainXp(xp);
    var parts = Object.keys(got).map(function (k) { return got[k] + " " + itemName(k); });
    log("While you were away (" + Math.floor(minutes) + " min), the tide pools yielded " + parts.join(", ") + " and " + xp + " XP.", "info");
  }

  /* ---------- menu / HUD DOM ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function button(text, cls, fn, disabled) {
    var b = el("button", cls, text);
    b.type = "button";
    b.disabled = !!disabled;
    b.addEventListener("click", fn);
    return b;
  }
  function bar(prefix, cur, max) {
    $(prefix + "-fill").style.width = clamp((cur / max) * 100, 0, 100) + "%";
    $(prefix + "-text").textContent = Math.max(0, Math.ceil(cur)) + "/" + max;
  }

  function openMenu(tab) {
    if (mode !== "world") return;
    menuOpen = true;
    keys = {};
    if (tab) menuTab = tab;
    render();
  }
  function closeMenu() { $("ff").focus({ preventScroll: true }); menuOpen = false; render(); }

  function tabItems(body) {
    var list = el("ul", "ff-list");
    var keysInv = Object.keys(s.inv).filter(function (k) { return s.inv[k] > 0 && ITEMS[k]; });
    if (!keysInv.length) list.appendChild(el("li", "empty", "Empty. Swim onto glowing finds to gather."));
    keysInv.forEach(function (k) {
      var li = el("li");
      li.appendChild(el("span", "", ITEMS[k][0] + " " + ITEMS[k][1]));
      li.appendChild(el("span", "", "×" + s.inv[k]));
      if (recipe(k) && recipe(k).heal) li.appendChild(button("Use", "ff-btn", function () { useConsumable(k); }, s.hp >= maxHp()));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabForge(body) {
    var list = el("ul", "ff-list ff-recipes");
    RECIPES.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("strong", "", r.name));
      li.appendChild(el("span", "dim", r.desc));
      var cost = el("span", "dim", "Needs: ");
      Object.keys(r.cost).forEach(function (k, i) {
        var have = s.inv[k] || 0;
        if (i) cost.appendChild(document.createTextNode(", "));
        cost.appendChild(el("span", have < r.cost[k] ? "short" : "", ITEMS[k][0] + " " + itemName(k) + " " + have + "/" + r.cost[k]));
      });
      li.appendChild(cost);
      li.appendChild(button("Craft", "ff-btn", function () { craft(r.id); }, !canCraft(r) || s.weapon === r.id || s.armor === r.id));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabStatus(body) {
    var dl = el("dl", "ff-stats");
    [["Level", s.level], ["Attack", atk()], ["Defense", def()], ["Pearls", s.gold], ["Tide shards", s.shards],
      ["Weapon", s.weapon ? recipe(s.weapon).name : "none"], ["Armor", s.armor ? recipe(s.armor).name : "none"]].forEach(function (p) {
      var d = el("div");
      d.appendChild(el("dt", "", p[0]));
      d.appendChild(el("dd", "", String(p[1])));
      dl.appendChild(d);
    });
    body.appendChild(dl);
    body.appendChild(el("h3", "", "Recent events"));
    var ol = el("ol", "ff-log");
    s.log.slice(0, 15).forEach(function (e) { ol.appendChild(el("li", e.c, e.m)); });
    body.appendChild(ol);
  }

  function tabQuests(body) {
    var list = el("ul", "ff-list ff-quests");
    ACHIEVEMENTS.forEach(function (a) {
      var done = !!s.ach[a.id];
      var li = el("li", done ? "done" : "");
      li.appendChild(el("strong", "", (done ? "🏅 " : "▫️ ") + a.name));
      li.appendChild(el("span", "dim", a.desc));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabTravel(body) {
    body.appendChild(el("p", "dim", "Walk onto the 🌀 portal in any zone to open this list."));
    var list = el("ul", "ff-list");
    ZONES.forEach(function (z) {
      var li = el("li");
      var locked = s.level < z.level;
      li.appendChild(el("span", "", (locked ? "🔒 " : "") + z.name + " (Lv " + z.level + ")" + (z.id === s.zone ? " · here" : "")));
      li.appendChild(button("Go", "ff-btn", function () { travel(z.id); }, locked || z.id === s.zone));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabRebirth(body) {
    var ready = s.level >= REBIRTH_LEVEL;
    body.appendChild(el("p", "", ready
      ? "Rebirth now for " + rebirthShards() + " Tide shard(s): +10% attack and XP each, permanently."
      : "Reach level " + REBIRTH_LEVEL + " to rebirth for Tide shards (+10% attack and XP each, permanently)."));
    body.appendChild(button("Rebirth", "ff-btn", rebirth, !ready));
  }

  function tabOptions(body) {
    body.appendChild(button(s.mute ? "🔇 Sound off" : "🔊 Sound on", "ff-btn", function () { s.mute = !s.mute; save(); render(); }));
    body.appendChild(document.createTextNode(" "));
    body.appendChild(button("Reset progress", "ff-btn", function () {
      if (window.confirm("Erase all progress, including Tide shards?")) {
        s = fresh();
        log("A new dive begins.", "info");
        enterZone("shallows", true);
        render();
      }
    }));
    body.appendChild(el("p", "dim", "Controls: arrows or WASD to swim, M or Esc for the menu. In battle: arrows and Enter, or tap."));
  }

  var TAB_FN = { items: tabItems, forge: tabForge, status: tabStatus, quests: tabQuests, travel: tabTravel, rebirth: tabRebirth, options: tabOptions };

  function renderMenu() {
    var menu = $("menu");
    var restoreTabFocus = menu.contains(document.activeElement);
    menu.hidden = !menuOpen;
    if (!menuOpen) return;
    var nav = $("menu-nav");
    nav.textContent = "";
    var selectedTab;
    TABS.forEach(function (t) {
      var b = button(t[1], "ff-tab", function () { menuTab = t[0]; render(); });
      b.setAttribute("aria-pressed", String(menuTab === t[0]));
      if (menuTab === t[0]) selectedTab = b;
      nav.appendChild(b);
    });
    nav.appendChild(button("Close", "ff-tab ff-close", closeMenu));
    var body = $("menu-body");
    body.textContent = "";
    body.appendChild(el("h2", "", TABS.filter(function (t) { return t[0] === menuTab; })[0][1]));
    TAB_FN[menuTab](body);
    if (restoreTabFocus && selectedTab) selectedTab.focus({ preventScroll: true });
  }

  function renderHud() {
    bar("hp", s.hp, maxHp());
    $("hp-fill").parentNode.setAttribute("aria-label", "Health: " + Math.max(0, Math.ceil(s.hp)) + " of " + maxHp());
    bar("xp", s.xp, xpNeeded());
    $("st-level").textContent = s.level;
    $("st-gold").textContent = s.gold;
    $("zone-name").textContent = zone().name;
  }

  function renderBattleMenu() {
    var host = $("battle-menu");
    if (host.contains(document.activeElement)) $("ff").focus({ preventScroll: true });
    host.hidden = !battle;
    host.textContent = "";
    if (!battle) return;
    var opts = battleOptions();
    battle.cmd = clamp(battle.cmd, 0, opts.length - 1);
    opts.forEach(function (o, i) {
      var b = button((i === battle.cmd ? "▶ " : "") + o.label, "ff-opt", o.fn, o.disabled || battle.busy || battle.over);
      b.addEventListener("mouseenter", function () { battle.cmd = i; });
      b.addEventListener("focus", function () {
        if (!battle) return;
        battle.cmd = i;
        Array.prototype.forEach.call(host.children, function (option, index) {
          option.textContent = (index === battle.cmd ? "▶ " : "") + opts[index].label;
        });
      });
      host.appendChild(b);
    });
  }

  function renderGameStatus() {
    var worldStatus = $("world-status");
    var battleStatus = $("battle-status");
    if (mode === "battle" && enemy) {
      if (worldStatus.textContent) worldStatus.textContent = "";
      var battleText = enemy.def.name + (enemy.boss ? ", boss. " : ". ") +
        "Enemy health: " + Math.max(0, Math.ceil(enemy.hp)) + " of " + enemy.def.hp + ". " +
        "Your health: " + Math.max(0, Math.ceil(s.hp)) + " of " + maxHp() + ".";
      if (battleStatus.textContent !== battleText) battleStatus.textContent = battleText;
      return;
    }
    if (battleStatus.textContent) battleStatus.textContent = "";
    if (!world) { if (worldStatus.textContent) worldStatus.textContent = ""; return; }
    var directions = [
      ["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]
    ].map(function (d) {
      var x = hero.x + d[1], y = hero.y + d[2];
      return d[0] + " " + (x < 0 || y < 0 || x >= MW || y >= MH || world.map[y][x] === 1 ? "wall" : "clear");
    });
    var nodes = world.nodes.filter(function (n) { return !n.gone; }).map(function (n) {
      return ITEMS[n.item][1] + " at column " + (n.x + 1) + ", row " + (n.y + 1);
    });
    var foes = world.foes.filter(function (f) { return !f.dead; }).map(function (f) {
      return f.def.name + " at column " + (f.x + 1) + ", row " + (f.y + 1);
    });
    var text = zone().name + ". You are at column " + (hero.x + 1) + ", row " + (hero.y + 1) + ". " +
      "Adjacent tiles: " + directions.join(", ") + ". ";
    text += "Gather nodes: " + (nodes.length ? nodes.join("; ") : "none") + ". ";
    text += "Foes: " + (foes.length ? foes.join("; ") : "none") + ". ";
    text += world.boss.dead ? "The boss is defeated. " :
      "Boss " + zone().boss.name + " at column " + (world.boss.x + 1) + ", row " + (world.boss.y + 1) + ". ";
    text += "Portal at column " + (world.portal.x + 1) + ", row " + (world.portal.y + 1) + ". " +
      "Swim with the arrow keys or WASD.";
    if (worldStatus.textContent !== text) worldStatus.textContent = text;
  }

  function render() {
    renderHud();
    var lg = $("log");
    lg.textContent = "";
    s.log.slice(0, 3).reverse().forEach(function (e) { lg.appendChild(el("p", e.c, e.m)); });
    renderBattleMenu();
    renderMenu();
    $("ff").classList.toggle("in-battle", mode === "battle");
    renderGameStatus();
  }

  /* ---------- drawing ---------- */
  function emoji(ch, x, y, size) {
    ctx.font = size + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(ch, x, y);
  }
  function shadow(x, y, w) {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(x, y, w, w / 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawFx(space, t) {
    fx = fx.filter(function (f) { return t - f.t0 < 900; });
    fx.forEach(function (f) {
      if (f.space !== space) return;
      var k = (t - f.t0) / 900;
      ctx.globalAlpha = 1 - k;
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 1, f.y - k * 30 + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - k * 30);
      ctx.globalAlpha = 1;
    });
  }

  function drawWorld(t) {
    var th = zone().theme;
    var camX = clamp(hero.x * T + T / 2 - W / 2, 0, MW * T - W);
    var camY = clamp(hero.y * T + T / 2 - H / 2, 0, MH * T - H);
    camX = Math.round(camX); camY = Math.round(camY);
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(-camX, -camY);
    var x0 = Math.floor(camX / T), y0 = Math.floor(camY / T);
    var x, y;
    for (y = y0; y <= Math.min(MH - 1, y0 + VH); y++) for (x = x0; x <= Math.min(MW - 1, x0 + VW); x++) {
      if (world.map[y][x] === 1) {
        ctx.fillStyle = th.wall;
        ctx.fillRect(x * T, y * T, T, T);
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.fillRect(x * T, y * T, T, 4);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fillRect(x * T, y * T + T - 5, T, 5);
        if ((x * 31 + y * 17) % 3 === 0) { ctx.fillStyle = "#fff"; emoji(th.deco, x * T + T / 2, y * T + T / 2, 16); }
      } else {
        ctx.fillStyle = (x + y) & 1 ? th.a : th.b;
        ctx.fillRect(x * T, y * T, T, T);
        if ((x * 7 + y * 13) % 5 === 0) { ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(x * T + 6, y * T + 9, 3, 2); ctx.fillRect(x * T + 15, y * T + 16, 2, 2); }
      }
    }
    var bob = reduceMotion ? 0 : Math.sin(t / 280) * 1.5;
    var p = world.portal;
    ctx.fillStyle = "rgba(120,200,255," + (0.25 + (reduceMotion ? 0 : 0.15 * Math.sin(t / 400))) + ")";
    ctx.beginPath(); ctx.arc(p.x * T + T / 2, p.y * T + T / 2, T / 1.6, 0, Math.PI * 2); ctx.fill();
    emoji("🌀", p.x * T + T / 2, p.y * T + T / 2, 20);
    world.nodes.forEach(function (n) {
      if (n.gone) return;
      var pulse = reduceMotion ? 0.3 : 0.3 + 0.2 * Math.sin(t / 250 + n.x);
      ctx.fillStyle = "rgba(255,255,160," + pulse + ")";
      ctx.beginPath(); ctx.arc(n.x * T + T / 2, n.y * T + T / 2, T / 2.2, 0, Math.PI * 2); ctx.fill();
      emoji(ITEMS[n.item][0], n.x * T + T / 2, n.y * T + T / 2 + bob, 16);
    });
    if (!world.boss.dead) {
      var b = world.boss;
      ctx.strokeStyle = "rgba(248,113,113," + (reduceMotion ? 0.8 : 0.5 + 0.4 * Math.sin(t / 200)) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x * T + T / 2, b.y * T + T / 2, T * 0.9, 0, Math.PI * 2); ctx.stroke();
      shadow(b.x * T + T / 2, b.y * T + T - 2, 14);
      emoji(zone().boss.icon, b.x * T + T / 2, b.y * T + T / 2 + bob, 34);
    }
    world.foes.forEach(function (f) {
      if (f.dead) return;
      shadow(f.x * T + T / 2, f.y * T + T - 3, 8);
      emoji(f.def.icon, f.x * T + T / 2, f.y * T + T / 2 + bob, 20);
    });
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.arc(hero.x * T + T / 2, hero.y * T + T / 2, T / 2, 0, Math.PI * 2); ctx.fill();
    shadow(hero.x * T + T / 2, hero.y * T + T - 3, 9);
    emoji("🐙", hero.x * T + T / 2, hero.y * T + T / 2 + bob, 22);
    drawFx("world", t);
    ctx.restore();

    var zi = ZONES.indexOf(zone());
    var cx = hero.x * T + T / 2 - camX, cy = hero.y * T + T / 2 - camY;
    var grad = ctx.createRadialGradient(cx, cy, 70, cx, cy, 280);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,12," + (0.12 + 0.12 * zi) + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    var age = t - banner.t0;
    if (age < 2200) {
      ctx.globalAlpha = age > 1500 ? 1 - (age - 1500) / 700 : 1;
      ctx.fillStyle = "rgba(10,26,92,0.85)";
      ctx.fillRect(W / 2 - 110, 54, 220, 34);
      ctx.strokeStyle = "#dfe6ff"; ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 110, 54, 220, 34);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(zone().name, W / 2, 71);
      ctx.globalAlpha = 1;
    }
  }

  function ffBox(x, y, w, h) {
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#1a3fb5"); g.addColorStop(1, "#0a1a5c");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#dfe6ff"; ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  function drawBattle(t) {
    var th = zone().theme;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, th.bg); g.addColorStop(1, th.a);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = th.b;
    ctx.fillRect(0, H * 0.58, W, H * 0.42);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (var i = 0; i < 8; i++) ctx.fillRect(i * 70 + 10, H * 0.62 + 12 + (i % 3) * 18, 40, 3);

    var since = t - battle.started;
    var slide = clamp(since / 350, 0, 1);
    var bob = reduceMotion ? 0 : Math.sin(t / 320) * 3;
    var hitAge = t - battle.hitT, hurtAge = t - battle.hurtT;
    var ex = 130 - (1 - slide) * 200 + (!reduceMotion && hitAge < 250 ? Math.sin(hitAge / 18) * 6 : 0);
    var hx = 370 + (1 - slide) * 200 + (!reduceMotion && hurtAge < 250 ? Math.sin(hurtAge / 18) * 6 : 0);
    var big = enemy.boss ? 96 : 68;
    shadow(130, 165, enemy.boss ? 46 : 32);
    ctx.globalAlpha = enemy.hp <= 0 ? clamp(1 - (t - battle.hitT) / 600, 0, 1) : 1;
    emoji(enemy.def.icon, ex, 112 + bob, big);
    ctx.globalAlpha = 1;
    shadow(370, 170, 28);
    emoji("🐙", hx, 132 + bob, 56);
    if (hitAge < 120) { ctx.fillStyle = "rgba(255,255,255," + (0.5 - hitAge / 240) + ")"; ctx.fillRect(0, 0, W, H); }
    if (hurtAge < 160) { ctx.fillStyle = "rgba(248,113,113," + (0.4 - hurtAge / 400) + ")"; ctx.fillRect(0, 0, W, H); }

    ffBox(8, 8, 190, 44);
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText((enemy.boss ? "★ " : "") + enemy.def.name, 18, 26);
    ctx.fillStyle = "#000"; ctx.fillRect(18, 33, 170, 9);
    ctx.fillStyle = "#f87171"; ctx.fillRect(18, 33, 170 * clamp(enemy.hp / enemy.def.hp, 0, 1), 9);

    ffBox(W - 150, H - 120, 142, 40);
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif";
    ctx.fillText("Octopus  Lv " + s.level, W - 142, H - 104);
    ctx.fillStyle = "#000"; ctx.fillRect(W - 142, H - 94, 126, 8);
    ctx.fillStyle = "#34d399"; ctx.fillRect(W - 142, H - 94, 126 * clamp(s.hp / maxHp(), 0, 1), 8);
    ctx.fillStyle = "#fff"; ctx.font = "10px monospace"; ctx.textAlign = "right";
    ctx.fillText(Math.max(0, s.hp) + "/" + maxHp(), W - 16, H - 84);
    drawFx("screen", t);
  }

  function frame() {
    var t = now();
    if (mode === "world" && !menuOpen) updateWorld(t);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (mode === "battle" && battle) drawBattle(t); else drawWorld(t);
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  var DIRS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (mode === "battle" && battle) {
      var opts = battleOptions();
      if (k === "ArrowUp" || k === "w") battle.cmd = (battle.cmd + opts.length - 1) % opts.length;
      else if (k === "ArrowDown" || k === "s") battle.cmd = (battle.cmd + 1) % opts.length;
      else if (k === "Enter" || k === " " || k === "z" || k === "Z") {
        var o = opts[battle.cmd];
        if (o && !o.disabled && !battle.busy && !battle.over) o.fn();
      } else if ((k === "Escape" || k === "x" || k === "X") && battle.sub) { battle.sub = null; battle.cmd = 0; }
      else return;
      e.preventDefault();
      renderBattleMenu();
      return;
    }
    if (menuOpen) {
      if (k === "Escape" || k === "m" || k === "M") { e.preventDefault(); closeMenu(); }
      return;
    }
    if (k === "m" || k === "M" || k === "Escape") { e.preventDefault(); openMenu(); return; }
    if (DIRS[k]) { e.preventDefault(); keys[DIRS[k]] = true; if (!e.repeat) taps[DIRS[k]] = true; }
  }
  function onKeyUp(e) { if (DIRS[e.key]) keys[DIRS[e.key]] = false; }

  function bindDpad() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-dir]"), function (b) {
      var d = b.getAttribute("data-dir");
      var stop = function () { keys[d] = false; };
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); if (mode === "world" && !menuOpen) { keys[d] = true; taps[d] = true; } });
      b.addEventListener("pointerup", stop);
      b.addEventListener("pointerleave", stop);
      b.addEventListener("pointercancel", stop);
    });
  }

  var ff = $("ff");
  ff.addEventListener("keydown", onKeyDown);
  ff.addEventListener("keyup", onKeyUp);
  function clearInput() { keys = {}; taps = {}; }
  ff.addEventListener("focusout", function (e) {
    if (!ff.contains(e.relatedTarget)) clearInput();
  });
  window.addEventListener("blur", clearInput);
  ff.addEventListener("pointerdown", function (e) { if (e.target === canvas) ff.focus({ preventScroll: true }); });
  $("btn-menu").addEventListener("click", function () { if (menuOpen) closeMenu(); else openMenu(); });
  bindDpad();

  canvas.width = W * SCALE;
  canvas.height = H * SCALE;

  if (!s.log.length) log("Welcome to Tidal Forge. Swim with the arrow keys, gather glowing finds, defeat foes, beat the boss.", "info");
  offlineProgress();
  enterZone(s.zone, true);
  checkAchievements();
  save();
  render();
  requestAnimationFrame(frame);
})();
