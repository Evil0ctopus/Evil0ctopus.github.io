(function () {
  "use strict";

  var SAVE_KEY = "heroes-of-the-reef-v1";
  var SKILLS = ["farming", "hunting", "fighting", "gathering", "crafting"];
  var SLOTS = ["weapon", "offhand", "head", "chest", "legs", "ring"];
  var RARITY = ["common", "uncommon", "rare", "epic", "legendary"];
  var RMULT = [1, 1.25, 1.55, 2, 2.7];
  var TIERS = [[80, "Void"], [60, "Mythic"], [40, "Runed"], [25, "Tempered"], [12, "Fine"]];

  // base: hp, mp, atk, def, mag, spd. bonus: extra XP multiplier per skill.
  var CLASSES = {
    knight: { name: "Knight", blurb: "Tough front-liner. Great at gathering ore.", base: { hp: 60, mp: 10, atk: 7, def: 6, mag: 1, spd: 3 }, grow: { hp: 8, mp: 1, atk: 1.5, def: 1.5, mag: 0, spd: 0.3 }, bonus: { gathering: 1.25, crafting: 1.15 }, ability: { name: "Shield Bash", cost: 6, desc: "Hit for 1.3x ATK and stun the foe for a turn." }, colors: { skin: "#f1c27d", main: "#94a3b8", trim: "#e2e8f0", hair: "#78350f" }, prop: "sword", start: { weapon: "sword", offhand: "shield", chest: "mail" } },
    wizard: { name: "Wizard", blurb: "Glass cannon with huge magic. Good at crafting.", base: { hp: 38, mp: 40, atk: 3, def: 2, mag: 9, spd: 4 }, grow: { hp: 5.5, mp: 4, atk: 0.4, def: 0.8, mag: 2.4, spd: 0.3 }, bonus: { crafting: 1.3, farming: 1.1 }, ability: { name: "Fireball", cost: 8, desc: "Burn for 2.3x MAG damage." }, colors: { skin: "#f1c27d", main: "#6d28d9", trim: "#c4b5fd", hair: "#e5e7eb" }, prop: "staff", start: { weapon: "staff", head: "hat", chest: "robe" } },
    assassin: { name: "Assassin", blurb: "Fast, high crits. Great at hunting.", base: { hp: 44, mp: 18, atk: 8, def: 3, mag: 2, spd: 9 }, grow: { hp: 5, mp: 2, atk: 1.8, def: 0.8, mag: 0.2, spd: 0.7 }, bonus: { hunting: 1.3, gathering: 1.1 }, ability: { name: "Backstab", cost: 7, desc: "Strike for 2.6x ATK; always crits." }, colors: { skin: "#d6a77a", main: "#1f2937", trim: "#ef4444", hair: "#111827" }, prop: "dagger", start: { weapon: "dagger", head: "hood", chest: "leathervest" } },
    ranger: { name: "Ranger", blurb: "Bow and traps. Great at hunting and farming.", base: { hp: 48, mp: 20, atk: 7, def: 4, mag: 2, spd: 6 }, grow: { hp: 6, mp: 2, atk: 1.5, def: 1, mag: 0.2, spd: 0.5 }, bonus: { hunting: 1.2, farming: 1.2 }, ability: { name: "Multishot", cost: 7, desc: "Fire 3 arrows for 0.9x ATK each." }, colors: { skin: "#f1c27d", main: "#166534", trim: "#a16207", hair: "#92400e" }, prop: "bow", start: { weapon: "bow", head: "hood", chest: "leathervest" } },
    cleric: { name: "Cleric", blurb: "Smites and heals. Great at farming herbs.", base: { hp: 52, mp: 30, atk: 4, def: 4, mag: 7, spd: 4 }, grow: { hp: 6, mp: 3, atk: 0.8, def: 1, mag: 1.5, spd: 0.3 }, bonus: { farming: 1.3, gathering: 1.1 }, ability: { name: "Holy Smite", cost: 8, desc: "Deal 1.6x MAG and heal for half the damage." }, colors: { skin: "#f1c27d", main: "#f8fafc", trim: "#fbbf24", hair: "#a16207" }, prop: "mace", start: { weapon: "mace", offhand: "shield", chest: "robe" } },
    necromancer: { name: "Necromancer", blurb: "Drains life with dark magic. Great at crafting from bones.", base: { hp: 40, mp: 36, atk: 3, def: 2, mag: 9, spd: 4 }, grow: { hp: 5.5, mp: 4, atk: 0.4, def: 0.8, mag: 2.4, spd: 0.3 }, bonus: { crafting: 1.2, hunting: 1.2 }, ability: { name: "Soul Drain", cost: 8, desc: "Deal 1.8x MAG and heal for 60% of the damage." }, colors: {}, prop: "staff", start: { weapon: "staff", head: "hood", chest: "robe" } },
    pirate: { name: "Pirate", blurb: "Brash duelist with lucky plunder. Great at fighting.", base: { hp: 52, mp: 14, atk: 8, def: 4, mag: 1, spd: 6 }, grow: { hp: 6, mp: 1, atk: 1.6, def: 1.1, mag: 0.1, spd: 0.5 }, bonus: { fighting: 1.3, gathering: 1.1 }, ability: { name: "Cutlass Flurry", cost: 7, desc: "Slash twice for 1.5x ATK each." }, colors: {}, prop: "sword", start: { weapon: "sword", head: "hood", chest: "leathervest" } },
    farmer: { name: "Farmer", blurb: "Hardy and resourceful. Master of farming and gathering.", base: { hp: 58, mp: 16, atk: 6, def: 5, mag: 2, spd: 4 }, grow: { hp: 7, mp: 2, atk: 1.2, def: 1.2, mag: 0.3, spd: 0.4 }, bonus: { farming: 1.4, gathering: 1.2 }, ability: { name: "Harvest Swing", cost: 6, desc: "Hit for 1.5x ATK and recover 8 HP." }, colors: {}, prop: "mace", start: { weapon: "mace", head: "hat", chest: "leathervest" } }
  };

  // Gear templates. Stats are for common rarity; scaled by rarity on craft/drop.
  var GEAR = {
    sword: { n: "Iron Sword", slot: "weapon", s: { atk: 4 } },
    staff: { n: "Oak Staff", slot: "weapon", s: { mag: 4 } },
    dagger: { n: "Steel Dagger", slot: "weapon", s: { atk: 3, spd: 2 } },
    bow: { n: "Short Bow", slot: "weapon", s: { atk: 4, spd: 1 } },
    mace: { n: "Blessed Mace", slot: "weapon", s: { atk: 2, mag: 2 } },
    shield: { n: "Wood Shield", slot: "offhand", s: { def: 3 } },
    hat: { n: "Wizard Hat", slot: "head", s: { mag: 2, mp: 5 } },
    hood: { n: "Cloth Hood", slot: "head", s: { def: 1, spd: 1 } },
    helm: { n: "Iron Helm", slot: "head", s: { def: 2, hp: 5 } },
    robe: { n: "Cloth Robe", slot: "chest", s: { def: 1, mag: 1, mp: 5 } },
    leathervest: { n: "Leather Vest", slot: "chest", s: { def: 2, spd: 1 } },
    mail: { n: "Chain Mail", slot: "chest", s: { def: 4, hp: 8 } },
    boots: { n: "Leather Boots", slot: "legs", s: { def: 1, spd: 1 } },
    greaves: { n: "Iron Greaves", slot: "legs", s: { def: 3, hp: 5 } },
    ring: { n: "Copper Ring", slot: "ring", s: { hp: 6, mp: 3 } },
    ringpow: { n: "Ring of Might", slot: "ring", s: { atk: 2, mag: 2 } },
    bigsword: { n: "Steel Greatsword", slot: "weapon", s: { atk: 8 } },
    arcstaff: { n: "Crystal Staff", slot: "weapon", s: { mag: 8, mp: 8 } },
    fang: { n: "Fang Blade", slot: "weapon", s: { atk: 6, spd: 3 } }
  };

  var MATS = { wheat: "Wheat", herb: "Herb", wood: "Wood", ore: "Iron Ore", hide: "Hide", meat: "Meat", bone: "Bone", crystal: "Crystal", essence: "Essence" };

  // craft: gear id, needed crafting level, mats
  var RECIPES = [
    { id: "boots", lv: 1, cost: { hide: 3 } },
    { id: "hood", lv: 1, cost: { hide: 2, herb: 1 } },
    { id: "ring", lv: 2, cost: { ore: 2, crystal: 1 } },
    { id: "helm", lv: 3, cost: { ore: 4 } },
    { id: "greaves", lv: 4, cost: { ore: 5, hide: 2 } },
    { id: "mail", lv: 5, cost: { ore: 6, hide: 3 } },
    { id: "ringpow", lv: 6, cost: { ore: 3, crystal: 3 } },
    { id: "fang", lv: 7, cost: { bone: 6, ore: 3 } },
    { id: "bigsword", lv: 8, cost: { ore: 10, wood: 4 } },
    { id: "arcstaff", lv: 8, cost: { wood: 6, crystal: 6 } },
    { id: "bigsword", lv: 15, cost: { ore: 8, essence: 3 }, minR: 2, tag: "Essence-forged" },
    { id: "arcstaff", lv: 15, cost: { crystal: 6, essence: 3 }, minR: 2, tag: "Essence-forged" },
    { id: "mail", lv: 20, cost: { ore: 8, hide: 4, essence: 4 }, minR: 2, tag: "Essence-forged" },
    { id: "ringpow", lv: 25, cost: { crystal: 4, essence: 5 }, minR: 3, tag: "Essence-forged" },
    { id: "helm", lv: 30, cost: { ore: 10, essence: 6 }, minR: 3, tag: "Essence-forged" },
    { id: "greaves", lv: 40, cost: { ore: 12, hide: 6, essence: 8 }, minR: 3, tag: "Essence-forged" }
  ];

  // Fourteen bosses roam the world map (positions live in heroes-world.js). Each drops two unique legendary items.
  var UNIQ = [
    ["slime_king", "u_slime_blade", "Gelatin Blade", "weapon", { atk: 6, hp: 6 }],
    ["slime_king", "u_slime_crown", "Slime Crown", "head", { def: 3, hp: 10, mp: 5 }],
    ["goblin_chief", "u_chief_cleaver", "Chief's Cleaver", "weapon", { atk: 9, spd: 1 }],
    ["goblin_chief", "u_chief_buckler", "Chief's Buckler", "offhand", { def: 6, hp: 8 }],
    ["stone_golem", "u_golem_maul", "Golem Maul", "weapon", { atk: 12, def: 2 }],
    ["stone_golem", "u_golem_plate", "Golem Plate", "chest", { def: 9, hp: 20 }],
    ["shadow_lord", "u_shadow_dagger", "Shadow Reaver", "weapon", { atk: 16, spd: 4 }],
    ["shadow_lord", "u_shadow_mail", "Shadow Mail", "chest", { def: 11, spd: 3, hp: 24 }],
    ["frost_wyrm", "u_frost_staff", "Frostbite Staff", "weapon", { mag: 13, mp: 14 }],
    ["frost_wyrm", "u_frost_aegis", "Frost Aegis", "offhand", { def: 8, mag: 3, hp: 10 }],
    ["gilded_drake", "u_sun_blade", "Sunscar Blade", "weapon", { atk: 15, spd: 3 }],
    ["gilded_drake", "u_sun_greaves", "Sunscar Greaves", "legs", { def: 7, spd: 3, hp: 10 }],
    ["lich_king", "u_lich_staff", "Lich's Scepter", "weapon", { mag: 17, mp: 18 }],
    ["lich_king", "u_lich_crown", "Lich Crown", "head", { mag: 8, def: 5, mp: 20 }],
    ["elder_dragon", "u_dragon_fang", "Dragonfang", "weapon", { atk: 19, spd: 3, hp: 10 }],
    ["elder_dragon", "u_dragon_scale", "Dragonscale Plate", "chest", { def: 14, hp: 35 }],
    ["mech_titan", "u_titan_spear", "Titan Spear", "weapon", { atk: 22, def: 3 }],
    ["mech_titan", "u_titan_shield", "Titan Bulwark", "offhand", { def: 14, hp: 25 }],
    ["overmind", "u_overmind_orb", "Overmind Orb", "weapon", { mag: 24, mp: 30 }],
    ["overmind", "u_overmind_ring", "Overmind Ring", "ring", { atk: 7, mag: 7, hp: 30 }],
    ["orc_warlord", "u_warlord_axe", "Warlord's Axe", "weapon", { atk: 13, def: 2 }],
    ["orc_warlord", "u_warlord_helm", "Warlord's Helm", "head", { def: 6, atk: 2, hp: 14 }],
    ["bone_dragon", "u_bone_bow", "Bonewing Bow", "weapon", { atk: 17, spd: 4 }],
    ["bone_dragon", "u_bone_greaves", "Bonewing Greaves", "legs", { def: 8, spd: 3, hp: 16 }],
    ["amethyst_wyrm", "u_amethyst_staff", "Amethyst Staff", "weapon", { mag: 21, mp: 24 }],
    ["amethyst_wyrm", "u_amethyst_ring", "Amethyst Signet", "ring", { mag: 9, atk: 4, hp: 26 }],
    ["shadow_dragon", "u_umbral_blade", "Umbral Fang", "weapon", { atk: 25, spd: 6 }],
    ["shadow_dragon", "u_umbral_mail", "Umbral Mail", "chest", { def: 16, spd: 4, hp: 40 }],
    ["verdant_drake", "u_verdant_bow", "Verdant Longbow", "weapon", { atk: 7, spd: 3 }],
    ["verdant_drake", "u_verdant_boots", "Verdant Treads", "legs", { def: 3, spd: 3, hp: 8 }],
    ["glacial_dragon", "u_glacial_blade", "Glacial Edge", "weapon", { atk: 18, mag: 4 }],
    ["glacial_dragon", "u_glacial_helm", "Glacial Crown", "head", { def: 9, mag: 4, hp: 22 }],
    ["crimson_dragon", "u_crimson_axe", "Crimson Cleaver", "weapon", { atk: 22, spd: 3 }],
    ["crimson_dragon", "u_crimson_mail", "Crimson Scalemail", "chest", { def: 14, atk: 4, hp: 34 }],
    ["tempest_dragon", "u_tempest_staff", "Tempest Staff", "weapon", { mag: 25, mp: 28 }],
    ["tempest_dragon", "u_tempest_ring", "Tempest Band", "ring", { mag: 10, spd: 5, hp: 30 }]
  ];
  var BOSS_DROPS = {};
  UNIQ.forEach(function (u) { GEAR[u[1]] = { n: u[2], slot: u[3], s: u[4], u: 1 }; (BOSS_DROPS[u[0]] = BOSS_DROPS[u[0]] || []).push(u[1]); });
  var UNIQ_IDS = UNIQ.map(function (u) { return u[1]; });

  // ---------- pixel art (RPG Pixel Pack by JaiGod, CC0; 32x32 sprites; Kenney Tiny Dungeon for a few icons) ----------
  var PACK = "assets/heroes/pack/";
  var SHEET = new Image();
  var IMGS = {};
  var GEAR_TILE = { boots: 73, greaves: 102, ring: 101, ringpow: 101 };
  var GEAR_IMG = ["boots", "greaves", "ring", "ringpow", "sword", "bigsword", "dagger", "fang", "staff", "arcstaff", "bow", "mace", "shield", "hat", "hood", "helm", "robe", "leathervest", "mail"];
  GEAR_IMG = GEAR_IMG.concat(UNIQ_IDS);

  function img(path) {
    if (!IMGS[path]) IMGS[path] = new Image();
    return IMGS[path];
  }
  function drawImg(canvas, im, size) {
    canvas.width = canvas.height = 32;
    var c = canvas.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 32, 32);
    c.drawImage(im, 0, 0);
    canvas.style.width = canvas.style.height = size + "px";
  }
  function drawTile(canvas, idx, size) {
    canvas.width = canvas.height = 16;
    var c = canvas.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 16, 16);
    c.drawImage(SHEET, (idx % 12) * 16, Math.floor(idx / 12) * 16, 16, 16, 0, 0, 16, 16);
    canvas.style.width = canvas.style.height = size + "px";
  }
  // Animated sprites. Character sheets: 6 cols, rows idle 0 / attack 9 / hurt 12. Creature sheets: 5 cols, rows idle 0 / attack 2 / hurt 3.
  var ROWS = { char: { idle: [0, 4], attack: [9, 4], hurt: [12, 2] }, creature: { idle: [0, 4], attack: [2, 4], hurt: [3, 2] } };
  var anims = [];
  var fx = {};
  function drawAnim(canvas, im, kind, size, who, fs) {
    fs = fs || 32;
    canvas.width = canvas.height = fs;
    canvas.style.width = canvas.style.height = size + "px";
    anims.push({ canvas: canvas, im: im, kind: kind, who: who, fs: fs });
    paint(anims[anims.length - 1], Date.now());
  }
  function paint(a, now) {
    var e = a.who && fx[a.who], state = "idle", f;
    if (e && now >= e.t && now - e.t < 150 * ROWS[a.kind][e.state][1]) { state = e.state; f = Math.floor((now - e.t) / 150); }
    else f = Math.floor(now / 160);
    var r = ROWS[a.kind][state];
    var c = a.canvas.getContext("2d");
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, a.fs, a.fs);
    c.drawImage(a.im, (f % r[1]) * a.fs, r[0] * a.fs, a.fs, a.fs, 0, 0, a.fs, a.fs);
    if (a.over) a.over(c, state, f);
  }
  setInterval(function () {
    var now = Date.now();
    anims = anims.filter(function (a) { return document.body.contains(a.canvas); });
    anims.forEach(function (a) { paint(a, now); });
  }, 80);
  var BIOMES = HeroesWorld.BIOMES;
  // Ground tiles are row 0 of each tileset (8 columns); picked from a per-fight seed so the scene is stable between renders.
  function backdrop(biome, seed) {
    var cv = document.createElement("canvas"), w = 10, h = 4;
    cv.width = w * 32; cv.height = h * 32;
    var c = cv.getContext("2d"), im = img(PACK + "env/" + biome + ".png"), s = seed;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      s = (s * 9301 + 49297) % 233280;
      var col = s / 233280 < 0.6 ? s % 4 : 4 + s % 4;
      c.drawImage(im, col * 32, 0, 32, 32, x * 32, y * 32, 32, 32);
    }
    return cv.toDataURL();
  }
  var GLOW = ["", "#4ade80", "#60a5fa", "#c084fc", "#fbbf24"];
  function drawHero(canvas, id, size, who) {
    drawAnim(canvas, img(PACK + "chars/" + id + ".png"), "char", size, who);
    if (!S || S.cls !== id) return;
    var best = 0;
    SLOTS.forEach(function (sl) { if (S.eq[sl] && S.eq[sl].r > best) best = S.eq[sl].r; });
    canvas.style.filter = best ? "drop-shadow(0 0 4px " + GLOW[best] + ")" : "";
    var w = S.eq.weapon, o = S.eq.offhand;
    anims[anims.length - 1].over = function (c, state, f) {
      var bob = state === "attack" ? (f % 2 ? 2 : -2) : 0;
      if (o && GEAR_IMG.indexOf(o.t) >= 0) c.drawImage(img(PACK + "gear/" + o.t + ".png"), 0, 0, 32, 32, -3, 12, 16, 16);
      if (w && GEAR_IMG.indexOf(w.t) >= 0) c.drawImage(img(PACK + "gear/" + w.t + ".png"), 0, 0, 32, 32, 17 + bob, 10, 18, 18);
    };
  }
  function drawMonster(canvas, m) {
    var im = img(PACK + "monsters/" + m.sprite + ".png"), w = im.naturalWidth;
    drawAnim(canvas, im, w === 192 ? "char" : "creature", w === 320 ? 160 : 128, "foe", w === 320 ? 64 : 32);
  }
  function gearIcon(type) {
    var cv = el("canvas", { class: "hr-icon", "aria-hidden": "true" });
    if (GEAR_IMG.indexOf(type) >= 0) drawImg(cv, img(PACK + "gear/" + type + ".png"), 32);
    else drawTile(cv, GEAR_TILE[type], 32);
    return cv;
  }

  // ---------- state ----------
  var app = document.getElementById("app");
  var S = null; // save
  var tab = "world";
  var battle = null;
  var logLines = [];

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function xpNeeded(lv) { return Math.floor(12 * Math.pow(lv, 1.5)); }
  var SKILL_CAP = 60, LEVEL_CAP = 100;
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "onclick") e.addEventListener("click", attrs[k]);
      else if (attrs[k] !== false && attrs[k] !== null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (k) { if (k) e.appendChild(typeof k === "string" ? document.createTextNode(k) : k); });
    return e;
  }

  function newSave(cls) {
    var s = { cls: cls, skills: {}, hp: 0, mp: 0, mats: { wheat: 2, herb: 1 }, bag: [], eq: {}, uid: 1, kills: 0, gold: 0, cap: 30 };
    SKILLS.forEach(function (k) { s.skills[k] = { lv: 1, xp: 0 }; });
    Object.keys(CLASSES[cls].start).forEach(function (slot) { s.eq[slot] = { t: CLASSES[cls].start[slot], r: 0, id: s.uid++ }; });
    var st = stats(s);
    s.hp = st.hp; s.mp = st.mp;
    return s;
  }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && CLASSES[s.cls] && s.skills && s.eq && s.bag && s.mats) { s.gold = s.gold || 0; s.cap = s.cap || 30; return s; }
    } catch (e) { /* fall through */ }
    return null;
  }
  var lastSave = 0;
  function save() { lastSave = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } }

  function charLevel(s) {
    var total = 0;
    SKILLS.forEach(function (k) { total += s.skills[k].lv; });
    return Math.min(LEVEL_CAP, 1 + Math.floor((total - SKILLS.length) * 0.34));
  }
  function gearStats(item) {
    var out = {};
    var g = GEAR[item.t];
    Object.keys(g.s).forEach(function (k) { out[k] = Math.round(g.s[k] * (g.u ? 1.4 : RMULT[item.r]) * (1 + 0.06 * ((item.il || 1) - 1)) * (1 + 0.12 * (item.up || 0)) * (1 + 0.1 * (item.en || 0))); });
    return out;
  }
  var TALENTS = [
    { id: "might", n: "Might", d: "+2% ATK per rank", k: ["atk"], m: 0.02 }, { id: "arcana", n: "Arcana", d: "+2% MAG per rank", k: ["mag"], m: 0.02 },
    { id: "vital", n: "Vitality", d: "+3% HP per rank", k: ["hp"], m: 0.03 }, { id: "focus", n: "Focus", d: "+3% MP per rank", k: ["mp"], m: 0.03 },
    { id: "bulwark", n: "Bulwark", d: "+2% DEF per rank", k: ["def"], m: 0.02 }, { id: "swift", n: "Swiftness", d: "+3% SPD per rank", k: ["spd"], m: 0.03 },
    { id: "fortune", n: "Fortune", d: "+2% gold and gear drops per rank", k: [], m: 0 }
  ];
  var TAL_MAX = 10;
  function talRank(id, s) { return ((s || S).tal && (s || S).tal[id]) || 0; }
  function talSpent() { var n = 0; TALENTS.forEach(function (t) { n += talRank(t.id); }); return n; }
  function talPoints() { return Math.max(0, Math.floor(charLevel(S) / 2) - talSpent()); }
  function setsWorn(s) {
    var res = [];
    Object.keys(BOSS_DROPS).forEach(function (b) {
      var ids = BOSS_DROPS[b];
      if (ids.length > 1 && ids.every(function (id) { return SLOTS.some(function (sl) { return s.eq[sl] && s.eq[sl].t === id; }); })) res.push(b);
    });
    return res;
  }
  function stats(s) {
    var cl = CLASSES[s.cls];
    var lv = charLevel(s) - 1;
    var out = {};
    Object.keys(cl.base).forEach(function (k) { out[k] = Math.floor(cl.base[k] + cl.grow[k] * lv); });
    SLOTS.forEach(function (slot) {
      if (!s.eq[slot]) return;
      var gs = gearStats(s.eq[slot]);
      Object.keys(gs).forEach(function (k) { out[k] = (out[k] || 0) + gs[k]; });
    });
    setsWorn(s).forEach(function (b) { Object.keys(out).forEach(function (k) { if (k !== "hp" && k !== "mp") out[k] = Math.round(out[k] * 1.08); else out[k] = Math.round(out[k] * 1.05); }); });
    if (s === S) { var ps = petStats(); Object.keys(ps).forEach(function (k) { out[k] = (out[k] || 0) + ps[k]; }); }
    if (s.rb) Object.keys(out).forEach(function (k) { out[k] = Math.round(out[k] * (1 + 0.1 * s.rb)); });
    TALENTS.forEach(function (t) { var r = talRank(t.id, s); if (r) t.k.forEach(function (k) { out[k] = Math.round((out[k] || 0) * (1 + t.m * r)); }); });
    return out;
  }

  function say(msg) {
    logLines.push(msg); if (logLines.length > 40) logLines.shift();
    if (world && /^(★|Quest)/.test(msg)) world.toast(msg);
    refreshLog();
  }
  function refreshLog() {
    if (!logEl || !logEl.isConnected) return;
    logEl.textContent = "";
    logLines.slice(-12).reverse().forEach(function (l) { logEl.appendChild(el("p", { text: l })); });
  }

  function gainXp(skill, amount) {
    trackQuest(skill);
    var sk = S.skills[skill];
    var mult = (CLASSES[S.cls].bonus[skill] || 1) * (1 + 0.03 * bLv("hall") + 0.01 * decorList().length + 0.15 * (S.rb || 0));
    amount = Math.max(1, Math.round(amount * mult));
    if (sk.lv >= SKILL_CAP) return amount;
    sk.xp += amount;
    var before = charLevel(S);
    while (sk.lv < SKILL_CAP && sk.xp >= xpNeeded(sk.lv)) {
      sk.xp -= xpNeeded(sk.lv);
      sk.lv++;
      say("★ " + skill + " reached level " + sk.lv + "!");
    }
    if (sk.lv >= SKILL_CAP) sk.xp = 0;
    if (charLevel(S) > before) {
      var st = stats(S);
      S.hp = st.hp; S.mp = st.mp;
      say("★★ " + CLASSES[S.cls].name + " reached level " + charLevel(S) + "!");
      if (world) world.burst("magic", 26);
    }
    return amount;
  }
  function addMat(k, n) { S.mats[k] = (S.mats[k] || 0) + n; }

  // ---------- activities ----------
  function eat() {
    if (!S.mats.meat && !S.mats.wheat) return say("Nothing to eat.");
    var st = stats(S);
    var useMeat = S.mats.meat > 0;
    S.mats[useMeat ? "meat" : "wheat"]--;
    var heal = useMeat ? 25 : 10;
    S.hp = Math.min(st.hp, S.hp + heal);
    S.mp = Math.min(st.mp, S.mp + Math.floor(heal / 3));
    heal = Math.max(heal, Math.floor(st.hp * (useMeat ? 0.2 : 0.08)));
    heal = Math.round(heal * (1 + 0.1 * bLv("kitchen")));
    S.hp = Math.min(st.hp, S.hp + heal - (useMeat ? 25 : 10));
    say("Ate " + MATS[useMeat ? "meat" : "wheat"] + ": +" + heal + " HP."); if (world) world.floatText("+" + heal + " HP", "#86efac");
  }
  function craftIl() { return S.skills.crafting.lv + 2 * bLv("library"); }
  function recipeCost(rc) { var m = 1 + Math.floor(S.skills.crafting.lv / 12), o = {}; Object.keys(rc.cost).forEach(function (k) { o[k] = rc.cost[k] * m; }); return o; }
  function craft(rc) {
    if (S.skills.crafting.lv < rc.lv) return;
    var cost = recipeCost(rc);
    var ok = Object.keys(cost).every(function (k) { return (S.mats[k] || 0) >= cost[k]; });
    if (!ok) return say("Not enough materials.");
    Object.keys(cost).forEach(function (k) { S.mats[k] -= cost[k]; });
    var lv = S.skills.crafting.lv;
    var roll = Math.random() * 100 + lv * 0.9 + 2 * bLv("forge");
    var r = roll > 145 ? 4 : roll > 125 ? 3 : roll > 100 ? 2 : roll > 70 ? 1 : 0;
    var item = { t: rc.id, r: Math.max(r, rc.minR || 0), il: craftIl(), id: S.uid++ }; r = item.r;
    if (!addItem(item)) return;
    say("Crafted " + gearLabel(item) + " (+" + gainXp("crafting", 10 + rc.lv * 4 + lv * 2) + " crafting xp).");
    if (r >= 3 && world) say("★ A masterwork! " + gearLabel(item));
  }

  // ---------- gold, pets, quests, sound ----------
  var music = true, musTimer = null, musMood = "village", musStep = 0;
  try { music = localStorage.getItem("heroes-music") !== "0"; } catch (e) { /* storage blocked */ }
  var MOODS = {
    village: { root: 220, sc: [0, 2, 4, 7, 9, 12], gap: 1700, w: "triangle" },
    forest: { root: 196, sc: [0, 2, 4, 7, 9, 11], gap: 2000, w: "sine" },
    desert: { root: 174.6, sc: [0, 1, 4, 5, 7, 8, 11], gap: 1900, w: "triangle" },
    swamp: { root: 130.8, sc: [0, 3, 5, 6, 7, 10], gap: 2300, w: "sine" },
    snow: { root: 261.6, sc: [0, 2, 7, 9, 14], gap: 2400, w: "sine" },
    ruins: { root: 146.8, sc: [0, 3, 5, 7, 10], gap: 2100, w: "triangle" },
    dungeon: { root: 110, sc: [0, 1, 5, 7, 8], gap: 2200, w: "sawtooth" },
    castle: { root: 164.8, sc: [0, 3, 7, 8, 12], gap: 1800, w: "triangle" },
    battle: { root: 146.8, sc: [0, 3, 5, 7, 10, 12], gap: 420, w: "square" }
  };
  function musTick() {
    if (!music || muted || !actx || actx.state !== "running") return;
    var m = MOODS[musMood] || MOODS.village, at = actx.currentTime, battleOn = musMood === "battle";
    function note(f, dur, vol, type) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + dur + 0.05);
    }
    var deg = m.sc[rnd(0, m.sc.length - 1)];
    note(m.root * Math.pow(2, deg / 12), battleOn ? 0.35 : 1.8, battleOn ? 0.018 : 0.03, m.w);
    if (!battleOn && musStep % 4 === 0) note(m.root / 2, 4, 0.035, "sine");
    if (battleOn && musStep % 2 === 0) note(m.root / 2, 0.3, 0.03, "triangle");
    musStep++;
  }
  function zoneMood() {
    if (S && S.dg) return "dungeon";
    var b = world && world.zone ? world.zone().biome : "village";
    return MOODS[b] ? b : "dungeon";
  }
  function setMood(k) {
    if (!MOODS[k] || k === musMood) return;
    musMood = k; clearInterval(musTimer); musTimer = setInterval(musTick, MOODS[k].gap);
  }
  function startMusic() {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { return; }
    if (!musTimer) musTimer = setInterval(musTick, MOODS[musMood].gap);
  }
  ["pointerdown", "keydown"].forEach(function (ev) { window.addEventListener(ev, startMusic, { once: false, passive: true }); });
  var PRICES = { wheat: 2, herb: 3, wood: 3, ore: 5, hide: 6, meat: 5, bone: 6, crystal: 15 };
  var PETS = [
    { id: "slime", n: "Pet Slime", cost: 80, sprite: "slime", s: { hp: 10 } },
    { id: "wolf", n: "Wolf Pup", cost: 250, sprite: "wolf", s: { atk: 2, spd: 1 } },
    { id: "hound", n: "Shadow Pup", cost: 450, sprite: "shadow_hound", s: { atk: 3, def: 1 } },
    { id: "drake", n: "Drake Hatchling", cost: 700, sprite: "drake", s: { atk: 3, mag: 3 } },
    { id: "wraith", n: "Tame Wraith", cost: 1400, sprite: "shadow_wraith", s: { mag: 5, hp: 15 } },
    { id: "squire", n: "Skeleton Squire", cost: 900, sprite: "skeleton", s: { def: 3, atk: 2 } },
    { id: "frostling", n: "Frost Dragonling", cost: 2600, sprite: "dragon_frost", s: { mag: 6, def: 3, hp: 20 } },
    { id: "gilded", n: "Gilded Dragonling", cost: 5000, sprite: "dragon_gold", s: { atk: 7, mag: 7, hp: 30 } }
  ];
  var QUEST_POOL = [
    { skill: "fighting", need: 3, text: "Win 3 fights", gold: 30 },
    { skill: "fighting", need: 6, text: "Win 6 fights", gold: 70 },
    { skill: "farming", need: 4, text: "Harvest crops or herbs 4 times", gold: 25 },
    { skill: "gathering", need: 4, text: "Mine or chop 4 times", gold: 25 },
    { skill: "hunting", need: 3, text: "Defeat 3 beasts", gold: 30 },
    { skill: "crafting", need: 2, text: "Craft 2 items", gold: 40 },
    { skill: "fighting", need: 10, text: "Win 10 fights", gold: 130 },
    { skill: "farming", need: 8, text: "Harvest crops or herbs 8 times", gold: 55 },
    { skill: "gathering", need: 8, text: "Mine or chop 8 times", gold: 55 },
    { skill: "crafting", need: 4, text: "Craft 4 items", gold: 95 }
  ];
  function today() { return new Date().toISOString().slice(0, 10); }
  function ensureQuests() {
    if (S.quests && S.quests.day === today()) return;
    var pool = QUEST_POOL.slice(), list = [];
    for (var i = 0; i < 3; i++) { var q = pool.splice(rnd(0, pool.length - 1), 1)[0]; list.push({ skill: q.skill, need: q.need, text: q.text, gold: q.gold * (1 + Math.floor(charLevel(S) / 8)), have: 0, done: false }); }
    S.quests = { day: today(), list: list };
  }
  function trackQuest(skill) {
    if (!S.quests) return;
    S.quests.list.forEach(function (q) {
      if (q.done || q.skill !== skill) return;
      if (++q.have >= q.need) { q.done = true; S.gold += q.gold; say("Quest complete: " + q.text + " (+" + q.gold + " gold)."); sfx("win"); }
    });
  }
  var muted = false;
  try { muted = localStorage.getItem("heroes-mute") === "1"; } catch (e) { /* storage blocked */ }
  var actx = null;
  function sfx(kind) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var tones = { hit: [[300, 0.07, "square"]], hurt: [[110, 0.14, "sawtooth"]], win: [[520, 0.09, "triangle"], [660, 0.09, "triangle"], [880, 0.14, "triangle"]], buy: [[700, 0.06, "square"], [900, 0.08, "square"]] }[kind] || [];
      var at = actx.currentTime;
      tones.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = n[2]; o.frequency.value = n[0]; g.gain.value = 0.05;
        o.connect(g); g.connect(actx.destination); o.start(at); o.stop(at + n[1]); at += n[1];
      });
    } catch (e) { /* audio unavailable */ }
  }
  function petStats() {
    var p = null;
    PETS.forEach(function (x) { if (x.id === S.pet) p = x; });
    if (!p) return {};
    var m = 1 + 0.2 * bLv("stable"), o = {};
    Object.keys(p.s).forEach(function (k) { o[k] = Math.round(p.s[k] * m); });
    return o;
  }

  // ---------- world & battle ----------
  var world = null, shopSec = null, lotSel = null, pendingFx = null, logEl = null;
  function inTown() { return !world || world.atTown(); }
  // Foes scale from the zone level and an archetype, so the world stays balanced from level 1 to 100.
  var ARCH_M = {
    weak: { hp: 0.6, atk: 0.7, def: 0.6, xp: 0.7, gold: 0.7 }, normal: { hp: 1, atk: 1, def: 1, xp: 1, gold: 1 },
    tank: { hp: 1.6, atk: 0.8, def: 1.5, xp: 1.3, gold: 1.2 }, glass: { hp: 0.7, atk: 1.4, def: 0.5, xp: 1.2, gold: 1.2 },
    elite: { hp: 2.2, atk: 1.3, def: 1.3, xp: 2.2, gold: 2 }, boss: { hp: 5, atk: 1.3, def: 1.3, xp: 6, gold: 6 }
  };
  var BEASTS = /^(wolf|shadow_hound|drake|dragon|slime|alien_beetle|alien_crawler)/;
  var DROP_FAM = [
    [/^slime/, { herb: 1, crystal: 0.25 }], [/^goblin/, { hide: 1, ore: 0.6 }], [/^orc/, { hide: 2, ore: 1.2 }], [/^(wolf|shadow_hound)/, { hide: 2, meat: 1.2 }],
    [/^shadow_wraith/, { bone: 1.5, crystal: 1.5 }], [/^skeleton/, { bone: 2, crystal: 0.5 }], [/^(drake|dragon)/, { hide: 2, bone: 2, crystal: 1 }],
    [/^robot/, { ore: 2, crystal: 1 }], [/^alien/, { bone: 1, crystal: 1.5, meat: 1 }]
  ];
  function dropsFor(sprite, boss, lv, arche) {
    var d = { hide: 1, bone: 1 };
    DROP_FAM.forEach(function (f) { if (f[0].test(sprite)) d = f[1]; });
    var k = (1 + lv / 20) * (boss ? 2.5 : arche === "elite" ? 1.5 : 1), out = {};
    Object.keys(d).forEach(function (m) { out[m] = d[m] * k; });
    if (boss) { out.crystal = (out.crystal || 0) + 2; out.ore = (out.ore || 0) + 3; }
    return out;
  }
  function makeFoe(spec) {
    var L = spec.lv, m = ARCH_M[spec.arche] || ARCH_M.normal, hp = Math.floor((22 + 8 * L) * m.hp);
    return { def: { name: spec.name, lv: L, sprite: spec.sprite, boss: spec.boss, bossId: spec.bossId, arche: spec.arche, biome: spec.biome, drops: dropsFor(spec.sprite, spec.boss, L, spec.arche) },
      hp: hp, max: hp, atk: Math.round((3.5 + 1.4 * L) * m.atk), arm: Math.round(0.45 * L * m.def), stun: false };
  }
  function mit(raw, def) { return Math.max(1, Math.round(raw * 100 / (100 + 2 * def))); }
  function startBattle(spec) {
    setMood("battle");
    battle = { foe: makeFoe(spec), guard: false, over: false, seed: rnd(1, 99999), dg: !!spec.dg };
    battle.log = [spec.boss ? "The " + spec.name + " blocks your path!" : "A " + spec.name + " attacks!"];
    render();
  }
  function endBattle(res) { var dgb = battle && battle.dg; battle = null; setMood(zoneMood()); save(); if (dgb) return dgResult(res); if (world) world.battleResult(res); tab = "world"; render(); }
  var ABIL2 = {
    knight: [{ n: "Whirlwind", lv: 12, c: 10, st: "atk", m: 1.8 }, { n: "Iron Wall", lv: 30, c: 14, heal: 0.25, guard: true }, { n: "Titan's Fury", lv: 60, c: 24, st: "atk", m: 3.4, stun: true }],
    wizard: [{ n: "Frost Nova", lv: 12, c: 10, st: "mag", m: 2, stun: true }, { n: "Arcane Surge", lv: 30, c: 16, st: "mag", m: 3 }, { n: "Meteor", lv: 60, c: 30, st: "mag", m: 5.2 }],
    assassin: [{ n: "Poison Blade", lv: 12, c: 8, st: "atk", m: 2 }, { n: "Shadow Step", lv: 30, c: 14, st: "atk", m: 2.8, guard: true }, { n: "Death Mark", lv: 60, c: 26, st: "atk", m: 5 }],
    ranger: [{ n: "Piercing Shot", lv: 12, c: 8, st: "atk", m: 2.2 }, { n: "Rain of Arrows", lv: 30, c: 16, st: "atk", m: 3.2 }, { n: "Eagle Eye", lv: 60, c: 26, st: "atk", m: 4.8, stun: true }],
    necromancer: [{ n: "Bone Spear", lv: 12, c: 9, st: "mag", m: 2.2 }, { n: "Life Siphon", lv: 30, c: 16, st: "mag", m: 2.5, drain: 0.8 }, { n: "Army of the Dead", lv: 60, c: 28, st: "mag", m: 4.5, drain: 0.4 }],
    pirate: [{ n: "Dirty Trick", lv: 12, c: 8, st: "atk", m: 1.6, stun: true }, { n: "Broadside", lv: 30, c: 16, st: "atk", m: 3.2 }, { n: "Kraken Call", lv: 60, c: 28, st: "atk", m: 5 }],
    farmer: [{ n: "Pitchfork Toss", lv: 12, c: 8, st: "atk", m: 2 }, { n: "Bountiful Meal", lv: 30, c: 14, heal: 0.35 }, { n: "Harvest Moon", lv: 60, c: 26, st: "atk", m: 3.8, heal: 0.2 }],
    cleric: [{ n: "Radiance", lv: 12, c: 10, st: "mag", m: 2, drain: 0.3 }, { n: "Sanctuary", lv: 30, c: 16, heal: 0.45, guard: true }, { n: "Wrath of Dawn", lv: 60, c: 28, st: "mag", m: 4.5, drain: 0.5 }]
  };
  // ---------- NPC story quests ----------
  var NPC_LORE = {
    maren: "The reef has stood for a thousand years. Help the town and the town will help you.", tobias: "I keep the gates. Roads beyond are crawling with monsters.",
    salt: "I sailed past the edge of the map once. Never again. Bring me proof you are brave."
  };
  var MAT_BY_BIOME = { village: "herb", forest: "wood", desert: "ore", swamp: "herb", snow: "crystal", ruins: "ore", dungeon: "crystal", castle: "ore", cyber_city: "crystal", research_lab: "crystal", space_colony: "crystal" };
  function npcState(id) { S.npcq = S.npcq || {}; return S.npcq[id] || (S.npcq[id] = { i: 0, have: 0, on: 0 }); }
  function npcQuest(n, i) {
    var L = n.post === "Rivermoor" ? Math.max(1, charLevel(S)) : n.lv, mk = MAT_BY_BIOME[n.biome] || "wood";
    if (i === 0) return { kind: "kill", need: 5 + Math.floor(L / 6), text: "Defeat " + (5 + Math.floor(L / 6)) + " monsters", gold: 30 + 9 * L };
    if (i === 1) return { kind: "gather", key: mk, need: 8 + Math.floor(L / 5), text: "Gather " + (8 + Math.floor(L / 5)) + " " + MATS[mk], gold: 40 + 11 * L };
    return { kind: "elite", need: 2 + Math.floor(L / 25), text: "Defeat " + (2 + Math.floor(L / 25)) + " elite monsters", gold: 70 + 20 * L, item: true };
  }
  function npcFind(id) { var l = world ? world.npcs() : []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function npcMark(id) {
    if (!S) return ""; var st = npcState(id), n = npcFind(id); if (!n || st.i >= 3) return "";
    return st.on ? (st.have >= npcQuest(n, st.i).need ? "?" : "") : "!";
  }
  function npcTrack(kind, key, n) {
    if (!S.npcq || !world) return;
    Object.keys(S.npcq).forEach(function (id) {
      var st = S.npcq[id], npc = npcFind(id); if (!npc || !st.on || st.i >= 3) return;
      var q = npcQuest(npc, st.i); if (q.kind === kind && (!q.key || q.key === key)) st.have = Math.min(q.need, st.have + (n || 1));
    });
  }
  var npcSel = null;
  function npcTurnIn(n, q, st) {
    var L = n.post === "Rivermoor" ? Math.max(1, charLevel(S)) : n.lv, gold = Math.round(q.gold * (1 + 0.02 * talRank("fortune")));
    S.gold += gold; var xp = gainXp("fighting", 20 + 8 * L); say("Quest complete for " + n.name + ": +" + gold + " gold, +" + xp + " xp.");
    if (q.item) { var it = dropGear(Math.max(L, 1), 2); if (addItem(it)) say("★ " + n.name + " rewards you with " + gearLabel(it) + "!"); }
    st.i++; st.have = 0; st.on = 0; sfx("win"); save(); render();
  }
  function viewNpc() {
    var n = npcSel, g = el("div", { class: "hr-box hr-wide" });
    if (!n) { tab = "world"; return g; }
    var st = npcState(n.id), cv = el("canvas", { "aria-hidden": "true" }); drawHero(cv, n.cls, 96);
    g.appendChild(el("div", { class: "hr-portrait" }, [cv, el("div", { style: "flex:1" }, [el("h2", { text: n.name }), el("p", { class: "muted", text: n.post + (n.post === "Rivermoor" ? "" : " · Lv " + n.lv + " area") })])]));
    g.appendChild(el("p", { text: NPC_LORE[n.id] || "Stay sharp out there, traveller. The wild is no place for the careless." }));
    if (st.i >= 3) g.appendChild(el("p", { class: "muted", text: "\"You have done everything I could ask. The reef is lucky to have you.\"" }));
    else {
      var q = npcQuest(n, st.i);
      g.appendChild(el("h3", { text: "Request " + (st.i + 1) + "/3: " + q.text }));
      g.appendChild(el("p", { class: "muted", text: "Reward: " + q.gold + " gold" + (q.item ? " and a rare+ item" : "") + "." }));
      if (!st.on) g.appendChild(el("button", { type: "button", onclick: function () { st.on = 1; st.have = 0; say("Accepted: " + q.text + " (" + n.name + ")."); save(); render(); } }, ["Accept"]));
      else {
        g.appendChild(bar("xp", st.have, q.need, "Progress"));
        if (st.have >= q.need) g.appendChild(el("button", { type: "button", onclick: function () { npcTurnIn(n, q, st); } }, ["Turn in"]));
      }
    }
    g.appendChild(el("div", { style: "margin-top:.5rem" }, [backBtn("Goodbye")]));
    return el("div", { class: "hr-actions" }, [g]);
  }

  // ---------- dungeons ----------
  function dgBoss(lv) { var best = null, bd = 1e9; HeroesWorld.BOSSES.forEach(function (b) { var d = Math.abs(b.lv - lv); if (d < bd) { bd = d; best = b; } }); return best; }
  function enterDungeon(d) {
    var gb = dgBoss(d.lv);
    S.dg = { id: d.id, name: d.name, lv: d.lv, biome: d.biome, rooms: d.rooms, room: 0, boss: gb.id, sprite: gb.sprite, bname: gb.name };
    say("You step into " + d.name + " (" + d.rooms + " rooms)."); tab = "dungeon"; save(); render();
  }
  function dgRoom() {
    var d = S.dg, last = d.room >= d.rooms - 1, mons = HeroesWorld.MON[d.biome] || HeroesWorld.MON.forest, m = mons[rnd(0, mons.length - 1)];
    if (last) return { sprite: d.sprite, name: d.name + " Guardian", lv: d.lv + 2, arche: "boss", boss: true, bossId: "dg_" + d.id, biome: d.biome, dg: true };
    return { sprite: m[0], name: m[1], lv: d.lv + Math.floor(d.room / 2), arche: d.room % 2 ? "elite" : "normal", biome: d.biome, dg: true };
  }
  function dgResult(res) {
    var d = S.dg; if (!d) { tab = "world"; return render(); }
    if (res === "lose") { S.dg = null; if (world) world.toTown(); tab = "world"; return render(); }
    if (res === "win") {
      var L = d.lv;
      if (d.room % 2 === 1 && d.room < d.rooms - 1) { var g2 = Math.round((20 + 10 * L) * rnd(80, 130) / 100); S.gold += g2; say("Treasure room: +" + g2 + " gold."); if (Math.random() < 0.5) { var it = dropGear(L, 1); if (addItem(it)) say("Treasure: " + gearLabel(it) + "!"); } }
      d.room++;
      if (d.room >= d.rooms) {
        S.gold += Math.round((60 + 25 * L)); gainXp("fighting", 40 + 14 * L); addMat("essence", 2 + Math.floor(L / 20)); say("★ " + d.name + " cleared!");
        if (S.world) S.world.dep["d" + d.id] = Date.now();
        S.dg = null; sfx("win"); tab = "world"; save(); return render();
      }
    }
    tab = "dungeon"; save(); render();
  }
  function viewDungeon() {
    var d = S.dg; if (!d) { tab = "world"; return viewWorld(); }
    var st = stats(S), last = d.room >= d.rooms - 1;
    return el("div", { class: "hr-actions" }, [el("div", { class: "hr-box hr-wide" }, [
      el("h2", { text: d.name + " · Lv " + d.lv }),
      el("p", { class: "muted", text: "Room " + (d.room + 1) + " of " + d.rooms + (last ? " — the Guardian awaits!" : d.room % 2 ? " — an elite guards this room." : "") }),
      bar("hp", S.hp, st.hp, "HP"), bar("mp", S.mp, st.mp, "MP"),
      el("div", { class: "hr-cmds", style: "margin-top:.5rem" }, [
        el("button", { type: "button", onclick: function () { startBattle(dgRoom()); } }, [last ? "Face the Guardian" : "Enter next room"]),
        el("button", { type: "button", onclick: function () { eat(); save(); render(); } }, ["Eat"]),
        el("button", { type: "button", onclick: function () { S.dg = null; tab = "world"; say("You leave " + d.name + "."); save(); render(); } }, ["Leave dungeon"])])
    ])]);
  }
  function foeHit(raw) { return mit(raw, battle.foe.arm); }
  function playerAct(kind) {
    var st = stats(S), cl = CLASSES[S.cls], f = battle.foe, b = battle;
    var out = [], hpBefore = f.hp;
    b.guard = false; b.popHero = 0; b.popFoe = 0; b.popHeal = 0; b.crit = false; b.abil = null; b.fxn = (b.fxn || 0) + 1; var hp0 = S.hp;
    if (kind === "attack") {
      var crit = Math.random() < 0.08 + st.spd / (st.spd + 60);
      var dmg = foeHit(Math.round((st.atk + st.mag * 0.3) * rnd(90, 110) / 100 * (crit ? 1.8 : 1)));
      b.crit = crit; f.hp -= dmg; out.push((crit ? "Critical! " : "") + "You hit for " + dmg + ".");
    } else if (kind === "ability") {
      if (S.mp < cl.ability.cost) return;
      S.mp -= cl.ability.cost;
      var a = S.cls, d; b.abil = a;
      if (a === "knight") { d = foeHit(Math.round(st.atk * 1.3)); f.hp -= d; f.stun = true; out.push("Shield Bash! " + d + " damage, foe stunned."); }
      else if (a === "wizard") { d = foeHit(Math.round(st.mag * 2.3)); f.hp -= d; out.push("Fireball! " + d + " damage."); }
      else if (a === "assassin") { d = foeHit(Math.round(st.atk * 2.6)); f.hp -= d; out.push("Backstab! Critical for " + d + "."); }
      else if (a === "ranger") { d = 0; for (var i = 0; i < 3; i++) d += foeHit(Math.round(st.atk * 0.9)); f.hp -= d; out.push("Multishot! " + d + " damage."); }
      else if (a === "necromancer") { d = foeHit(Math.round(st.mag * 1.8)); f.hp -= d; var n = Math.floor(d * 0.6); S.hp = Math.min(st.hp, S.hp + n); out.push("Soul Drain! " + d + " damage, healed " + n + "."); }
      else if (a === "pirate") { d = foeHit(Math.round(st.atk * 1.5)) + foeHit(Math.round(st.atk * 1.5)); f.hp -= d; out.push("Cutlass Flurry! " + d + " damage."); }
      else if (a === "farmer") { d = foeHit(Math.round(st.atk * 1.5)); f.hp -= d; S.hp = Math.min(st.hp, S.hp + 8 + Math.floor(st.hp * 0.04)); out.push("Harvest Swing! " + d + " damage, healed."); }
      else { d = foeHit(Math.round(st.mag * 1.6)); f.hp -= d; var h = Math.floor(d / 2); S.hp = Math.min(st.hp, S.hp + h); out.push("Holy Smite! " + d + " damage, healed " + h + "."); }
    } else if (kind.charAt(0) === "x") {
      var A = (ABIL2[S.cls] || [])[+kind.charAt(1)];
      if (!A || charLevel(S) < A.lv || S.mp < A.c) return;
      S.mp -= A.c; b.abil = S.cls; var xd = 0, bits = [];
      if (A.m) { xd = foeHit(Math.round(st[A.st] * A.m * rnd(92, 108) / 100)); f.hp -= xd; bits.push(xd + " damage"); }
      if (A.drain) { var dh = Math.floor(xd * A.drain); S.hp = Math.min(st.hp, S.hp + dh); bits.push("healed " + dh); }
      if (A.heal) { var hh = Math.floor(st.hp * A.heal); S.hp = Math.min(st.hp, S.hp + hh); bits.push("healed " + hh); }
      if (A.stun) { f.stun = true; bits.push("foe stunned"); }
      if (A.guard) b.guard = true;
      out.push(A.n + "! " + bits.join(", ") + ".");
    } else if (kind === "guard") {
      b.guard = true; out.push("You brace for impact.");
    } else if (kind === "flee") {
      if (Math.random() < 0.4 + st.spd / (st.spd + 40) * 0.5) { say("You escaped."); return endBattle("flee"); }
      out.push("Couldn't escape!");
    }
    b.popFoe = Math.max(0, hpBefore - f.hp); b.popHeal = Math.max(0, S.hp - hp0);
    if (b.abil && b.popFoe) b.crit = true;
    if (b.popFoe) sfx("hit");
    var now = Date.now();
    if (kind === "attack" || kind === "ability" || kind.charAt(0) === "x") { fx.hero = { state: "attack", t: now }; fx.foe = { state: "hurt", t: now + 300 }; }
    if (f.hp <= 0) return winBattle(out);
    if (f.stun) { f.stun = false; out.push(f.def.name + " is stunned."); }
    else {
      var hit = mit(Math.round(f.atk * rnd(85, 115) / 100), st.def);
      if (b.guard) hit = Math.ceil(hit / 2);
      fx.foe = { state: "attack", t: now + 500 }; fx.hero = { state: "hurt", t: now + 700 };
      S.hp -= hit; b.popHero = hit; sfx("hurt"); out.push(f.def.name + " hits you for " + hit + ".");
    }
    b.log = out;
    if (S.hp <= 0) {
      S.hp = Math.max(1, Math.floor(st.hp / 2));
      S.mp = Math.floor(st.mp / 2);
      say("You were defeated and woke up in town at half health.");
      return endBattle("lose");
    }
    save(); render();
  }
  function rollRarity(L, min) {
    var rr = Math.random(), r = rr < 0.003 + L / 10000 ? 4 : rr < 0.06 + L / 700 ? 3 : rr < 0.3 + L / 300 ? 2 : rr < 0.6 ? 1 : 0;
    return Math.max(r, min || 0);
  }
  function dropGear(L, minR) {
    var keys = Object.keys(GEAR).filter(function (k) { return !GEAR[k].u; });
    return { t: keys[rnd(0, keys.length - 1)], r: rollRarity(L, minR), il: Math.max(1, L), id: S.uid++ };
  }
  function winBattle(out) {
    var f = battle.foe.def, L = f.lv, m = ARCH_M[f.arche] || ARCH_M.normal;
    var gold = Math.round((4 + 2.2 * L) * m.gold * (1 + 0.02 * talRank("fortune")));
    S.gold += gold; sfx("win");
    var xp = gainXp("fighting", Math.round((8 + 3 * L) * m.xp));
    if (BEASTS.test(f.sprite)) gainXp("hunting", Math.round((8 + 3 * L) * m.xp * 0.5));
    out.push("Victory! +" + xp + " fighting xp, +" + gold + " gold.");
    Object.keys(f.drops).forEach(function (k) {
      var chance = f.drops[k], n = Math.floor(chance) + (Math.random() < chance % 1 ? 1 : 0);
      if (n) { addMat(k, n); out.push("Loot: " + n + " " + MATS[k] + "."); }
    });
    if (f.arche === "elite" && Math.random() < 0.2) { addMat("essence", 1); out.push("Loot: 1 Essence."); }
    if (f.boss) {
      var es = battle.dg ? 2 : rnd(3, 5); addMat("essence", es); out.push("Loot: " + es + " Essence.");
      S.bosses = S.bosses || {};
      var kills = S.bosses[f.bossId] || 0, uq = BOSS_DROPS[f.bossId] || [], item;
      if (battle.dg && S.dg) { var duq = BOSS_DROPS[S.dg.boss] || []; item = duq.length && Math.random() < 0.3 ? { t: duq[rnd(0, duq.length - 1)], r: 4, il: L, id: S.uid++ } : dropGear(L, 3); }
      else if (kills < uq.length) item = { t: uq[kills], r: 4, il: L, id: S.uid++ };
      else if (uq.length && Math.random() < 0.35) item = { t: uq[rnd(0, uq.length - 1)], r: 4, il: L, id: S.uid++ };
      else item = dropGear(L, 2);
      if (addItem(item, out)) out.push("Boss trophy: " + gearLabel(item) + "!");
      S.bosses[f.bossId] = kills + 1;
      if (world && !battle.dg) { world.toast("★ " + f.name + " defeated! " + gearLabel(item)); world.burst("magic", 24); }
    } else if (Math.random() < (f.arche === "elite" ? 0.35 : 0.1) * (1 + 0.02 * talRank("fortune"))) {
      var it = dropGear(L, f.arche === "elite" ? 1 : 0);
      if (addItem(it, out)) out.push("Drop: " + gearLabel(it) + (betterThanWorn(it) ? " ▲ better than your " + GEAR[it.t].slot : "") + "!");
    }
    S.kills++; npcTrack("kill", null, 1); if (f.arche === "elite") npcTrack("elite", null, 1); S.dex = S.dex || {}; S.dex[f.sprite] = S.dex[f.sprite] || { n: f.name, k: 0, lv: 0 }; S.dex[f.sprite].k++; S.dex[f.sprite].lv = Math.max(S.dex[f.sprite].lv, L);
    out.forEach(say);
    endBattle("win");
  }

  // ---------- base building ----------
  var BUILD = {
    farm: { n: "Farm", d: "Grows wheat and herbs.", g: 60, rate: 8 },
    lumber: { n: "Lumber Mill", d: "Produces wood.", g: 60, rate: 6 },
    mine: { n: "Mine", d: "Produces ore (and crystal from level 3).", g: 90, rate: 5 },
    lodge: { n: "Hunting Lodge", d: "Produces meat, hide and bone.", g: 90, rate: 3 },
    workshop: { n: "Workshop", d: "Produces gold.", g: 150, rate: 10 },
    store: { n: "Storehouse", d: "+5 backpack slots per level.", g: 120 },
    healer: { n: "Healer's Hut", d: "Free full heal (any level).", g: 150 },
    hall: { n: "Training Hall", d: "+3% skill XP per level.", g: 300 },
    library: { n: "Library", d: "+2 crafted item level per level.", g: 300 },
    forge: { n: "Forge", d: "-6% blacksmith upgrade cost and +2 craft quality roll per level.", g: 250 },
    kitchen: { n: "Kitchen", d: "Eating restores +10% more per level.", g: 200 },
    stable: { n: "Stable", d: "+20% companion stats per level.", g: 200 }
  };
  var BUILD_MAX = 5, STORE_H = 8;
  function lots() { if (!S.base) S.base = { lots: [] }; return S.base.lots; }
  function bLv(t) { var n = 0; lots().forEach(function (l) { if (l && l.t === t) n += l.lv; }); return n; }
  function bCost(t, n) { return { gold: Math.round(BUILD[t].g * Math.pow(n, 1.5)), wood: 6 * n, ore: 3 * (n - 1) }; }
  function canPay(c) { return S.gold >= c.gold && (S.mats.wood || 0) >= c.wood && (S.mats.ore || 0) >= c.ore; }
  function pay(c) { S.gold -= c.gold; S.mats.wood -= c.wood; S.mats.ore -= c.ore; }
  function costText(c) { return c.gold + "g" + (c.wood ? ", " + c.wood + " wood" : "") + (c.ore ? ", " + c.ore + " ore" : ""); }
  function lotUnits(l) { var B = l && BUILD[l.t], w = (l && l.w) || 0; return B && B.rate ? Math.floor(Math.min((STORE_H + 2 * w) * 3600000, Date.now() - l.last) / 3600000 * B.rate * l.lv * (1 + 0.25 * w)) : 0; }
  function lotInfo(i) {
    var l = lots()[i];
    if (!l) return { t: null };
    var u = lotUnits(l);
    return { t: l.t, lv: l.lv, w: l.w || 0, ready: u >= 5, busy: !!BUILD[l.t].rate && u < 5 };
  }
  function collect(l) {
    var u = lotUnits(l), parts = {};
    function give(k, n) { if (n > 0) { addMat(k, n); parts[k] = (parts[k] || 0) + n; } }
    if (l.t === "workshop") { S.gold += u; parts.gold = u; }
    else if (l.t === "farm") { var h = Math.floor(u * 0.35); give("herb", h); give("wheat", u - h); }
    else if (l.t === "lumber") give("wood", u);
    else if (l.t === "mine") { var c = l.lv >= 3 ? Math.floor(u / 5) : 0; give("crystal", c); give("ore", u - c); }
    else if (l.t === "lodge") { var m = Math.ceil(u / 2), hd = Math.floor(u / 3); give("meat", m); give("hide", hd); give("bone", u - m - hd); }
    l.last = Date.now();
    return Object.keys(parts).map(function (k) { return "+" + parts[k] + " " + (MATS[k] || "gold"); }).join(", ");
  }
  function onLot(i) {
    var l = lots()[i];
    if (l && lotUnits(l) >= 5) {
      var txt = collect(l); save(); say("Collected from your " + BUILD[l.t].n + ": " + txt + ".");
      if (world) { world.floatText(txt, "#fde68a"); world.burst("coin", 12); }
      return;
    }
    lotSel = i; tab = "lot"; render();
  }
  function build(i, t) {
    var c = bCost(t, 1);
    if (!canPay(c)) return;
    pay(c); lots()[i] = { t: t, lv: 1, last: Date.now() };
    say("★ Built a " + BUILD[t].n + "!"); pendingFx = function () { world.burst("magic", 22); }; sfx("win"); save(); tab = "world"; render();
  }
  function upgradeLot(i) {
    var l = lots()[i], c = bCost(l.t, l.lv + 1);
    if (l.lv >= BUILD_MAX || !canPay(c)) return;
    var u = lotUnits(l); if (u) collect(l);
    pay(c); l.lv++; say("★ " + BUILD[l.t].n + " upgraded to level " + l.lv + "!"); sfx("win"); save(); render();
  }

  // ---------- gear ----------
  function cap() { return S.cap + 5 * bLv("store"); }
  function addItem(item, out) {
    if (S.bag.length < cap()) { S.bag.push(item); return true; }
    var v = gearValue(item); S.gold += v;
    (out || { push: say }).push("Backpack full! Auto-sold " + gearLabel(item) + " for " + v + " gold.");
    return false;
  }
  function equip(item) {
    var slot = GEAR[item.t].slot;
    var old = S.eq[slot];
    S.bag = S.bag.filter(function (i) { return i.id !== item.id; });
    if (old) S.bag.push(old);
    S.eq[slot] = item;
    clampVitals(); save(); render();
  }
  function unequip(slot) {
    if (!S.eq[slot]) return;
    if (S.bag.length >= cap()) return say("Backpack is full.");
    S.bag.push(S.eq[slot]);
    delete S.eq[slot];
    clampVitals(); save(); render();
  }
  function clampVitals() { var st = stats(S); S.hp = Math.min(S.hp, st.hp); S.mp = Math.min(S.mp, st.mp); }
  function gearValue(item) {
    var gs = gearStats(item), sum = 0;
    Object.keys(gs).forEach(function (k) { sum += gs[k]; });
    return Math.max(3, Math.round(sum * 3 * (1 + item.r)));
  }
  function sellItem(item) {
    if (item.lock || !inTown()) return;
    S.bag = S.bag.filter(function (i) { return i.id !== item.id; });
    var v = gearValue(item); S.gold += v;
    say("Sold " + gearLabel(item) + " for " + v + " gold."); sfx("buy"); bagSel = null; save(); render();
  }
  var MAX_UP = 5, MAX_CAP = 60;
  var GEAR_STORE = ["sword", "staff", "dagger", "bow", "mace", "shield", "hat", "hood", "helm", "robe", "leathervest", "mail", "boots", "greaves", "ring", "ringpow"];
  function upgradeCost(item) { var n = (item.up || 0) + 1, il = item.il || 1; return { gold: Math.round(40 * n * (1 + item.r) * (1 + il / 12) * Math.max(0.5, 1 - 0.06 * bLv("forge"))), ore: 2 * n * (1 + Math.floor(il / 15)) }; }
  function upgradeItem(item) {
    var c = upgradeCost(item);
    if (!inTown() || (item.up || 0) >= MAX_UP || S.gold < c.gold || (S.mats.ore || 0) < c.ore) return;
    S.gold -= c.gold; S.mats.ore -= c.ore; item.up = (item.up || 0) + 1;
    say("The blacksmith upgrades your gear to " + gearLabel(item) + "."); sfx("buy"); clampVitals(); save(); render();
  }
  function enchCost(item) { var n = (item.en || 0) + 1; return { essence: 2 * n, crystal: 3 * n, gold: Math.round(150 * n * (1 + (item.il || 1) / 10)) }; }
  function enchantItem(item) {
    var c = enchCost(item);
    if (!inTown() || (item.en || 0) >= 3 || S.gold < c.gold || (S.mats.essence || 0) < c.essence || (S.mats.crystal || 0) < c.crystal) return;
    S.gold -= c.gold; S.mats.essence -= c.essence; S.mats.crystal -= c.crystal; item.en = (item.en || 0) + 1;
    say("The library enchants your gear: " + gearLabel(item) + "."); sfx("win"); clampVitals(); save(); render();
  }
  function enchantBtn(item) {
    var c = enchCost(item), maxed = (item.en || 0) >= 3;
    return el("button", { type: "button", disabled: maxed || !inTown() || S.gold < c.gold || (S.mats.essence || 0) < c.essence || (S.mats.crystal || 0) < c.crystal, onclick: function () { enchantItem(item); } },
      [maxed ? "Max enchant" : "Enchant ✦ (" + c.gold + "g + " + c.essence + " essence + " + c.crystal + " crystal)"]);
  }
  function upgradeBtn(item) {
    var c = upgradeCost(item), maxed = (item.up || 0) >= MAX_UP;
    return el("button", { type: "button", disabled: maxed || !inTown() || S.gold < c.gold || (S.mats.ore || 0) < c.ore, onclick: function () { upgradeItem(item); } },
      [maxed ? "Max upgrade" : "Upgrade (" + c.gold + "g + " + c.ore + " ore)"]);
  }
  var bagSel = null, bagSort = "newest", bagFilter = "all";
  function gearPower(it) { var g = gearStats(it), t = 0; Object.keys(g).forEach(function (k) { t += g[k] * (k === "hp" || k === "mp" ? 0.25 : 1); }); return t; }
  function betterThanWorn(it) { var cur = S.eq[GEAR[it.t].slot]; return !cur || gearPower(it) > gearPower(cur) * 1.02; }
  function compareText(item) {
    var cur = S.eq[GEAR[item.t].slot], a = gearStats(item), b = cur ? gearStats(cur) : {}, keys = {};
    Object.keys(a).concat(Object.keys(b)).forEach(function (k) { keys[k] = 1; });
    var parts = Object.keys(keys).map(function (k) { var d = (a[k] || 0) - (b[k] || 0); return d ? (d > 0 ? "+" : "") + d + " " + k.toUpperCase() : null; }).filter(Boolean);
    return cur ? "vs equipped: " + (parts.join(", ") || "no change") : "Slot is empty.";
  }
  function compareTable(item) {
    var cur = S.eq[GEAR[item.t].slot], a = gearStats(item), b = cur ? gearStats(cur) : {}, keys = {};
    Object.keys(a).concat(Object.keys(b)).forEach(function (k) { keys[k] = 1; });
    var tb = el("table", { class: "hr-cmp" }, [el("tr", {}, [el("th", { text: "Stat" }), el("th", { text: cur ? "Equipped" : "Slot empty" }), el("th", { text: "This item" }), el("th", { text: "Change" })])]);
    Object.keys(keys).forEach(function (k) {
      var d = (a[k] || 0) - (b[k] || 0);
      tb.appendChild(el("tr", {}, [el("td", { text: k.toUpperCase() }), el("td", { text: String(b[k] || 0) }), el("td", { text: String(a[k] || 0) }), el("td", { class: d > 0 ? "up" : d < 0 ? "down" : "", text: (d > 0 ? "▲ +" : d < 0 ? "▼ " : "") + d })]));
    });
    var pw = Math.round(gearPower(item) - (cur ? gearPower(cur) : 0));
    return el("div", {}, [tb, el("p", { class: pw > 0 ? "up" : pw < 0 ? "down" : "muted", text: "Overall power " + (pw > 0 ? "+" : "") + pw })]);
  }
  function bagView() {
    var wrap = el("div", {});
    var bar2 = el("div", { class: "hr-bagbar" });
    var sortSel = el("select", { "aria-label": "Sort backpack", onchange: function (e) { bagSort = e.target.value; render(); } });
    [["newest", "Sort: newest"], ["rarity", "Sort: rarity"], ["slot", "Sort: slot"], ["value", "Sort: value"]].forEach(function (o) { sortSel.appendChild(el("option", { value: o[0], text: o[1], selected: bagSort === o[0] })); });
    var fSel = el("select", { "aria-label": "Filter backpack", onchange: function (e) { bagFilter = e.target.value; render(); } });
    [["all", "All slots"]].concat(SLOTS.map(function (s) { return [s, s]; })).forEach(function (o) { fSel.appendChild(el("option", { value: o[0], text: o[1], selected: bagFilter === o[0] })); });
    var junk = S.bag.filter(function (i) { return !i.lock && i.r === 0; });
    var sellJunk = el("button", { type: "button", disabled: !inTown() || !junk.length, title: inTown() ? "" : "Only in town", onclick: function () {
      var total = 0; junk.forEach(function (i) { total += gearValue(i); });
      S.bag = S.bag.filter(function (i) { return i.lock || i.r !== 0; }); S.gold += total; say("Sold " + junk.length + " common items for " + total + " gold."); sfx("buy"); bagSel = null; save(); render();
    } }, ["Sell unlocked commons" + (junk.length ? " (" + junk.length + ")" : "")]);
    [sortSel, fSel, sellJunk].forEach(function (x) { bar2.appendChild(x); });
    wrap.appendChild(bar2);
    var items = S.bag.filter(function (i) { return bagFilter === "all" || GEAR[i.t].slot === bagFilter; });
    var SO = SLOTS;
    if (bagSort === "rarity") items.sort(function (a, b) { return b.r - a.r; });
    else if (bagSort === "slot") items.sort(function (a, b) { return SO.indexOf(GEAR[a.t].slot) - SO.indexOf(GEAR[b.t].slot); });
    else if (bagSort === "value") items.sort(function (a, b) { return gearValue(b) - gearValue(a); });
    else items.sort(function (a, b) { return b.id - a.id; });
    var inv = el("div", { class: "hr-inv" });
    items.forEach(function (it) {
      var b = gearBtn(it, function () { bagSel = bagSel === it.id ? null : it.id; render(); }, "Select ");
      if (it.lock) b.appendChild(el("small", { text: "🔒 locked" }));
      if (bagSel === it.id) b.setAttribute("aria-pressed", "true");
      inv.appendChild(b);
    });
    if (!items.length) inv.appendChild(el("p", { class: "muted", text: S.bag.length ? "Nothing matches this filter." : "Backpack empty. Craft or loot gear to swap." }));
    wrap.appendChild(inv);
    var sel = null; S.bag.forEach(function (i) { if (i.id === bagSel) sel = i; });
    if (sel) {
      wrap.appendChild(el("div", { class: "hr-box hr-detail" }, [
        el("h3", { text: gearLabel(sel) }),
        el("p", { class: "muted", text: GEAR[sel.t].slot + " · " + statText(gearStats(sel)) }),
        compareTable(sel),
        el("div", { class: "hr-cmds" }, [
          el("button", { type: "button", onclick: function () { equip(sel); } }, ["Equip"]),
          el("button", { type: "button", onclick: function () { sel.lock = !sel.lock; save(); render(); } }, [sel.lock ? "Unlock" : "Lock"]),
          upgradeBtn(sel), enchantBtn(sel),
          el("button", { type: "button", disabled: sel.lock || !inTown(), title: inTown() ? "" : "Only in town", onclick: function () { sellItem(sel); } }, ["Sell (" + gearValue(sel) + "g)" + (inTown() ? "" : " – town only")])
        ])
      ]));
    }
    return wrap;
  }
  function tierName(il) { for (var i = 0; i < TIERS.length; i++) if (il >= TIERS[i][0]) return TIERS[i][1] + " "; return ""; }
  function gearLabel(item) { var il = item.il || 1; return RARITY[item.r][0].toUpperCase() + RARITY[item.r].slice(1) + " " + (GEAR[item.t].u ? "" : tierName(il)) + GEAR[item.t].n + (item.up ? " +" + item.up : "") + (item.en ? " ✦" + item.en : "") + " [iL " + il + "]"; }
  function statText(o) { return Object.keys(o).map(function (k) { return "+" + o[k] + " " + k.toUpperCase(); }).join(" "); }
  function gearBtn(item, onclick, prefix) {
    return el("button", { type: "button", class: "hr-item r-" + RARITY[item.r], onclick: onclick, "aria-label": (prefix || "") + gearLabel(item) + " " + statText(gearStats(item)) },
      [gearIcon(item.t), gearLabel(item), el("small", { text: statText(gearStats(item)) })]);
  }

  // ---------- views ----------
  function bar(cls, val, max, label) {
    var b = el("div", { class: "hr-bar " + cls, role: "img", "aria-label": label + " " + val + " of " + max });
    b.appendChild(el("span", { style: "width:" + Math.max(0, Math.min(100, val / max * 100)) + "%" }));
    b.appendChild(el("b", { text: label + " " + Math.max(0, Math.floor(val)) + "/" + max }));
    return b;
  }

  function viewPicker() {
    var wrap = el("div", { class: "hr-box" }, [el("h2", { text: "Choose your hero" }), el("p", { class: "muted", text: "Your hero is saved in this browser. Every class can do everything; classes just have different strengths." })]);
    var grid = el("div", { class: "hr-picker" });
    Object.keys(CLASSES).forEach(function (id) {
      var cl = CLASSES[id];
      var cv = el("canvas", { "aria-hidden": "true" });
      drawHero(cv, id, 96);
      grid.appendChild(el("div", { class: "hr-box hr-card" }, [
        cv, el("h3", { text: cl.name }), el("p", { text: cl.blurb }),
        el("p", { class: "muted", text: cl.ability.name + ": " + cl.ability.desc }),
        el("button", { type: "button", onclick: function () { S = newSave(id); say("Welcome, " + cl.name + "!"); save(); render(); } }, ["Play " + cl.name])
      ]));
    });
    wrap.appendChild(grid);
    return wrap;
  }

  var ACH = [
    { id: "k10", n: "Skirmisher", d: "Defeat 10 monsters", g: 100, p: function () { return [S.kills, 10]; } },
    { id: "k100", n: "Monster Hunter", d: "Defeat 100 monsters", g: 400, p: function () { return [S.kills, 100]; } },
    { id: "k1000", n: "Slayer", d: "Defeat 1000 monsters", g: 3000, p: function () { return [S.kills, 1000]; } },
    { id: "b1", n: "Giant Killer", d: "Defeat a boss", g: 300, p: function () { return [Object.keys(S.bosses || {}).length, 1]; } },
    { id: "b6", n: "Boss Breaker", d: "Defeat 6 different bosses", g: 1500, p: function () { return [Object.keys(S.bosses || {}).length, 6]; } },
    { id: "b18", n: "Reef Champion", d: "Defeat every boss", g: 10000, p: function () { return [Object.keys(S.bosses || {}).length, HeroesWorld.BOSSES.length]; } },
    { id: "d10", n: "Naturalist", d: "Log 10 species in the bestiary", g: 300, p: function () { return [Object.keys(S.dex || {}).length, 10]; } },
    { id: "l25", n: "Seasoned", d: "Reach level 25", g: 500, p: function () { return [charLevel(S), 25]; } },
    { id: "l50", n: "Veteran", d: "Reach level 50", g: 2000, p: function () { return [charLevel(S), 50]; } },
    { id: "l100", n: "Legend", d: "Reach level 100", g: 10000, p: function () { return [charLevel(S), 100]; } },
    { id: "rb1", n: "Reborn", d: "Rebirth once", g: 2500, p: function () { return [S.rb || 0, 1]; } },
    { id: "en3", n: "Arcane Smith", d: "Own a fully enchanted (✦3) item", g: 800, p: function () { var all = S.bag.concat(SLOTS.map(function (x) { return S.eq[x]; }).filter(Boolean)); return [all.some(function (i) { return (i.en || 0) >= 3; }) ? 1 : 0, 1]; } },
    { id: "base5", n: "Landlord", d: "Build 5 homestead buildings", g: 600, p: function () { return [(S.base && S.base.lots ? S.base.lots.length : 0), 5]; } },
    { id: "gold", n: "Dragon's Hoard", d: "Hold 50,000 gold", g: 1000, p: function () { return [S.gold, 50000]; } }
  ];
  function achBox() {
    var bx = el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Achievements" })]);
    S.ach = S.ach || {};
    ACH.forEach(function (a) {
      var p = a.p(), done = p[0] >= p[1], got = S.ach[a.id];
      bx.appendChild(el("div", { class: "hr-cmds", style: "align-items:center;margin:.2rem 0" }, [
        el("span", { style: "flex:1", text: (got ? "✔ " : "") + a.n + " — " + a.d + " (" + Math.min(p[0], p[1]) + "/" + p[1] + ")" }),
        got ? null : el("button", { type: "button", disabled: !done, onclick: function () { S.ach[a.id] = 1; S.gold += a.g; say("Quest complete: " + a.n + " (+" + a.g + " gold)."); sfx("win"); save(); render(); } }, [done ? "Claim " + a.g + "g" : a.g + "g"])
      ]));
    });
    return bx;
  }
  function rebirth() {
    if (charLevel(S) < 50 || !confirm("Rebirth resets your skills and talents to level 1, but you keep gear, gold, base and boss kills, and gain +10% stats and +15% skill XP permanently. Continue?")) return;
    S.rb = (S.rb || 0) + 1; S.tal = {};
    SKILLS.forEach(function (k) { S.skills[k] = { lv: 1, xp: 0 }; });
    var st = stats(S); S.hp = st.hp; S.mp = st.mp;
    say("★ You are reborn! Rebirth " + S.rb + ": +" + 10 * S.rb + "% stats, +" + 15 * S.rb + "% skill XP."); sfx("win"); save(); render();
  }
  function cardCanvas() {
    var c = el("canvas", { width: 360, height: 200 }), x = c.getContext("2d"), st = stats(S), cl = CLASSES[S.cls];
    x.fillStyle = "#0e1a26"; x.fillRect(0, 0, 360, 200); x.strokeStyle = "#e0b040"; x.lineWidth = 4; x.strokeRect(2, 2, 356, 196);
    var h = document.createElement("canvas"); drawHero(h, S.cls, 128);
    x.imageSmoothingEnabled = false; x.drawImage(h, 14, 20, 128, 128);
    x.fillStyle = "#f4e4b0"; x.font = "bold 20px monospace"; x.fillText(cl.name + " Lv " + charLevel(S), 156, 40);
    x.fillStyle = "#cfd8e0"; x.font = "14px monospace";
    [["HP " + st.hp + "  MP " + st.mp], ["ATK " + st.atk + "  DEF " + st.def], ["MAG " + st.mag + "  SPD " + st.spd], ["Kills " + S.kills + "  Bosses " + Object.keys(S.bosses || {}).length], ["Rebirths " + (S.rb || 0) + "  Gold " + S.gold]].forEach(function (l, i) { x.fillText(l[0], 156, 70 + i * 22); });
    x.fillStyle = "#e0b040"; x.font = "12px monospace"; x.fillText("Heroes of the Reef · evil0ctopus.github.io", 14, 184);
    return c;
  }
  function shareCard() {
    var c = cardCanvas(), a = el("a", { href: c.toDataURL("image/png"), download: "hero-card.png", text: "Download card" });
    var box = el("div", { class: "hr-box" }, [el("h3", { text: "Hero card" }), c, el("p", {}, [a])]);
    app.appendChild(box); box.scrollIntoView();
  }
  function viewSheet() {
    var cl = CLASSES[S.cls], st = stats(S);
    var cv = el("canvas", { "aria-hidden": "true" });
    drawHero(cv, S.cls, 128);
    var lv = charLevel(S);
    var dl = el("dl", { class: "hr-stats" });
    [["HP", st.hp], ["MP", st.mp], ["ATK", st.atk], ["DEF", st.def], ["MAG", st.mag], ["SPD", st.spd]].forEach(function (p) {
      dl.appendChild(el("dt", { text: p[0] })); dl.appendChild(el("dd", { text: String(p[1]) }));
    });
    var left = el("div", { class: "hr-box" }, [
      el("h2", { text: cl.name + " · Level " + lv }),
      el("div", { class: "hr-portrait" }, [cv, el("div", { style: "flex:1" }, [bar("hp", S.hp, st.hp, "HP"), bar("mp", S.mp, st.mp, "MP"), el("p", { class: "muted", text: cl.ability.name + " (" + cl.ability.cost + " MP): " + cl.ability.desc })])]),
      dl,
      el("p", { class: "muted", text: "Gold: " + S.gold + (S.pet ? " · Companion: " + PETS.filter(function (p) { return p.id === S.pet; }).map(function (p) { return p.n; }).join("") : "") }),
      el("div", { class: "hr-cmds" }, [el("button", { type: "button", onclick: function () { eat(); save(); render(); } }, ["Eat (meat +20% HP, wheat +8%)"]), el("button", { type: "button", onclick: function () { tab = "world"; render(); } }, ["Back to the world"]), el("button", { type: "button", onclick: shareCard }, ["Hero card"]), el("button", { type: "button", disabled: charLevel(S) < 50, title: "Needs level 50", onclick: rebirth }, ["Rebirth" + (S.rb ? " (" + S.rb + ")" : "") + (charLevel(S) < 50 ? " – Lv 50" : "")])]),
      el("h3", { text: "Skills", style: "margin-top:.75rem" })
    ]);
    SKILLS.forEach(function (k) {
      var sk = S.skills[k], bn = cl.bonus[k];
      left.appendChild(bar("xp", sk.lv >= SKILL_CAP ? 1 : sk.xp, sk.lv >= SKILL_CAP ? 1 : xpNeeded(sk.lv), k[0].toUpperCase() + k.slice(1) + " Lv " + sk.lv + (bn ? " (x" + bn + ")" : "")));
    });

    left.appendChild(el("h3", { text: "Talents (" + talPoints() + " points)", style: "margin-top:.75rem" }));
    left.appendChild(el("p", { class: "muted", text: "1 point per 2 character levels. Max rank " + TAL_MAX + ". Class abilities unlock at levels 12, 30 and 60." }));
    TALENTS.forEach(function (t) {
      var r = talRank(t.id);
      left.appendChild(el("div", { class: "hr-cmds", style: "align-items:center;margin:.15rem 0" }, [el("span", { text: t.n + " " + r + "/" + TAL_MAX + " · " + t.d }),
        el("button", { type: "button", disabled: !talPoints() || r >= TAL_MAX, onclick: function () { S.tal = S.tal || {}; S.tal[t.id] = r + 1; clampVitals(); save(); render(); } }, ["+"])]));
    });
    var respec = 50 * charLevel(S);
    if (talSpent()) left.appendChild(el("button", { type: "button", disabled: S.gold < respec, onclick: function () { S.gold -= respec; S.tal = {}; say("Talents reset."); save(); render(); } }, ["Reset talents (" + respec + "g)"]));
    var slots = el("div", { class: "hr-slots" });
    SLOTS.forEach(function (slot) {
      var it = S.eq[slot];
      if (it) slots.appendChild(gearBtn(it, function () { unequip(slot); }, "Unequip "));
      else slots.appendChild(el("button", { type: "button", class: "hr-slot", disabled: true }, [slot[0].toUpperCase() + slot.slice(1), el("small", { text: "empty" })]));
    });
    var mats = el("p", { class: "hr-mats" });
    Object.keys(MATS).forEach(function (k) { mats.appendChild(el("span", { text: MATS[k] + ": " + (S.mats[k] || 0) })); });

    var right = el("div", { class: "hr-box" }, [
      el("h2", { text: "Equipment" }), slots,
      el("p", { class: "muted", text: "Boss sets (wear both pieces: +8% stats): " + (setsWorn(S).length ? "active – " + setsWorn(S).map(function (b) { return b.replace(/_/g, " "); }).join(", ") : "none active") + ". Enchant (✦) gear at the library with essence from elites and bosses." }),
      el("h3", { text: "Backpack (" + S.bag.length + "/" + cap() + ") – click an item for options", style: "margin-top:.75rem" }), bagView(),
      el("h3", { text: "Materials", style: "margin-top:.75rem" }), mats
    ]);
    return el("div", { class: "hr-sheet" }, [left, right]);
  }

  function viewWorld() {
    var box = el("div", { class: "hr-world" });
    world.attach(box);
    if (pendingFx) { var f = pendingFx; pendingFx = null; f(); }
    setTimeout(function () { try { world.canvas.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 0);
    return box;
  }
  function backBtn(label) { return el("button", { type: "button", onclick: function () { tab = "world"; shopSec = null; render(); } }, [label || "Back to the world"]); }

  function viewLot() {
    var i = lotSel, l = lots()[i], g = el("div", { class: "hr-actions" });
    g.appendChild(el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Homestead lot " + (i + 1) }), backBtn()]));
    if (!l) {
      Object.keys(BUILD).forEach(function (t) {
        var B = BUILD[t], c = bCost(t, 1), cv = el("canvas", { "aria-hidden": "true" });
        drawImg(cv, img(PACK + "bld/" + HeroesWorld.LOT_SPR[t] + ".png"), 64);
        g.appendChild(el("div", { class: "hr-box" }, [cv, el("h3", { text: B.n }), el("p", { class: "muted", text: B.d }), el("p", { class: "muted", text: "Cost: " + costText(c) }),
          el("button", { type: "button", disabled: !canPay(c), onclick: function () { build(i, t); } }, ["Build"])]));
      });
      g.appendChild(decorBox());
      return g;
    }
    var B = BUILD[l.t], u = lotUnits(l), up = bCost(l.t, l.lv + 1);
    g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: B.n + " · Level " + l.lv }), el("p", { class: "muted", text: B.d }),
      B.rate ? el("p", { class: "muted", text: "Makes about " + B.rate * l.lv + " per hour (stores up to " + STORE_H + "h). Waiting: " + u + "." }) : null,
      B.rate ? el("p", { class: "muted", text: "Workers: " + (l.w || 0) + "/3 (each +25% output, +2h storage)" }) : null,
      B.rate && (l.w || 0) < 3 ? el("button", { type: "button", disabled: S.gold < wCost(l), onclick: function () { S.gold -= wCost(l); l.w = (l.w || 0) + 1; say("A worker joins your " + B.n + "."); sfx("buy"); save(); render(); } }, ["Hire worker (" + wCost(l) + "g)"]) : null,
      B.rate ? el("button", { type: "button", disabled: u < 1, onclick: function () { var t = collect(l); say("Collected " + t + "."); save(); render(); } }, ["Collect"]) : null,
      l.t === "healer" ? el("button", { type: "button", onclick: function () { var st = stats(S); S.hp = st.hp; S.mp = st.mp; say("The healer restores you."); sfx("win"); save(); render(); } }, ["Heal fully (free)"]) : null,
      el("button", { type: "button", disabled: l.lv >= BUILD_MAX || !canPay(up), onclick: function () { upgradeLot(i); } }, [l.lv >= BUILD_MAX ? "Max level" : "Upgrade (" + costText(up) + ")"]),
      el("button", { type: "button", onclick: function () { if (confirm("Demolish this building? Nothing is refunded.")) { lots()[i] = null; save(); render(); } } }, ["Demolish"])]));
    g.appendChild(decorBox());
    return g;
  }
  function wCost(l) { return 150 * Math.pow((l.w || 0) + 1, 2); }
  var DECOR = [["well", "Stone Well"], ["lamp", "Lamp Post"], ["statue", "Hero Statue"], ["fountain", "Fountain"], ["cherry", "Cherry Tree"], ["flag", "Banner"]];
  function decorList() { return (S && S.base && S.base.decor) || []; }
  function decorBox() {
    var owned = decorList(), cost = 250 * (owned.length + 1);
    var box = el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Homestead decorations (" + owned.length + "/" + DECOR.length + ")" }), el("p", { class: "muted", text: "Each decoration adds +1% skill XP. Next one costs " + cost + "g. They appear south of your plots." })]);
    var row = el("div", { class: "hr-cmds" });
    DECOR.forEach(function (d) {
      if (owned.indexOf(d[0]) >= 0) { row.appendChild(el("span", { class: "muted", text: d[1] + " ✓" })); return; }
      row.appendChild(el("button", { type: "button", disabled: S.gold < cost, onclick: function () { S.gold -= cost; S.base.decor = owned.concat([d[0]]); say("★ Placed a " + d[1] + " at your homestead."); sfx("win"); save(); render(); } }, [d[1]]));
    });
    box.appendChild(row); return box;
  }

  function viewShop() {
    var sec = shopSec, main = !world || world.atMain(), show = function (s) { return (!sec || sec === s) && (main || s === "market" || s === "inn"); }, g = el("div", { class: "hr-actions" });
    if (!inTown()) return el("div", { class: "hr-box" }, [el("h3", { text: "The shops are in Rivermoor Town" }), el("p", { class: "muted", text: "Walk to the town in the middle of the world, or fast travel there now." }),
      el("button", { type: "button", onclick: function () { world.toTown(); tab = "world"; render(); } }, ["Fast travel to town"])]);
    if (sec) g.appendChild(el("div", { class: "hr-box hr-wide" }, [el("h3", { text: { market: "Market", armory: "Armory", smith: "Blacksmith", inn: "The Inn" }[sec] + " · Gold: " + S.gold }), backBtn("Leave")]));
    else g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: "Gold: " + S.gold }), el("p", { class: "muted", text: main ? "Or walk into a shop in town." : "Outposts sell supplies and beds. Smith and armory are in Rivermoor." })]));
    if (show("market")) {
      g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: "Food" }),
        el("button", { type: "button", onclick: function () { if (S.gold >= 10) { S.gold -= 10; addMat("meat", 1); sfx("buy"); save(); render(); } }, disabled: S.gold < 10 }, ["Buy Meat (10g)"])]));
      Object.keys(MATS).forEach(function (k) {
        var n = S.mats[k] || 0;
        g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: MATS[k] + " x" + n }), el("p", { class: "muted", text: "Sells for " + PRICES[k] + "g each." }),
          el("button", { type: "button", disabled: !n, onclick: function () { S.gold += n * PRICES[k]; S.mats[k] = 0; say("Sold " + n + " " + MATS[k] + " for " + n * PRICES[k] + " gold."); sfx("buy"); save(); render(); } }, ["Sell all"])]));
      });
      var capCost = 100 * (S.cap - 25) / 5;
      g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: "Bigger backpack" }), el("p", { class: "muted", text: "Capacity " + cap() + " (shop upgrades up to " + MAX_CAP + "). +5 slots." }),
        el("button", { type: "button", disabled: S.cap >= MAX_CAP || S.gold < capCost, onclick: function () { S.gold -= capCost; S.cap += 5; say("Your backpack holds " + cap() + " items now."); sfx("buy"); save(); render(); } }, [S.cap >= MAX_CAP ? "Max size" : "Upgrade (" + capCost + "g)"])]));
      PETS.forEach(function (p) {
        var cv = el("canvas", { "aria-hidden": "true" });
        drawAnim(cv, img(PACK + "monsters/" + p.sprite + ".png"), "creature", 64);
        var own = S.pet === p.id;
        g.appendChild(el("div", { class: "hr-box" }, [cv, el("h3", { text: p.n }), el("p", { class: "muted", text: Object.keys(p.s).map(function (k) { return "+" + p.s[k] + " " + k.toUpperCase(); }).join(", ") + ". One companion at a time." }),
          el("button", { type: "button", disabled: own || S.gold < p.cost, onclick: function () { S.gold -= p.cost; S.pet = p.id; say(p.n + " joins you!"); sfx("buy"); save(); render(); } }, [own ? "Companion" : "Adopt (" + p.cost + "g)"])]));
      });
    }
    if (show("inn")) g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: "Inn" }), el("p", { class: "muted", text: "A warm bed. Fully restores HP and MP." }),
      el("button", { type: "button", disabled: S.gold < 20, onclick: function () { S.gold -= 20; var st = stats(S); S.hp = st.hp; S.mp = st.mp; say("You rest at the inn."); sfx("buy"); save(); render(); } }, ["Rest (20g)"])]));
    if (show("smith")) g.appendChild(el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Blacksmith – upgrade equipped gear" }), el("p", { class: "muted", text: "Each level adds +12% to an item's stats (max +" + MAX_UP + "). Backpack items can be upgraded from the Character tab." })].concat(SLOTS.filter(function (s) { return S.eq[s]; }).map(function (s) {
      return el("div", { class: "hr-cmds" }, [el("span", { text: gearLabel(S.eq[s]) + " " }), upgradeBtn(S.eq[s])]);
    }))));
    if (show("armory")) {
      var store = el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Gear store (common quality, item level " + storeIl() + ")" }), el("p", { class: "muted", text: "Better gear comes from crafting, monster drops, chests and bosses." })]);
      GEAR_STORE.forEach(function (k) {
        var base = { t: k, r: 0, il: storeIl() }, price = gearValue(base) * 5, gs = gearStats(base);
        store.appendChild(el("div", { class: "hr-cmds" }, [el("span", { text: GEAR[k].n + " (" + statText(gs) + ") " }),
          el("button", { type: "button", disabled: S.gold < price || S.bag.length >= cap(), onclick: function () { S.gold -= price; S.bag.push({ t: k, r: 0, il: storeIl(), id: S.uid++ }); say("Bought " + GEAR[k].n + "."); sfx("buy"); save(); render(); } }, ["Buy (" + price + "g)"])]));
      });
      g.appendChild(store);
    }
    return g;
  }
  function storeIl() { return Math.max(1, Math.floor(charLevel(S) * 0.8)); }

  function viewQuests() {
    var g = el("div", { class: "hr-actions" });
    g.appendChild(el("p", { class: "muted", text: "Daily quests reset each day. Rewards are paid automatically." }));
    S.quests.list.forEach(function (q) {
      g.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: q.text }), bar("xp", Math.min(q.have, q.need), q.need, q.done ? "Done (+" + q.gold + "g)" : q.have + "/" + q.need + " (+" + q.gold + "g)")]));
    });
    var dex = S.dex || {}, keys = Object.keys(dex);
    var bx = el("div", { class: "hr-box hr-wide" }, [el("h3", { text: "Bestiary (" + keys.length + " species)" })]);
    if (!keys.length) bx.appendChild(el("p", { class: "muted", text: "Defeat monsters to fill the bestiary." }));
    keys.sort(function (a, b) { return dex[b].k - dex[a].k; }).forEach(function (k) { bx.appendChild(el("p", { style: "margin:.1rem 0", text: dex[k].n + " — " + dex[k].k + " defeated (best Lv " + dex[k].lv + ")" })); });
    g.appendChild(bx);
    g.appendChild(achBox());
    return g;
  }

  function viewCraft() {
    var g = el("div", { class: "hr-actions" });
    var lv = S.skills.crafting.lv;
    RECIPES.forEach(function (rc) {
      var gear = GEAR[rc.id];
      var rcost = recipeCost(rc), cost = Object.keys(rcost).map(function (k) { return rcost[k] + " " + MATS[k]; }).join(", ");
      var can = lv >= rc.lv && Object.keys(rcost).every(function (k) { return (S.mats[k] || 0) >= rcost[k]; });
      g.appendChild(el("div", { class: "hr-box" }, [
        gearIcon(rc.id), el("h3", { text: gear.n + (rc.tag ? " (" + rc.tag + ")" : "") }), el("p", { class: "muted", text: gear.slot + " · " + statText(gearStats({ t: rc.id, r: rc.minR || 0, il: craftIl() })) + " (iL " + craftIl() + ")" }),
        el("p", { class: "muted", text: "Needs crafting Lv " + rc.lv + ": " + cost }),
        el("button", { type: "button", disabled: !can, onclick: function () { craft(rc); save(); render(); } }, ["Craft"])
      ]));
    });
    return g;
  }

  function pop(n, cls) { return el("span", { class: "hr-pop " + cls, text: n ? "-" + n : "" }); }

  function viewBattle() {
    var b = battle, st = stats(S), f = b.foe, cl = CLASSES[S.cls];
    var pc = el("canvas", { "aria-hidden": "true" }), mc = el("canvas", { "aria-hidden": "true" });
    drawHero(pc, S.cls, 128, "hero"); drawMonster(mc, f.def);
    var cmds = el("div", { class: "hr-cmds" }, [
      el("button", { type: "button", onclick: function () { playerAct("attack"); } }, ["Attack"]),
      el("button", { type: "button", disabled: S.mp < cl.ability.cost, onclick: function () { playerAct("ability"); } }, [cl.ability.name + " (" + cl.ability.cost + " MP)"]),
      el("button", { type: "button", onclick: function () { playerAct("guard"); } }, ["Guard"]),
      el("button", { type: "button", onclick: function () { playerAct("flee"); } }, ["Flee"])
    ]);
    var gi = 2;
    (ABIL2[S.cls] || []).forEach(function (A, i) {
      var open = charLevel(S) >= A.lv;
      cmds.insertBefore(el("button", { type: "button", disabled: !open || S.mp < A.c, onclick: function () { playerAct("x" + i); } }, [open ? A.n + " (" + A.c + " MP)" : "Locked (Lv " + A.lv + ")"]), cmds.children[gi++]);
    });
    var log = el("div", { "aria-live": "polite" }, b.log.map(function (l) { return el("p", { text: l, style: "margin:.1rem 0" }); }));
    return el("div", { class: "hr-box hr-battle" }, [
      el("h2", { text: "Battle: " + f.def.name + " (Lv " + f.def.lv + ")" }),
      el("div", { class: "hr-arena" + (b.popHero ? " hr-shake" : b.crit ? " hr-shake2" : ""), style: "background-image:url(" + backdrop(f.def.biome || "forest", b.seed) + ")" }, [
        el("div", { class: "hr-side" + (b.popFoe || b.abil ? " hr-lunge-l" : "") + (b.popHero ? " hr-hit-l" : "") }, [pop(b.popHero, "hurt"), b.popHeal ? el("span", { class: "hr-pop heal", text: "+" + b.popHeal }) : null, pc, bar("hp", S.hp, st.hp, "You"), bar("mp", S.mp, st.mp, "MP")]),
        el("div", { class: "hr-side" + (b.popHero ? " hr-lunge-r" : "") + (b.popFoe ? " hr-hit-r" : "") }, [el("span", { class: "hr-pop dmg" + (b.crit ? " crit" : ""), text: b.popFoe ? "-" + b.popFoe + (b.crit ? "!" : "") : "" }), b.popFoe ? el("span", { class: "hr-fx fx-" + (b.abil || "slash") }) : null, mc, bar("hp", f.hp, f.max, f.def.name)])]),
      log, cmds
    ]);
  }

  function render() {
    app.textContent = "";
    if (!S) { app.appendChild(viewPicker()); return; }
    if (battle) { app.appendChild(viewBattle()); return; }
    ensureQuests();
    var top = el("div", { class: "hr-top" });
    var tabs = el("div", { class: "hr-tabs", role: "group", "aria-label": "Game sections" });
    [["world", "World"], ["sheet", "Character"], ["craft", "Crafting"], ["quests", "Quests"], ["shop", "Shop"]].forEach(function (t) {
      tabs.appendChild(el("button", { type: "button", "aria-pressed": String(tab === t[0]), onclick: function () { tab = t[0]; shopSec = null; render(); } }, [t[1]]));
    });
    top.appendChild(tabs);
    var tools = el("div", { class: "hr-tabs hr-tools" });
    tools.appendChild(el("button", { type: "button", onclick: function () { music = !music; try { localStorage.setItem("heroes-music", music ? "1" : "0"); } catch (e) { /* ignore */ } render(); } }, [music ? "Music: on" : "Music: off"]));
    tools.appendChild(el("button", { type: "button", onclick: function () { muted = !muted; try { localStorage.setItem("heroes-mute", muted ? "1" : "0"); } catch (e) { /* ignore */ } render(); } }, [muted ? "Sound: off" : "Sound: on"]));
    tools.appendChild(el("button", { type: "button", onclick: function () { prompt("Copy this save code and keep it somewhere safe:", btoa(JSON.stringify(S))); } }, ["Export"]));
    tools.appendChild(el("button", { type: "button", onclick: function () {
      var code = prompt("Paste a save code to import (this replaces your current hero):");
      if (!code) return;
      try {
        var s = JSON.parse(atob(code.trim()));
        if (!(s && CLASSES[s.cls] && s.skills && s.eq && s.bag && s.mats)) throw new Error("bad");
        s.gold = s.gold || 0; s.cap = s.cap || 30; S = s; battle = null; save(); say("Save imported."); render();
      } catch (e) { alert("That save code is not valid."); }
    } }, ["Import"]));
    top.appendChild(tools);
    top.appendChild(el("button", { type: "button", onclick: function () { if (confirm("Delete this hero and start over?")) { localStorage.removeItem(SAVE_KEY); S = null; logLines = []; render(); } } }, ["New hero"]));
    app.appendChild(top);
    app.appendChild(tab === "sheet" ? viewSheet() : tab === "craft" ? viewCraft() : tab === "quests" ? viewQuests() : tab === "shop" ? viewShop() : tab === "lot" ? viewLot() : tab === "npc" ? viewNpc() : tab === "dungeon" ? viewDungeon() : viewWorld());
    if (!S.tutDone) app.appendChild(el("div", { class: "hr-box" }, [el("h3", { text: "Welcome, hero!" }), el("p", { class: "muted", text: "Walk with arrow keys or WASD (on phones use the joystick, or tap the map). Press E to chop, mine, harvest, open chests and enter shops. Touch roaming monsters to fight, rest at campfires, and build on your Homestead east of town. Bosses guard the far corners and drop unique legendary gear." }),
      el("button", { type: "button", onclick: function () { S.tutDone = 1; save(); render(); } }, ["Got it"])]));
    logEl = el("div", { class: "hr-box hr-log", role: "log", "aria-live": "polite" });
    app.appendChild(logEl); refreshLog();
  }

  var assets = ["tilemap"].concat(Object.keys(CLASSES).map(function (k) { return PACK + "chars/" + k + ".png"; }));
  BIOMES.forEach(function (b) { assets.push(PACK + "env/" + b + ".png"); });
  var seen = {};
  Object.keys(HeroesWorld.MON).forEach(function (b) { HeroesWorld.MON[b].forEach(function (m) { seen[m[0]] = 1; }); });
  HeroesWorld.BOSSES.forEach(function (b) { seen[b.sprite] = 1; });
  Object.keys(seen).forEach(function (m) { assets.push(PACK + "monsters/" + m + ".png"); });
  GEAR_IMG.forEach(function (g) { assets.push(PACK + "gear/" + g + ".png"); });
  var pending = assets.length;
  function ready() { if (--pending === 0) { S = load(); startWorld(); render(); } }
  setInterval(function () { if (S && !battle) setMood(zoneMood()); }, 1500);
  function startWorld() {
    world = HeroesWorld.create({
      pack: PACK, save: function () { return S; }, cls: function () { return S ? S.cls : "knight"; },
      hud: function () { var st = stats(S); return { hp: S.hp, hpMax: st.hp, mp: S.mp, mpMax: st.mp, lv: charLevel(S), gold: S.gold, saved: lastSave, quests: ((S.quests && S.quests.list) || []).filter(function (q) { return !q.done; }).map(function (q) { return { t: q.text.length > 18 ? q.text.slice(0, 17) + "…" : q.text, have: q.have, need: q.need }; }) }; },
      lotInfo: lotInfo, onLot: onLot, onEat: function () { eat(); save(); refreshLog(); },
      onFight: startBattle, decor: decorList, npcMark: npcMark, onNpc: function (n) { npcSel = n; tab = "npc"; render(); }, onDungeon: enterDungeon,
      onBuilding: function (id) {
        if (id === "workshop") tab = "craft"; else if (id === "board") tab = "quests"; else { tab = "shop"; shopSec = id; }
        render();
      },
      onCamp: function () { var st = stats(S); S.hp = st.hp; S.mp = st.mp; save(); },
      onGather: function (kind, zl) {
        var skill = kind === "herb" || kind === "wheat" ? "farming" : "gathering", lv = S.skills[skill].lv;
        var n = rnd(1, 2 + Math.floor(lv / 4)) * (1 + Math.floor(zl / 25));
        addMat(kind, n); npcTrack("gather", kind, n); var xp = gainXp(skill, 8 + 2.5 * zl); save();
        return { text: "+" + n + " " + MATS[kind] + "  +" + xp + "xp", color: "#fde68a" };
      },
      onChest: function (zl) {
        var gold = Math.round((10 + 5 * zl) * rnd(80, 130) / 100), txt = "+" + gold + "g";
        S.gold += gold;
        if (Math.random() < 0.5) { var it = dropGear(zl, 1); if (addItem(it)) { say("★ Chest: " + gearLabel(it)); txt += "  " + RARITY[it.r] + " gear!"; } }
        save(); return { text: txt, color: "#fbbf24" };
      }
    });
    setInterval(function () {
      if (!S || battle || tab !== "world") return;
      var st = stats(S), z = world.zone(), k = z.safe ? 0.012 : 0.004;
      S.hp = Math.min(st.hp, S.hp + Math.max(1, st.hp * k)); S.mp = Math.min(st.mp, S.mp + Math.max(1, st.mp * k));
    }, 2000);
  }
  assets.forEach(function (p) {
    var im = p === "tilemap" ? SHEET : img(p);
    im.onload = ready;
    im.onerror = function () { app.textContent = "Could not load game art."; };
    im.src = p === "tilemap" ? "assets/heroes/tilemap_packed.png" : p;
  });
})();
