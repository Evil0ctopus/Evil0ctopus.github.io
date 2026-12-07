/* Heroes of the Reef — open world engine.
   Generates a 192x128 tile world, renders it on a canvas and handles movement, roaming monsters,
   gathering nodes, chests, boss lairs, camps (fast travel), the town and the homestead plots.
   heroes.js supplies the game rules through the hooks passed to HeroesWorld.create(). */
(function () {
  "use strict";
  var SPX = 99.5, SPY = 65.5, W = 192, H = 128, TX = 96, TY = 64, SAFE = 14, TS = 32, VW = 16, VH = 10, CS = 16, CW = W / CS, CH = H / CS;
  var HOME = { x: 114, y: 57, cols: 4, rows: 4 };
  var BIOMES = ["village", "forest", "desert", "swamp", "snow", "ruins", "dungeon", "castle", "cyber_city", "research_lab", "space_colony"];
  var ZONE_NAMES = { village: "Rivermoor Fields", forest: "Greenreef Forest", desert: "Sunscar Desert", swamp: "Murkfen Swamp", snow: "Frostpeak Tundra", ruins: "Forgotten Ruins", dungeon: "Hollow Depths", castle: "Ashen Citadel", cyber_city: "Neon Ruins", research_lab: "Silent Laboratory", space_colony: "Moonbase Outskirts" };
  var MAPCOL = { village: "#4d8f3a", forest: "#2f6b2f", desert: "#d9b45f", swamp: "#4b5d3a", snow: "#dbe9f4", ruins: "#8a8f6a", dungeon: "#4a4358", castle: "#7a3a3a", cyber_city: "#3b3f8f", research_lab: "#3f8f8a", space_colony: "#8f8f9f" };
  var BOSSES = [
    { id: "slime_king", name: "Slime King", sprite: "boss_slime_king", lv: 6, biome: "forest", dx: -13, dy: 6 },
    { id: "goblin_chief", name: "Goblin Chief", sprite: "goblin_chief", lv: 11, biome: "forest", dx: 14, dy: -13 },
    { id: "stone_golem", name: "Stone Golem", sprite: "boss_stone_golem", lv: 20, biome: "ruins", dx: -24, dy: -15 },
    { id: "shadow_lord", name: "Shadow Lord", sprite: "boss_shadow_lord", lv: 28, biome: "swamp", dx: 30, dy: 22 },
    { id: "frost_wyrm", name: "Frost Wyrm", sprite: "boss_frost_wyrm", lv: 36, biome: "snow", dx: -10, dy: -45 },
    { id: "gilded_drake", name: "Gilded Drake", sprite: "dragon_gold", lv: 44, biome: "desert", dx: 52, dy: -15 },
    { id: "lich_king", name: "Lich King", sprite: "boss_lich_king", lv: 54, biome: "dungeon", dx: -58, dy: 28 },
    { id: "elder_dragon", name: "Elder Dragon", sprite: "boss_elder_dragon", lv: 66, biome: "castle", dx: 70, dy: -35 },
    { id: "mech_titan", name: "Mech Titan", sprite: "boss_mech_titan", lv: 80, biome: "cyber_city", dx: -85, dy: -35 },
    { id: "overmind", name: "The Overmind", sprite: "boss_overmind", lv: 94, biome: "space_colony", dx: 88, dy: 50 },
    { id: "orc_warlord", name: "Orc Warlord", sprite: "orc_warlord", lv: 24, biome: "desert", dx: 40, dy: -3 },
    { id: "bone_dragon", name: "Bone Dragon", sprite: "dragon_bone", lv: 40, biome: "ruins", dx: -40, dy: -30 },
    { id: "amethyst_wyrm", name: "Amethyst Wyrm", sprite: "dragon_amethyst", lv: 72, biome: "castle", dx: 45, dy: 38 },
    { id: "shadow_dragon", name: "Umbral Dragon", sprite: "dragon_shadow", lv: 88, biome: "research_lab", dx: -70, dy: 48 },
    { id: "verdant_drake", name: "Verdant Drake", sprite: "dragon_green", lv: 16, biome: "forest", dx: 10, dy: 45 },
    { id: "glacial_dragon", name: "Glacial Dragon", sprite: "dragon_frost", lv: 48, biome: "snow", dx: 30, dy: -40 },
    { id: "crimson_dragon", name: "Crimson Dragon", sprite: "dragon_red", lv: 60, biome: "desert", dx: 60, dy: 10 },
    { id: "tempest_dragon", name: "Tempest Dragon", sprite: "dragon_blue", lv: 82, biome: "ruins", dx: -62, dy: -10 }
  ];
  var MON = {
    village: [["slime", "Slime"], ["goblin_grunt", "Goblin Grunt"], ["goblin_archer", "Goblin Archer"]],
    forest: [["slime_green", "Green Slime"], ["goblin_grunt", "Goblin Grunt"], ["wolf", "Forest Wolf"], ["slime_poison", "Toxic Slime"]],
    snow: [["wolf", "Snow Wolf"], ["slime_ice", "Ice Slime"], ["skeleton", "Frozen Skeleton"]],
    desert: [["orc_brute", "Orc Brute"], ["slime_fire", "Magma Slime"], ["drake", "Sand Drake"]],
    swamp: [["slime_poison", "Bog Slime"], ["skeleton", "Bog Skeleton"], ["shadow_hound", "Shadow Hound"]],
    ruins: [["skeleton", "Ruin Skeleton"], ["orc_warrior", "Orc Warrior"], ["drake", "Ruin Drake"], ["goblin_shaman", "Goblin Shaman"]],
    dungeon: [["skeleton_mage", "Skeleton Mage"], ["skeleton_knight", "Skeleton Knight"], ["shadow_wraith", "Wraith"], ["skeleton_archer", "Skeleton Archer"]],
    castle: [["orc_warlord", "Orc Warlord"], ["skeleton_knight", "Castle Knight"], ["dragon_red", "Red Whelp"], ["dragon_blue", "Blue Whelp"], ["orc_shaman", "Orc Shaman"]],
    cyber_city: [["robot_security", "Security Bot"], ["robot_drone", "Drone"], ["robot_assault", "Assault Bot"]],
    research_lab: [["alien_grey", "Grey Alien"], ["alien_crawler", "Crawler"], ["robot_spider", "Spider Bot"]],
    space_colony: [["alien_beetle", "Moon Beetle"], ["alien_crawler", "Void Crawler"], ["robot_assault", "Assault Bot"], ["shadow_wraith", "Void Wraith"], ["dragon_amethyst", "Amethyst Whelp"]]
  };
  var NODES = {
    village: { wheat: 4, herb: 3, wood: 3, ore: 1 }, forest: { wood: 5, herb: 4, wheat: 1, ore: 1 }, desert: { ore: 4, crystal: 1, herb: 1 },
    swamp: { herb: 5, wood: 2, crystal: 1 }, snow: { ore: 3, wood: 2, crystal: 2, herb: 1 }, ruins: { ore: 3, herb: 2, crystal: 2, wood: 1 },
    dungeon: { ore: 4, crystal: 3 }, castle: { ore: 3, crystal: 3, wheat: 1 }, cyber_city: { ore: 4, crystal: 3 },
    research_lab: { crystal: 4, herb: 2, ore: 2 }, space_colony: { crystal: 5, ore: 3 }
  };
  var PROPS = {
    village: [0.02, ["tree_oak", "tree_cherry"]], forest: [0.13, ["tree_oak", "tree_big", "tree_pine", "tree_autumn", "tree_oak"]], desert: [0.012, ["tree_palm", "tree_dead"]],
    swamp: [0.07, ["tree_willow", "tree_dead", "mushroom_giant"]], snow: [0.08, ["tree_snowpine", "tree_snowpine", "tree_dead"]], ruins: [0.04, ["tree_dead", "pillar_ruin", "statue_ruin"]],
    dungeon: [0.02, ["pillar_ruin", "statue_ruin"]], castle: [0.025, ["pillar_ruin", "statue_ruin", "tree_dead"]], cyber_city: [0.04, ["cyber_tree", "lamp_post", "antenna", "vending_machine"]],
    research_lab: [0.03, ["specimen_tank", "antenna"]], space_colony: [0.03, ["crystal_cluster", "antenna"]]
  };
  var OBST = { village: 0.02, forest: 0.03, desert: 0.03, swamp: 0.04, snow: 0.04, ruins: 0.04, dungeon: 0.05, castle: 0.04, cyber_city: 0.04, research_lab: 0.04, space_colony: 0.04 };
  var TOWN = [
    { id: "smith", label: "Blacksmith", spr: "blacksmith_forge", x: 88, y: 57 },
    { id: "armory", label: "Armory", spr: "shop_armory", x: 96, y: 57 },
    { id: "market", label: "Market", spr: "shop_general", x: 104, y: 57 },
    { id: "inn", label: "The Inn", spr: "inn_tavern", x: 88, y: 71 },
    { id: "workshop", label: "Workshop", spr: "tower_arcane", x: 96, y: 71 },
    { id: "board", label: "Quest Board", spr: "house_large_manor", x: 104, y: 71 }
  ];
  var DECO = [["house_small_cottage", 80, 62], ["house_small_thatch", 80, 68], ["house_small_log", 112, 62], ["house_small_stone", 112, 68], ["shop_bakery", 81, 56], ["shop_potion", 111, 56]];
  var LOT_SPR = { farm: "farm_barn", lumber: "house_small_log", mine: "blacksmith_dwarven", lodge: "inn_lodge", workshop: "shop_general", store: "farm_granary", healer: "tower_druid", hall: "castle_royal", library: "tower_arcane", stable: "farm_stable", forge: "blacksmith_forge", kitchen: "shop_bakery" };
  var POSTS = [["Greenreef Post", 2, 32], ["Sunscar Oasis", 42, -4], ["Frostpeak Lodge", -28, -38], ["Dustwind Fort", -52, 8], ["Skyhold Harbor", 66, 22], ["Neonhaven", -78, -2], ["Starport Alpha", 82, -12], ["Southwatch", -30, 40], ["Eastreach Camp", 30, -25], ["Westmarch Keep", -62, -30]];
  var POST_NPC = [["Ranger Willa", "ranger"], ["Trader Qasim", "farmer"], ["Sage Ilvane", "wizard"], ["Scout Mirren", "assassin"], ["Captain Rook", "pirate"], ["Bonewright Edda", "necromancer"], ["Sister Alva", "cleric"], ["Warden Fenn", "knight"], ["Tinker Pim", "farmer"], ["Lady Orsolya", "wizard"]];
  var TOWN_NPC = [["maren", "Elder Maren", "cleric", 99, 62], ["tobias", "Guard Tobias", "knight", 93, 67], ["salt", "Old Salt", "pirate", 101, 67]];
  var DUNGEONS = [["Mossy Burrow", -22, 14, 3], ["Sunken Crypt", 22, -28, 4], ["Frostbite Cavern", -30, -52, 4], ["Scorched Vault", 44, 12, 5], ["Bone Catacombs", -45, 20, 5], ["Ashen Undercroft", 62, 0, 6], ["Neon Undercity", -70, -12, 6], ["The Void Rift", 80, 28, 7]];
  var DG_CD = 900000;
  var NODE_RESPAWN = 90000, CHEST_RESPAWN = 600000, BOSS_RESPAWN = 300000, MON_RESPAWN = 45000;
  var PCOL = { wood: ["#92400e", "#b45309", "#d97706"], ore: ["#9ca3af", "#e5e7eb", "#6b7280"], herb: ["#4ade80", "#16a34a", "#bbf7d0"], wheat: ["#fde047", "#eab308", "#fef08a"], crystal: ["#67e8f9", "#a5f3fc", "#e0f2fe"], hit: ["#ffffff", "#fde68a", "#fca5a5"], coin: ["#fbbf24", "#fde68a"], magic: ["#c084fc", "#e9d5ff"] };
  var ARCH = ["weak", "weak", "normal", "normal", "normal", "normal", "normal", "tank", "glass", "elite"];

  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(x, y, s) { var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  function vnoise(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s) { return vnoise(x, y, s) * 0.65 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.35; }
  function lvAt(x, y) { var d = Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)); var e = Math.max(0, d - 12); return Math.max(1, Math.min(100, Math.floor(1 + e * 0.55 + e * e * 0.0045))); }

  // ---------- generation (deterministic) ----------
  function generate() {
    var rnd = mulberry(20240611), g = {};
    g.biome = new Uint8Array(W * H); g.blk = new Uint8Array(W * H); g.ground = new Uint8Array(W * H); g.deco = new Uint8Array(W * H);
    g.water = new Uint8Array(W * H); g.keep = new Uint8Array(W * H);
    g.dungeons = []; g.npcs = []; g.props = []; g.nodes = []; g.chests = []; g.camps = []; g.bosses = []; g.buildings = []; g.mons = []; g.lots = [];
    var cells = [], i, x, y;
    for (var cy = 0; cy < CH; cy++) for (var cx = 0; cx < CW; cx++) {
      var px = cx * CS + 2 + rnd() * (CS - 4), py = cy * CS + 2 + rnd() * (CS - 4), d = Math.sqrt((px - TX) * (px - TX) + (py - TY) * (py - TY));
      var list = d < 12 ? ["village"] : d < 34 ? ["forest", "forest", "village", "swamp"] : d < 56 ? ["snow", "desert", "ruins", "swamp", "forest"] : d < 80 ? ["dungeon", "ruins", "snow", "desert", "swamp"] : d < 100 ? ["castle", "dungeon", "cyber_city", "ruins"] : ["cyber_city", "research_lab", "space_colony", "castle"];
      cells.push({ x: px, y: py, b: BIOMES.indexOf(list[Math.floor(rnd() * list.length)]), boss: -1 });
    }
    BOSSES.forEach(function (b, bi) {
      var lx = TX + b.dx, ly = TY + b.dy, c = cells[Math.floor(ly / CS) * CW + Math.floor(lx / CS)];
      c.x = lx; c.y = ly; c.b = BIOMES.indexOf(b.biome); c.boss = bi;
      g.bosses.push({ def: b, x: lx, y: ly, id: b.id });
    });
    function cellAt(x, y) {
      var cx = Math.floor(x / CS), cy = Math.floor(y / CS), b1 = 1e9, b2 = 1e9, c1 = null, c2 = null;
      for (var j = -1; j <= 1; j++) for (var k = -1; k <= 1; k++) {
        var nx = cx + k, ny = cy + j; if (nx < 0 || ny < 0 || nx >= CW || ny >= CH) continue;
        var c = cells[ny * CW + nx], dd = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y);
        if (dd < b1) { b2 = b1; c2 = c1; b1 = dd; c1 = c; } else if (dd < b2) { b2 = dd; c2 = c; }
      }
      return [c1, c2, Math.sqrt(b2) - Math.sqrt(b1)];
    }
    function inHome(x, y, m) { return x >= HOME.x - m && x < HOME.x + HOME.cols * 4 + m && y >= HOME.y - m && y < HOME.y + HOME.rows * 4 + m; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var tdist = Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)), r = cellAt(x + 0.5, y + 0.5), bi = r[0].b;
      if (r[2] < 1.6 && r[1] && hash(x, y, 3) < 0.35) bi = r[1].b;
      if (tdist < 13.5 || inHome(x, y, 2)) bi = 0;
      g.biome[y * W + x] = bi;
      if (tdist < 15 || inHome(x, y, 3)) g.keep[y * W + x] = 1;
    }
    g.bosses.forEach(function (b) { markKeep(b.x, b.y, 4); });
    cells.forEach(function (c, ci) {
      if (c.boss >= 0) return;
      var d = Math.sqrt((c.x - TX) * (c.x - TX) + (c.y - TY) * (c.y - TY));
      if (d > 20 && rnd() < 0.42 && c.x > 4 && c.y > 4 && c.x < W - 4 && c.y < H - 4) {
        var cx2 = Math.round(c.x), cy2 = Math.round(c.y);
        g.camps.push({ id: "camp" + ci, x: cx2, y: cy2, name: "Camp · " + ZONE_NAMES[BIOMES[g.biome[cy2 * W + cx2]]] });
        markKeep(cx2, cy2, 3);
      }
    });
    POSTS.forEach(function (p, pi2) { var qx = TX + p[1], qy = TY + p[2]; g.camps.push({ id: "post" + pi2, x: qx, y: qy, name: p[0], st: true }); markKeep(qx, qy, 8); });
    DUNGEONS.forEach(function (d, di) { var qx = TX + d[1], qy = TY + d[2]; g.dungeons.push({ id: "dg" + di, name: d[0], x: qx, y: qy, rooms: d[3] }); markKeep(qx, qy, 3); });
    function markKeep(cx, cy, rad) { for (var yy = Math.floor(cy - rad); yy <= cy + rad; yy++) for (var xx = Math.floor(cx - rad); xx <= cx + rad; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) g.keep[yy * W + xx] = 1; }
    // vertex grid for secondary terrain (autotile corners)
    var secv = new Uint8Array((W + 1) * (H + 1));
    for (y = 0; y <= H; y++) for (x = 0; x <= W; x++) {
      var sec = fbm(x / 7, y / 7, 21) > 0.66, td = Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY));
      if (td < 14) { var ax = Math.abs(x - TX), ay = Math.abs(y - TY); sec = (ax <= 6 && ay <= 6 && !(ax === 6 && ay === 6)) || (ax <= 1 && ay <= 13) || (ay <= 1 && ax <= 13 + 2); }
      if (inHome(x, y, 1) || g.keep[Math.min(H - 1, y) * W + Math.min(W - 1, x)] && td >= 14) sec = false;
      secv[y * (W + 1) + x] = sec ? 1 : 0;
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; var b = BIOMES[g.biome[i]], keep = g.keep[i];
      var s = (W + 1), idx = secv[y * s + x] * 8 + secv[y * s + x + 1] * 4 + secv[(y + 1) * s + x] * 2 + secv[(y + 1) * s + x + 1];
      var v = hash(x, y, 5);
      if (idx === 0) g.ground[i] = v < 0.72 ? Math.floor(hash(x, y, 6) * 4) : 4 + Math.floor(hash(x, y, 7) * 4);
      else if (idx === 15) { g.ground[i] = 24 + Math.floor(hash(x, y, 6) * 4); if (b === "dungeon") { g.blk[i] = 1; } }
      else g.ground[i] = 8 + idx;
      var edge = x < 2 || y < 2 || x >= W - 2 || y >= H - 2;
      if (edge) { g.water[i] = 1; g.blk[i] = 1; continue; }
      if (!keep && fbm(x / 9, y / 9, 11) > (b === "desert" ? 0.74 : 0.68)) { g.water[i] = 1; g.blk[i] = 1; continue; }
      if (keep || idx !== 0 && idx !== 15) continue;
      if (hash(x, y, 8) < OBST[b]) { g.deco[i] = 28 + Math.floor(hash(x, y, 9) * 4); g.blk[i] = 1; continue; }
      var pr = PROPS[b];
      if (hash(x, y, 10) < pr[0]) { g.props.push({ x: x, y: y, spr: pr[1][Math.floor(hash(x, y, 12) * pr[1].length)], b: b }); g.blk[i] = 1; continue; }
    }
    // town edge trees
    for (y = TY - 15; y <= TY + 15; y++) for (x = TX - 15; x <= TX + 15; x++) {
      var dd2 = Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)), ii = y * W + x;
      if (dd2 > 12 && dd2 < 14.5 && hash(x, y, 31) < 0.3 && !g.blk[ii] && !(Math.abs(x - TX) <= 2 || Math.abs(y - TY) <= 2)) { g.props.push({ x: x, y: y, spr: hash(x, y, 32) < 0.5 ? "tree_oak" : "tree_cherry", b: "village" }); g.blk[ii] = 1; }
    }
    // clear the lairs
    g.bosses.forEach(function (b) { for (var yy = Math.floor(b.y) - 3; yy <= b.y + 3; yy++) for (var xx = Math.floor(b.x) - 3; xx <= b.x + 3; xx++) { var q = yy * W + xx; g.blk[q] = 0; g.water[q] = 0; g.deco[q] = 0; } });
    g.camps.forEach(function (c) { for (var yy = c.y - 2; yy <= c.y + 2; yy++) for (var xx = c.x - 2; xx <= c.x + 2; xx++) { var q = yy * W + xx; g.blk[q] = 0; g.water[q] = 0; g.deco[q] = 0; } });
    g.camps.forEach(function (c) { if (c.st) for (var yy = c.y - 6; yy <= c.y + 4; yy++) for (var xx = c.x - 7; xx <= c.x + 7; xx++) { var q = yy * W + xx; g.blk[q] = 0; g.water[q] = 0; g.deco[q] = 0; } });
    g.dungeons.forEach(function (d) { for (var yy = d.y - 2; yy <= d.y + 2; yy++) for (var xx = d.x - 2; xx <= d.x + 2; xx++) { var q = yy * W + xx; g.blk[q] = 0; g.water[q] = 0; g.deco[q] = 0; } });
    g.props = g.props.filter(function (p) { return !g.bosses.some(function (b) { return Math.abs(p.x - b.x) <= 3 && Math.abs(p.y - b.y) <= 3; }) && !g.camps.some(function (c) { return Math.abs(p.x - c.x) <= 2 && Math.abs(p.y - c.y) <= 2; }); });
    // buildings (size known from the art pack)
    var SZ = { blacksmith_forge: [128, 96], shop_armory: [96, 96], shop_general: [96, 96], inn_tavern: [160, 128], tower_arcane: [64, 160], house_large_manor: [128, 128], house_small_cottage: [96, 96], house_small_thatch: [96, 96], house_small_log: [96, 96], house_small_stone: [96, 96], shop_bakery: [96, 96], shop_potion: [96, 96] };
    function addBuilding(o, interactive) {
      var sz = SZ[o.spr]; o.w = sz[0]; o.h = sz[1]; o.px = o.x * TS + 16 - o.w / 2; o.py = o.y * TS - o.h;
      var x0 = Math.floor((o.px + 4) / TS), x1 = Math.ceil((o.px + o.w - 4) / TS) - 1, y0 = Math.floor((o.y * TS - Math.min(o.h, 64)) / TS);
      for (var yy = y0; yy < o.y; yy++) for (var xx = x0; xx <= x1; xx++) { g.blk[yy * W + xx] = 1; g.props = g.props.filter(function (p) { return !(p.x === xx && p.y === yy); }); }
      o.door = interactive; g.buildings.push(o);
    }
    TOWN.forEach(function (t) { addBuilding({ id: t.id, label: t.label, spr: t.spr, x: t.x, y: t.y }, true); });
    g.camps.forEach(function (c, ci3) {
      if (!c.st) return;
      addBuilding({ id: "market", label: "Market", spr: "shop_general", x: c.x - 4, y: c.y - 1 }, true); addBuilding({ id: "inn", label: "The Inn", spr: "inn_tavern", x: c.x + 5, y: c.y - 1 }, true);
      var pn = POST_NPC[+c.id.slice(4)]; g.npcs.push({ id: "np" + c.id.slice(4), name: pn[0], cls: pn[1], x: c.x + 2.5, y: c.y + 1.5, post: c.name });
    });
    TOWN_NPC.forEach(function (n) { g.npcs.push({ id: n[0], name: n[1], cls: n[2], x: n[3] + 0.5, y: n[4] + 0.5, post: "Rivermoor" }); });
    DECO.forEach(function (d) { addBuilding({ spr: d[0], x: d[1], y: d[2] }, false); });
    g.fountain = { x: TX, y: TY }; g.blk[TY * W + TX] = 1; g.blk[TY * W + TX - 1] = 1; g.blk[(TY - 1) * W + TX] = 1; g.blk[(TY - 1) * W + TX - 1] = 1;
    // homestead lots
    for (var li = 0; li < HOME.cols * HOME.rows; li++) {
      var lx2 = HOME.x + (li % HOME.cols) * 4, ly2 = HOME.y + Math.floor(li / HOME.cols) * 4;
      g.lots.push({ i: li, x: lx2 + 2, y: ly2 + 3 });
      for (var yy2 = ly2; yy2 < ly2 + 4; yy2++) for (var xx2 = lx2; xx2 < lx2 + 4; xx2++) { var q2 = yy2 * W + xx2; g.blk[q2] = 0; g.water[q2] = 0; g.deco[q2] = 0; }
      g.props = g.props.filter(function (p) { return !(p.x >= lx2 && p.x < lx2 + 4 && p.y >= ly2 && p.y < ly2 + 4); });
    }
    // nodes, chests, monsters
    function freeTile(x, y) { var q = y * W + x; return x > 2 && y > 2 && x < W - 3 && y < H - 3 && !g.blk[q] && !g.keep[q]; }
    var t, tries;
    for (tries = 0; tries < 5200 && g.nodes.length < 1900; tries++) {
      x = 3 + Math.floor(rnd() * (W - 6)); y = 3 + Math.floor(rnd() * (H - 6));
      if (!freeTile(x, y) && !(Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)) < 24 && !g.blk[y * W + x] && Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)) > 15 && !inHome(x, y, 3))) continue;
      var tbl = NODES[BIOMES[g.biome[y * W + x]]], tot = 0, k; for (k in tbl) tot += tbl[k];
      var roll = rnd() * tot, kind = "herb"; for (k in tbl) { roll -= tbl[k]; if (roll < 0) { kind = k; break; } }
      g.nodes.push({ i: g.nodes.length, x: x, y: y, kind: kind, v: Math.floor(rnd() * 4) });
    }
    for (tries = 0; tries < 2500 && g.chests.length < 170; tries++) {
      x = 3 + Math.floor(rnd() * (W - 6)); y = 3 + Math.floor(rnd() * (H - 6));
      if (freeTile(x, y) && Math.sqrt((x - TX) * (x - TX) + (y - TY) * (y - TY)) > 18) g.chests.push({ i: g.chests.length, x: x, y: y });
    }
    var pool = [];
    for (tries = 0; tries < 9000 && g.mons.length < 900; tries++) {
      x = 3 + Math.floor(rnd() * (W - 6)); y = 3 + Math.floor(rnd() * (H - 6));
      if (!freeTile(x, y)) continue;
      var mb = BIOMES[g.biome[y * W + x]], mt = MON[mb], md = mt[Math.floor(rnd() * mt.length)];
      var lv = Math.max(1, lvAt(x, y) + Math.floor(rnd() * 3) - 1);
      g.mons.push({ i: g.mons.length, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, sprite: md[0], name: md[1], lv: lv, arche: ARCH[Math.floor(rnd() * ARCH.length)], dead: 0, ignore: 0, wt: 0, tx: 0, ty: 0, face: 1, chase: false });
    }
    pool = null;
    g.npcs.forEach(function (n) { n.lv = Math.max(1, lvAt(Math.floor(n.x), Math.floor(n.y))); n.biome = BIOMES[g.biome[Math.floor(n.y) * W + Math.floor(n.x)]]; });
    g.dungeons.forEach(function (d) { d.lv = Math.max(1, lvAt(d.x, d.y)); d.biome = BIOMES[g.biome[d.y * W + d.x]]; });
    return g;
  }

  // ---------- engine ----------
  function create(opts) {
    var G = generate(), PACK = opts.pack, IM = {}, S = null, now = Date.now();
    var canvas = document.createElement("canvas");
    if (window.innerWidth < 600) { VW = 12; VH = 14; }
    canvas.width = VW * TS; canvas.height = VH * TS; canvas.style.maxWidth = "min(100%, " + Math.round(78 * VW / VH) + "vh)"; canvas.className = "hw-canvas"; canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Game world. Move with arrow keys or WASD, E to interact, M for the map.");
    var cx = canvas.getContext("2d");
    var hero = { x: SPX, y: SPY, dir: 0, moving: false, path: null, goal: null, act: null, frame: 0 };
    var keys = {}, parts = [], floats = [], toasts = [], pend = null, mapOpen = false, steer = null, joy = null, joyId = null, coarse = false, mark = null, running = false, last = 0, saveT = 0, fogDirty = true, tapT = 0;
    var mapCv = document.createElement("canvas"); mapCv.width = W; mapCv.height = H; var mc = mapCv.getContext("2d");
    var nodeIcons = {}, nearest = null, lastZone = "";
    var rng = Math.random;

    try { coarse = (window.matchMedia && matchMedia("(pointer: coarse)").matches) || "ontouchstart" in window || /[?&]touch=1/.test(location.search); } catch (e) { coarse = false; }
    var JOY = { x: 54, r: 38 }, BTN = { r: 24 };
    function joyC() { return { x: JOY.x, y: canvas.height - 54 }; }
    function actC() { return { x: canvas.width - 44, y: canvas.height - 48 }; }
    function eatC() { return { x: canvas.width - 44, y: canvas.height - 92 }; }
    function im(path) { if (!IM[path]) { IM[path] = new Image(); IM[path].src = PACK + path; } return IM[path]; }
    function ok(i) { return i.complete && i.naturalWidth > 0; }
    function tileColor(x, y) { var i = y * W + x; return G.water[i] ? "#2d5f9a" : MAPCOL[BIOMES[G.biome[i]]]; }
    function fogKey(x, y) { return Math.floor(y / 4) * (W / 4) + Math.floor(x / 4); }
    function loadSave() {
      S = opts.save(); if (!S) return;
      var w = S.world;
      if (!w) w = S.world = { x: SPX, y: SPY, fog: "", dep: {}, wp: { town: 1 } };
      if (!w.fog || w.fog.length !== (W / 4) * (H / 4)) w.fog = new Array((W / 4) * (H / 4) + 1).join("0");
      w.dep = w.dep || {}; w.wp = w.wp || { town: 1 };
      hero.x = w.x; hero.y = w.y; hero.path = null; hero.goal = null; hero.act = null;
      if (G.blk[Math.floor(hero.y) * W + Math.floor(hero.x)]) { hero.x = SPX; hero.y = SPY; }
      paintMap(); reveal(true);
    }
    function paintMap() {
      mc.fillStyle = "#000"; mc.fillRect(0, 0, W, H);
      var f = S.world.fog;
      for (var cy2 = 0; cy2 < H / 4; cy2++) for (var cx2 = 0; cx2 < W / 4; cx2++) if (f.charAt(cy2 * (W / 4) + cx2) === "1") paintChunk(cx2, cy2);
    }
    function paintChunk(cx2, cy2) { for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { mc.fillStyle = tileColor(cx2 * 4 + x, cy2 * 4 + y); mc.fillRect(cx2 * 4 + x, cy2 * 4 + y, 1, 1); } }
    function reveal(all) {
      var f = S.world.fog, ccx = Math.floor(hero.x / 4), ccy = Math.floor(hero.y / 4), ch = false;
      for (var y = ccy - 2; y <= ccy + 2; y++) for (var x = ccx - 2; x <= ccx + 2; x++) {
        if (x < 0 || y < 0 || x >= W / 4 || y >= H / 4) continue;
        var k = y * (W / 4) + x;
        if (f.charAt(k) !== "1") { f = f.substring(0, k) + "1" + f.substring(k + 1); paintChunk(x, y); ch = true; }
      }
      if (ch) S.world.fog = f;
    }

    // ---------- helpers ----------
    function blocked(x, y) { var tx = Math.floor(x), ty = Math.floor(y); return tx < 0 || ty < 0 || tx >= W || ty >= H || G.blk[ty * W + tx] === 1; }
    function boxBlocked(x, y) { return blocked(x - 0.26, y - 0.12) || blocked(x + 0.26, y - 0.12) || blocked(x - 0.26, y + 0.12) || blocked(x + 0.26, y + 0.12); }
    function zone() {
      var tx = Math.max(0, Math.min(W - 1, Math.floor(hero.x))), ty = Math.max(0, Math.min(H - 1, Math.floor(hero.y))), b = BIOMES[G.biome[ty * W + tx]];
      var d = Math.sqrt((hero.x - TX) * (hero.x - TX) + (hero.y - TY) * (hero.y - TY)), main = d < 13.5, home = inHomeRect(hero.x, hero.y), post = null;
      for (var pi3 = 0; pi3 < G.camps.length; pi3++) { var pc = G.camps[pi3]; if (pc.st && Math.abs(hero.x - pc.x) < 9 && Math.abs(hero.y - pc.y) < 7) { post = pc; break; } }
      var inTown = main || !!post;
      return { biome: b, lv: main || home ? 1 : lvAt(tx, ty), name: main ? "Rivermoor Town" : post ? post.name : home ? "Your Homestead" : ZONE_NAMES[b], town: inTown, main: main, home: home, safe: d < SAFE || home || !!post };
    }
    function inHomeRect(x, y) { return x >= HOME.x - 1 && x < HOME.x + HOME.cols * 4 + 1 && y >= HOME.y - 1 && y < HOME.y + HOME.rows * 4 + 1; }
    function dep(key, ms) { var t = S.world.dep[key]; if (!t) return false; if (Date.now() - t > ms) { delete S.world.dep[key]; return false; } return true; }
    function toast(t) { toasts.push({ t: t, at: Date.now() }); if (toasts.length > 3) toasts.shift(); }
    function floatText(t, col, x, y) { floats.push({ t: t, c: col || "#fff", x: x === undefined ? hero.x : x, y: (y === undefined ? hero.y : y) - 1, at: Date.now() }); }
    function burst(kind, x, y, n) {
      var cols = PCOL[kind] || PCOL.hit;
      for (var i = 0; i < (n || 10); i++) parts.push({ x: x, y: y - 0.4, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3 - 0.5, c: cols[i % cols.length], at: Date.now(), life: 500 + Math.random() * 300 });
    }

    // BFS path on the tile grid (4-neighbour), returns centre points or null
    function findPath(sx, sy, gx, gy) {
      if (sx === gx && sy === gy) return [];
      var R = 34, x0 = Math.max(0, Math.min(sx, gx) - R), y0 = Math.max(0, Math.min(sy, gy) - R), x1 = Math.min(W - 1, Math.max(sx, gx) + R), y1 = Math.min(H - 1, Math.max(sy, gy) + R);
      var w = x1 - x0 + 1, h = y1 - y0 + 1, prev = new Int32Array(w * h).fill(-2), q = [sy * W + sx], head = 0, found = false;
      prev[(sy - y0) * w + sx - x0] = -1;
      while (head < q.length) {
        var c = q[head++], cx3 = c % W, cy3 = Math.floor(c / W);
        if (cx3 === gx && cy3 === gy) { found = true; break; }
        var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (var k = 0; k < 4; k++) {
          var nx = cx3 + nb[k][0], ny = cy3 + nb[k][1];
          if (nx < x0 || ny < y0 || nx > x1 || ny > y1 || G.blk[ny * W + nx]) continue;
          var li = (ny - y0) * w + nx - x0; if (prev[li] !== -2) continue;
          prev[li] = c; q.push(ny * W + nx);
        }
      }
      if (!found) return null;
      var p = [], cur = gy * W + gx;
      while (cur !== sy * W + sx) { p.push({ x: cur % W + 0.5, y: Math.floor(cur / W) + 0.5 }); cur = prev[(Math.floor(cur / W) - y0) * w + cur % W - x0]; }
      return p.reverse();
    }
    function nearestFree(tx, ty) {
      for (var r = 0; r < 4; r++) for (var y = ty - r; y <= ty + r; y++) for (var x = tx - r; x <= tx + r; x++) if (x >= 0 && y >= 0 && x < W && y < H && !G.blk[y * W + x]) return [x, y];
      return null;
    }
    function goTo(tx, ty, ent) {
      var f = nearestFree(tx, ty); if (!f) return;
      var p = findPath(Math.floor(hero.x), Math.floor(hero.y), f[0], f[1]);
      if (!p) { toast("Can't find a way there."); return; }
      hero.path = p; hero.goal = ent || null; hero.act = null; mark = { x: f[0] + 0.5, y: f[1] + 0.5, at: Date.now() };
    }

    // ---------- entities ----------
    function entList() {
      var out = [], hx = hero.x, hy = hero.y, i, e;
      for (i = 0; i < G.nodes.length; i++) { e = G.nodes[i]; if (Math.abs(e.x + 0.5 - hx) < 2.5 && Math.abs(e.y + 0.5 - hy) < 2.5 && !dep("n" + e.i, NODE_RESPAWN)) out.push({ t: "node", e: e, x: e.x + 0.5, y: e.y + 0.5, r: 1.3 }); }
      for (i = 0; i < G.chests.length; i++) { e = G.chests[i]; if (Math.abs(e.x + 0.5 - hx) < 2.5 && Math.abs(e.y + 0.5 - hy) < 2.5 && !dep("c" + e.i, CHEST_RESPAWN)) out.push({ t: "chest", e: e, x: e.x + 0.5, y: e.y + 0.5, r: 1.3 }); }
      G.camps.forEach(function (c) { if (Math.abs(c.x + 0.5 - hx) < 3 && Math.abs(c.y + 0.5 - hy) < 3) out.push({ t: "camp", e: c, x: c.x + 0.5, y: c.y + 0.5, r: 1.6 }); });
      G.bosses.forEach(function (b) { if (Math.abs(b.x - hx) < 3 && Math.abs(b.y - hy) < 3 && !dep("b" + b.id, BOSS_RESPAWN)) out.push({ t: "boss", e: b, x: b.x + 0.5, y: b.y + 0.5, r: 2.2 }); });
      G.buildings.forEach(function (b) { if (b.door && Math.abs(b.x + 0.5 - hx) < 3 && Math.abs(b.y + 0.5 - hy) < 3) out.push({ t: "door", e: b, x: b.x + 0.5, y: b.y + 0.5, r: 1.6 }); });
      G.npcs.forEach(function (n) { if (Math.abs(n.x - hx) < 3 && Math.abs(n.y - hy) < 3) out.push({ t: "npc", e: n, x: n.x, y: n.y, r: 1.8 }); });
      G.dungeons.forEach(function (d) { if (Math.abs(d.x + 0.5 - hx) < 3 && Math.abs(d.y + 0.5 - hy) < 3) out.push({ t: "dungeon", e: d, x: d.x + 0.5, y: d.y + 0.5, r: 1.8 }); });
      G.lots.forEach(function (l) { if (Math.abs(l.x + 0.5 - hx) < 3 && Math.abs(l.y + 0.5 - hy) < 3) out.push({ t: "lot", e: l, x: l.x + 0.5, y: l.y + 0.5, r: 1.6 }); });
      return out;
    }
    function labelFor(en) {
      if (en.t === "node") return { wood: "Chop wood", ore: "Mine ore", herb: "Pick herbs", wheat: "Harvest wheat", crystal: "Mine crystal" }[en.e.kind];
      if (en.t === "chest") return "Open chest";
      if (en.t === "camp") return "Rest at camp";
      if (en.t === "boss") return "Challenge " + en.e.def.name + " (Lv " + en.e.def.lv + ")";
      if (en.t === "door") return "Enter " + en.e.label;
      if (en.t === "npc") return "Talk to " + en.e.name + (opts.npcMark(en.e.id) ? " " + opts.npcMark(en.e.id) : "");
      if (en.t === "dungeon") return dep("d" + en.e.id, DG_CD) ? en.e.name + " (recovering)" : "Enter " + en.e.name + " (Lv " + en.e.lv + ")";
      var info = opts.lotInfo(en.e.i);
      return info && info.t ? (info.ready ? "Collect from lot " : "Manage lot ") + (en.e.i + 1) : "Build on lot " + (en.e.i + 1);
    }
    function findNearest() {
      var best = null, bd = 1e9;
      entList().forEach(function (en) { var d = Math.sqrt((en.x - hero.x) * (en.x - hero.x) + (en.y - hero.y) * (en.y - hero.y)); if (d <= en.r && d < bd) { bd = d; best = en; } });
      return best;
    }
    function interact(en) {
      if (!en || hero.act) return;
      hero.path = null; hero.goal = null; steer = null;
      if (en.t === "node") hero.act = { kind: "gather", en: en, at: Date.now(), dur: 1100 };
      else if (en.t === "chest") hero.act = { kind: "chest", en: en, at: Date.now(), dur: 900 };
      else if (en.t === "camp") {
        var s0 = S.world; if (!s0.wp[en.e.id]) { s0.wp[en.e.id] = 1; toast(en.e.name + " discovered — fast travel unlocked."); }
        opts.onCamp(); burst("magic", en.x, en.y, 14); floatText("Rested", "#86efac");
      } else if (en.t === "boss") {
        var b = en.e.def; pend = { boss: en.e };
        opts.onFight({ sprite: b.sprite, name: b.name, lv: b.lv, arche: "boss", boss: true, bossId: b.id, biome: b.biome });
      } else if (en.t === "door") opts.onBuilding(en.e.id);
      else if (en.t === "npc") opts.onNpc(en.e);
      else if (en.t === "dungeon") { if (dep("d" + en.e.id, DG_CD)) toast(en.e.name + " is quiet. Come back later."); else { S.world.wp[en.e.id] = 1; opts.onDungeon(en.e); } }
      else opts.onLot(en.e.i);
      hero.dir = en.y < hero.y - 0.5 ? 1 : 0;
      if (hero.act) faceTo(en.x, en.y);
    }
    function faceTo(x, y) {
      var dx = x - hero.x, dy = y - hero.y;
      if (Math.abs(dx) > Math.abs(dy)) { hero.dir = 2; hero.flip = dx < 0; } else hero.dir = dy < 0 ? 1 : 0;
    }
    function finishAct() {
      var a = hero.act, en = a.en; hero.act = null;
      if (a.kind === "gather") {
        var res = opts.onGather(en.e.kind, lvAt(en.e.x, en.e.y));
        S.world.dep["n" + en.e.i] = Date.now(); burst(en.e.kind, en.x, en.y, 14);
        if (res) floatText(res.text, res.color || "#fff", en.x, en.y);
      } else {
        var r2 = opts.onChest(lvAt(en.e.x, en.e.y));
        S.world.dep["c" + en.e.i] = Date.now(); burst("coin", en.x, en.y, 16);
        if (r2) floatText(r2.text, r2.color || "#fbbf24", en.x, en.y);
      }
    }

    // ---------- update ----------
    function update(dt) {
      var t = Date.now(), dx = 0, dy = 0, speed = 4.4;
      if (!mapOpen) {
        if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
        if (joy && (Math.abs(joy.x) > 0.2 || Math.abs(joy.y) > 0.2)) { dx = joy.x; dy = joy.y; }
        else if (steer) { var ddx = steer.x - ((hero.x - camX()) * TS), ddy = steer.y - ((hero.y - camY()) * TS - 14); if (Math.sqrt(ddx * ddx + ddy * ddy) > 12) { dx = ddx; dy = ddy; } }
      }
      var manual = dx !== 0 || dy !== 0;
      if (manual) { hero.path = null; hero.goal = null; if (hero.act) hero.act = null; var l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l; }
      else if (hero.path && hero.path.length && !hero.act) {
        var p = hero.path[0], px = p.x - hero.x, py = p.y - hero.y, pd = Math.sqrt(px * px + py * py);
        if (pd < 0.1) { hero.path.shift(); } else { dx = px / pd; dy = py / pd; }
      }
      if (!hero.path || !hero.path.length) {
        if (hero.goal && !manual) { var g2 = hero.goal; hero.goal = null; var d3 = Math.sqrt((g2.x - hero.x) * (g2.x - hero.x) + (g2.y - hero.y) * (g2.y - hero.y)); if (d3 <= g2.r + 0.3) interact(g2); }
        hero.path = null;
      }
      hero.moving = (dx !== 0 || dy !== 0) && !hero.act;
      if (hero.moving) {
        var nx = hero.x + dx * speed * dt, ny = hero.y + dy * speed * dt;
        if (!boxBlocked(nx, hero.y)) hero.x = nx; if (!boxBlocked(hero.x, ny)) hero.y = ny;
        if (Math.abs(dx) > Math.abs(dy)) { hero.dir = 2; hero.flip = dx < 0; } else hero.dir = dy < 0 ? 1 : 0;
      }
      if (hero.act && t - hero.act.at >= hero.act.dur) finishAct();
      if (hero.act && t % 280 < dt * 1000 + 16) burst(hero.act.kind === "chest" ? "coin" : hero.act.en.e.kind, hero.act.en.x, hero.act.en.y, 3);
      nearest = hero.act ? null : findNearest();
      reveal(false);
      var z = zone(); if (z.name !== lastZone) { lastZone = z.name; toast(z.name + (z.town || z.home ? "" : " · Lv " + z.lv)); }
      // monsters
      var i, m, hxr = 16;
      for (i = 0; i < G.mons.length; i++) {
        m = G.mons[i];
        if (m.dead) { if (t > m.dead) m.dead = 0; else continue; }
        var mdx = hero.x - m.x, mdy = hero.y - m.y;
        if (Math.abs(mdx) > hxr || Math.abs(mdy) > hxr) continue;
        var dist = Math.sqrt(mdx * mdx + mdy * mdy), hdx = hero.x - m.hx, hdy = hero.y - m.hy;
        var safe = Math.sqrt((m.x - TX) * (m.x - TX) + (m.y - TY) * (m.y - TY)) < SAFE;
        m.chase = !safe && t > m.ignore && dist < 4.5 && hdx * hdx + hdy * hdy < 100 && !inHomeRect(hero.x, hero.y) && !(zone().town);
        var mx = 0, my = 0, ms = 0;
        if (m.chase) { mx = mdx / dist; my = mdy / dist; ms = 2.1; }
        else if (t > m.wt) { m.wt = t + 1500 + Math.random() * 2500; m.tx = m.hx + (Math.random() - 0.5) * 5; m.ty = m.hy + (Math.random() - 0.5) * 5; }
        if (!m.chase) { var wdx = m.tx - m.x, wdy = m.ty - m.y, wd = Math.sqrt(wdx * wdx + wdy * wdy); if (wd > 0.15) { mx = wdx / wd; my = wdy / wd; ms = 0.8; } }
        if (ms) {
          var mnx = m.x + mx * ms * dt, mny = m.y + my * ms * dt;
          if (!blocked(mnx, m.y)) m.x = mnx; if (!blocked(m.x, mny)) m.y = mny;
          if (Math.abs(mx) > 0.2) m.face = mx < 0 ? -1 : 1;
        }
        if (m.chase && dist < 0.7 && !pend && !hero.act) {
          pend = { mon: m }; m.chase = false;
          opts.onFight({ sprite: m.sprite, name: m.name, lv: m.lv, arche: m.arche, boss: false, biome: BIOMES[G.biome[Math.floor(m.y) * W + Math.floor(m.x)]] });
        }
      }
      if (t - saveT > 1000 && S) { saveT = t; S.world.x = hero.x; S.world.y = hero.y; }
    }
    function camX() { return Math.max(0, Math.min(W - VW, hero.x - VW / 2)); }
    function camY() { return Math.max(0, Math.min(H - VH, hero.y - VH / 2 - 0.3)); }

    // ---------- rendering ----------
    function nodeIcon(kind, v) {
      var key = kind + v; if (nodeIcons[key]) return nodeIcons[key];
      var c = document.createElement("canvas"); c.width = c.height = 32; var g = c.getContext("2d");
      function R(col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w, h); }
      if (kind === "wood") { R("#78350f", 4, 20, 24, 7); R("#92400e", 6, 14, 20, 7); R("#b45309", 9, 9, 14, 6); R("#d6a15d", 4, 21, 3, 5); R("#d6a15d", 25, 21, 3, 5); R("#fde68a", 6, 15, 2, 5); R("#fde68a", 24, 15, 2, 5); R("#4b2406", 5, 27, 22, 1); }
      else if (kind === "ore") { var cols = ["#f59e0b", "#38bdf8", "#f87171", "#a3e635"]; R("#4b5563", 6, 14, 20, 12); R("#6b7280", 9, 9, 15, 8); R("#9ca3af", 11, 10, 7, 3); R("#374151", 5, 24, 22, 3); R(cols[v], 10, 17, 3, 3); R(cols[v], 18, 14, 3, 3); R(cols[(v + 1) % 4], 21, 21, 3, 3); }
      else if (kind === "herb") { var fl = ["#f472b6", "#fbbf24", "#60a5fa", "#c084fc"]; R("#166534", 15, 14, 2, 12); R("#22c55e", 9, 17, 7, 3); R("#22c55e", 17, 13, 7, 3); R("#16a34a", 11, 21, 5, 3); R(fl[v], 13, 8, 6, 6); R("#fef9c3", 15, 10, 2, 2); R("#14532d", 8, 26, 16, 2); }
      else if (kind === "wheat") { for (var s = 0; s < 4; s++) { R("#ca8a04", 8 + s * 5, 13, 2, 14); R("#fde047", 7 + s * 5, 7 + (s % 2) * 2, 4, 8); R("#facc15", 8 + s * 5, 5 + (s % 2) * 2, 2, 3); } R("#854d0e", 6, 27, 20, 2); }
      else { var cc = ["#67e8f9", "#c084fc", "#f472b6", "#86efac"][v]; R(cc, 14, 5, 5, 20); R("#e0f2fe", 15, 6, 2, 9); R(cc, 8, 12, 5, 13); R(cc, 20, 14, 5, 11); R("#334155", 6, 25, 20, 3); }
      return (nodeIcons[key] = c);
    }
    function txt(s, x, y, col, size, align) {
      cx.font = "bold " + (size || 9) + "px monospace"; cx.textAlign = align || "left"; cx.lineWidth = 3; cx.strokeStyle = "#0b1020"; cx.strokeText(s, x, y); cx.fillStyle = col || "#fff"; cx.fillText(s, x, y);
    }
    function fimg(i, sx, sy, sw, sh, dx, dy) { cx.drawImage(i, sx, sy, sw, sh, dx, dy, sw, sh); }
    function drawSheet(i, row, col, fs, x, y, dw, flip) {
      dw = dw || fs;
      if (flip) { cx.save(); cx.translate(Math.round(x + dw), Math.round(y)); cx.scale(-1, 1); cx.drawImage(i, col * fs, row * fs, fs, fs, 0, 0, dw, dw); cx.restore(); }
      else cx.drawImage(i, col * fs, row * fs, fs, fs, Math.round(x), Math.round(y), dw, dw);
    }
    function render() {
      var t = Date.now(), camx = camX() * TS, camy = camY() * TS;
      cx.imageSmoothingEnabled = false; cx.textBaseline = "alphabetic";
      cx.fillStyle = "#0b1020"; cx.fillRect(0, 0, canvas.width, canvas.height);
      var tx0 = Math.floor(camx / TS), ty0 = Math.floor(camy / TS), wf = Math.floor(t / 280) % 4;
      for (var y = ty0; y <= ty0 + VH; y++) for (var x = tx0; x <= tx0 + VW; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        var i = y * W + x, b = BIOMES[G.biome[i]], sh = im("env/" + b + ".png"), gt = G.ground[i], dx = x * TS - camx, dy = y * TS - camy;
        if (ok(sh)) {
          cx.drawImage(sh, (gt % 8) * TS, Math.floor(gt / 8) * TS, TS, TS, Math.floor(dx), Math.floor(dy), TS, TS);
          if (G.water[i]) { var wi = im("anim/" + (b === "swamp" ? "swamp_water" : b === "castle" || b === "dungeon" ? "lava" : (x + y) % 5 === 0 ? "water_deep" : "water") + ".png"); if (ok(wi)) cx.drawImage(wi, wf * TS, 0, TS, TS, Math.floor(dx), Math.floor(dy), TS, TS); }
          else if (G.deco[i]) cx.drawImage(sh, (G.deco[i] % 8) * TS, Math.floor(G.deco[i] / 8) * TS, TS, TS, Math.floor(dx), Math.floor(dy), TS, TS);
        }
      }
      var items = [], vx0 = camx - 80, vx1 = camx + canvas.width + 80, vy0 = camy - 60, vy1 = camy + canvas.height + 200;
      function vis(px, py) { return px > vx0 && px < vx1 && py > vy0 && py < vy1; }
      // ground-level decals (nodes, chests, camps, lairs, plots)
      var k, e;
      for (k = 0; k < G.nodes.length; k++) { e = G.nodes[k]; if (vis(e.x * TS, e.y * TS) && !dep("n" + e.i, NODE_RESPAWN)) items.push({ y: e.y + 0.5, f: (function (e) { return function () { cx.drawImage(nodeIcon(e.kind, e.v), Math.floor(e.x * TS - camx), Math.floor(e.y * TS - camy));
          }; })(e) }); }
      for (k = 0; k < G.props.length; k++) { e = G.props[k]; if (vis(e.x * TS, e.y * TS)) items.push({ y: e.y + 1, f: (function (e) { return function () { var pi = im("props/" + e.spr + ".png"); if (!ok(pi)) return; cx.drawImage(pi, Math.floor(e.x * TS + 16 - pi.naturalWidth / 2 - camx), Math.floor(e.y * TS + TS - pi.naturalHeight - camy)); }; })(e) }); }
      for (k = 0; k < G.chests.length; k++) { e = G.chests[k]; if (vis(e.x * TS, e.y * TS)) items.push({ y: e.y + 1, f: (function (e) { return function () { var open = dep("c" + e.i, CHEST_RESPAWN), pi = im("anim/chest_open.png"); if (!ok(pi) || open && !(hero.act && hero.act.en.e === e)) return; var fr = hero.act && hero.act.en.e === e ? Math.min(3, Math.floor((t - hero.act.at) / hero.act.dur * 4)) : 0; fimg(pi, fr * TS, 0, TS, TS, Math.floor(e.x * TS - camx), Math.floor(e.y * TS - camy)); }; })(e) }); }
      G.camps.forEach(function (c) { if (vis(c.x * TS, c.y * TS)) items.push({ y: c.y + 0.9, f: function () { var pi = im("anim/campfire.png"); if (ok(pi)) fimg(pi, (Math.floor(t / 130) % 6) * TS, 0, TS, TS, Math.floor(c.x * TS - camx), Math.floor(c.y * TS - camy)); if (S.world.wp[c.id]) { var fl = im("anim/flag_blue.png"); if (ok(fl)) cx.drawImage(fl, (Math.floor(t / 200) % 4) * TS, 0, TS, 64, Math.floor(c.x * TS + 24 - camx), Math.floor(c.y * TS - 36 - camy), TS, 64); } } }); });
      G.buildings.forEach(function (b) { if (vis(b.px, b.py)) items.push({ y: b.y, f: function () { var pi = im("bld/" + b.spr + ".png"); if (ok(pi)) cx.drawImage(pi, Math.floor(b.px - camx), Math.floor(b.py - camy)); if (b.door) { var near = nearest && nearest.e === b; txt(b.label, b.px + b.w / 2 - camx, b.py - camy - 3, near ? "#fde68a" : "#fff", 9, "center"); } } }); });
      G.lots.forEach(function (l) { var lx = (l.x - 2) * TS, ly = (l.y - 3) * TS; if (vis(lx, ly)) items.push({ y: l.y, f: function () { drawLot(l, lx - camx, ly - camy, t); } }); });
      items.push({ y: TY + 1, f: function () { var fi = im("props/fountain.png"); if (ok(fi)) cx.drawImage(fi, Math.floor(TX * TS - 32 - camx), Math.floor(TY * TS - 32 - camy)); } });
      G.bosses.forEach(function (b) { if (vis(b.x * TS, b.y * TS) && !dep("b" + b.id, BOSS_RESPAWN)) items.push({ y: b.y + 0.5, f: function () { drawBoss(b, camx, camy, t); } }); });
      for (k = 0; k < G.mons.length; k++) { e = G.mons[k]; if (!e.dead && vis(e.x * TS, e.y * TS)) items.push({ y: e.y, f: (function (e) { return function () { drawMon(e, camx, camy, t); }; })(e) }); }
      G.npcs.forEach(function (n) { if (vis(n.x * TS, n.y * TS)) items.push({ y: n.y, f: function () { drawNpc(n, camx, camy, t); } }); });
      G.dungeons.forEach(function (d) { if (vis(d.x * TS, d.y * TS)) items.push({ y: d.y + 0.6, f: function () { drawDungeon(d, camx, camy, t); } }); });
      (opts.decor ? opts.decor() : []).forEach(function (id, di) { var dx2 = (HOME.x + 1.2 + di * 2.6) * TS, dy2 = (HOME.y + HOME.rows * 4 - 0.1) * TS; if (vis(dx2, dy2)) items.push({ y: dy2 / TS, f: function () { drawDecor(id, dx2 - camx, dy2 - camy, t); } }); });
      items.push({ y: hero.y, f: function () { drawHero(camx, camy, t); } });
      items.sort(function (a, b) { return a.y - b.y; });
      items.forEach(function (it) { it.f(); });
      // tap marker
      if (mark && t - mark.at < 700) { cx.strokeStyle = "rgba(253,230,138," + (1 - (t - mark.at) / 700) + ")"; cx.lineWidth = 2; cx.beginPath(); cx.arc(mark.x * TS - camx, mark.y * TS - camy, 6 + (t - mark.at) / 60, 0, 6.3); cx.stroke(); }
      // particles
      parts = parts.filter(function (p) { return t - p.at < p.life; });
      parts.forEach(function (p) { var a = (t - p.at) / 1000; cx.globalAlpha = 1 - (t - p.at) / p.life; cx.fillStyle = p.c; cx.fillRect(Math.floor((p.x + p.vx * a) * TS - camx), Math.floor((p.y * TS + (p.vy * a + 5 * a * a) * TS) - camy), 3, 3); cx.globalAlpha = 1; });
      floats = floats.filter(function (f) { return t - f.at < 1400; });
      floats.forEach(function (f) { var a = (t - f.at) / 1400; cx.globalAlpha = 1 - a * a; txt(f.t, f.x * TS - camx, f.y * TS - camy - a * 26, f.c, 10, "center"); cx.globalAlpha = 1; });
      drawAtmos(t);
      drawHud(t);
    }
    var CYC = 480000;
    function dayLight(t) { return 0.5 + 0.5 * Math.sin(((t % CYC) / CYC + 0.05) * 6.2832); }
    function weatherNow(t) {
      var b = zone().biome, w = Math.floor(t / 150000);
      if (b === "snow") return "snow";
      if (b === "desert") return hash(w, 1, 77) < 0.3 ? "dust" : "";
      if (b === "forest" || b === "village" || b === "swamp") return hash(w, 2, 78) < 0.3 ? "rain" : "";
      if (b === "castle" || b === "dungeon" || b === "ruins") return "ember";
      return "";
    }
    function drawAtmos(t) {
      var dl = dayLight(t), cw = canvas.width, ch = canvas.height, i, wx = weatherNow(t);
      var na = Math.max(0, 0.5 * (0.38 - dl) / 0.38);
      if (wx === "rain") na += 0.12;
      if (na > 0.01) { cx.fillStyle = "rgba(8,12,48," + na.toFixed(3) + ")"; cx.fillRect(0, 0, cw, ch); }
      if (wx === "rain") { cx.strokeStyle = "rgba(180,200,255,0.55)"; cx.lineWidth = 1; cx.beginPath(); for (i = 0; i < 70; i++) { var rx = (i * 53 + t * 0.12) % (cw + 30) - 10, ry = (i * 89 + t * 0.55) % ch; cx.moveTo(rx, ry); cx.lineTo(rx - 3, ry + 9); } cx.stroke(); }
      else if (wx === "snow") { cx.fillStyle = "rgba(255,255,255,0.85)"; for (i = 0; i < 60; i++) { var sx2 = (i * 67 + Math.sin(t / 900 + i) * 12 + t * 0.02) % cw, sy2 = (i * 41 + t * 0.06) % ch; cx.fillRect(sx2, sy2, 2, 2); } }
      else if (wx === "dust") { cx.fillStyle = "rgba(217,180,95,0.18)"; cx.fillRect(0, 0, cw, ch); cx.fillStyle = "rgba(240,215,150,0.5)"; for (i = 0; i < 40; i++) { var dx3 = (i * 97 + t * 0.35) % (cw + 40) - 20, dy3 = (i * 53 + Math.sin(t / 700 + i) * 8) % ch; cx.fillRect(dx3, Math.abs(dy3), 8, 1); } }
      else if (wx === "ember") { cx.fillStyle = "rgba(251,146,60,0.8)"; for (i = 0; i < 30; i++) { var ex = (i * 71 + Math.sin(t / 800 + i) * 10) % cw, ey = ch - (i * 37 + t * 0.04) % ch; cx.fillRect(ex, ey, 2, 2); } }
    }
    function drawLot(l, x, y, t) {
      var info = opts.lotInfo(l.i) || {}, cxm = x + 64;
      if (!info.t) {
        cx.fillStyle = "rgba(120,80,40,0.35)"; cx.fillRect(x + 8, y + 40, 112, 80); cx.strokeStyle = "#e9d5a1"; cx.setLineDash([4, 4]); cx.lineWidth = 1; cx.strokeRect(x + 8.5, y + 40.5, 111, 79); cx.setLineDash([]);
        txt("+", cxm, y + 86, "#fde68a", 18, "center");
        if (nearest && nearest.e === l) txt("Build", cxm, y + 104, "#fde68a", 9, "center");
        return;
      }
      var pi = im("bld/" + LOT_SPR[info.t] + ".png");
      if (ok(pi)) { var sc = Math.min(96 / pi.naturalWidth, 96 / pi.naturalHeight), w = pi.naturalWidth * sc, h = pi.naturalHeight * sc; cx.drawImage(pi, Math.floor(cxm - w / 2), Math.floor(y + 96 - h + 2), w, h); }
      txt("Lv " + info.lv, cxm, y + 106, "#fde68a", 8, "center");
      if (info.w) { var wp2 = im("chars/farmer.png"); for (var wj = 0; wj < info.w; wj++) if (ok(wp2)) drawSheet(wp2, 3, Math.floor((t + wj * 150) / 110) % 6, 32, Math.floor(cxm - 52 + wj * 34 + Math.sin(t / 700 + wj) * 14), y + 98, 32, Math.sin(t / 700 + wj) < 0); }
      if (info.ready) { var ci = im("anim/coin_spin.png"); if (ok(ci)) fimg(ci, (Math.floor(t / 120) % 6) * TS, 0, TS, TS, Math.floor(cxm - 16), Math.floor(y - 6 + Math.sin(t / 250) * 3)); }
      else if (info.busy) { var sm = im("anim/smoke_puff.png"); if (ok(sm)) fimg(sm, (Math.floor(t / 150) % 6) * TS, 0, TS, TS, Math.floor(cxm + 6), Math.floor(y + 4)); }
    }
    function drawNpc(n, camx, camy, t) {
      var x = n.x * TS - camx, y = n.y * TS - camy, pi = im("chars/" + n.cls + ".png"), near = Math.abs(n.x - hero.x) < 4 && Math.abs(n.y - hero.y) < 4;
      cx.fillStyle = "rgba(0,0,0,0.3)"; cx.beginPath(); cx.ellipse(x, y + 1, 10, 4, 0, 0, 6.3); cx.fill();
      if (ok(pi)) drawSheet(pi, hero.x < n.x - 0.3 ? 0 : 0, Math.floor((t + n.x * 91) / 200) % 4, 32, x - 16, y - 28, 32, hero.x < n.x - 1);
      var mk = opts.npcMark(n.id);
      if (mk) txt(mk, x, y - 34 + Math.sin(t / 220) * 2, mk === "!" ? "#fde68a" : "#93c5fd", 14, "center");
      if (near) txt(n.name, x, y - 44, "#fff", 8, "center");
    }
    function drawDungeon(d, camx, camy, t) {
      var x = d.x * TS + 16 - camx, y = d.y * TS + 28 - camy, sci = d.lv >= 70, pi = im("anim/" + (sci ? "portal_scifi" : "portal_magic") + ".png"), cd = dep("d" + d.id, DG_CD);
      var gl = cx.createRadialGradient(x, y - 20, 4, x, y - 20, 44); gl.addColorStop(0, cd ? "rgba(100,100,120,0.3)" : "rgba(168,85,247,0.45)"); gl.addColorStop(1, "rgba(168,85,247,0)"); cx.fillStyle = gl; cx.fillRect(x - 48, y - 70, 96, 90);
      if (ok(pi)) { cx.globalAlpha = cd ? 0.35 : 1; cx.drawImage(pi, (Math.floor(t / 120) % 8) * 64, 0, 64, 64, Math.floor(x - 32), Math.floor(y - 60), 64, 64); cx.globalAlpha = 1; }
      if (Math.abs(d.x - hero.x) < 7 && Math.abs(d.y - hero.y) < 6) txt(d.name + " · Lv " + d.lv, x, y - 66, "#d8b4fe", 8, "center");
    }
    var DECOR_SPR = { well: ["props/well.png", 32, 32], lamp: ["props/lamp_post.png", 32, 64], statue: ["props/statue_ruin.png", 32, 64], fountain: ["props/fountain.png", 64, 64], cherry: ["props/tree_cherry.png", 64, 64], flag: ["anim/flag_blue.png", 32, 64] };
    function drawDecor(id, x, y, t) {
      var d = DECOR_SPR[id]; if (!d) return; var pi = im(d[0]); if (!ok(pi)) return;
      if (id === "flag") cx.drawImage(pi, (Math.floor(t / 200) % 4) * 32, 0, 32, 64, Math.floor(x), Math.floor(y - 64), 32, 64);
      else cx.drawImage(pi, Math.floor(x + 16 - d[1] / 2), Math.floor(y - d[2]));
    }
    function drawBoss(b, camx, camy, t) {
      var x = b.x * TS + 16 - camx, y = b.y * TS + 16 - camy, pi = im("monsters/" + b.def.sprite + ".png");
      var gl = cx.createRadialGradient(x, y + 10, 4, x, y + 10, 44); gl.addColorStop(0, "rgba(220,38,38,0.45)"); gl.addColorStop(1, "rgba(220,38,38,0)");
      cx.fillStyle = gl; cx.fillRect(x - 48, y - 40, 96, 100);
      cx.fillStyle = "rgba(0,0,0,0.35)"; cx.beginPath(); cx.ellipse(x, y + 22, 26, 8, 0, 0, 6.3); cx.fill();
      if (ok(pi)) { var fs = pi.naturalWidth >= 320 ? 64 : 32, sz = fs === 64 ? 96 : 64; drawSheet(pi, 0, Math.floor(t / 180) % 4, fs, x - sz / 2, y + 24 - sz, sz); }
      txt("Lv " + b.def.lv + " " + b.def.name, x, y - 52, "#fca5a5", 9, "center");
    }
    function drawMon(m, camx, camy, t) {
      var x = m.x * TS - camx, y = m.y * TS - camy, pi = im("monsters/" + m.sprite + ".png");
      cx.fillStyle = m.arche === "elite" ? "rgba(220,38,38,0.45)" : "rgba(0,0,0,0.3)"; cx.beginPath(); cx.ellipse(x, y + 2, 11, 4, 0, 0, 6.3); cx.fill();
      if (ok(pi)) { var sz = m.sprite.indexOf("dragon") === 0 ? 44 : 32; drawSheet(pi, 0, Math.floor((t + m.i * 97) / 170) % 4, 32, x - sz / 2, y - sz + 5, sz, m.face < 0); }
      if (Math.abs(m.x - hero.x) < 5 && Math.abs(m.y - hero.y) < 4) txt("Lv " + m.lv + " " + m.name + (m.arche === "elite" ? " ★" : ""), x, y - 28, m.arche === "elite" ? "#fca5a5" : "#e5e7eb", 8, "center");
    }
    function drawHero(camx, camy, t) {
      var x = hero.x * TS - camx, y = hero.y * TS - camy, pi = im("chars/" + opts.cls() + ".png");
      cx.fillStyle = "rgba(0,0,0,0.3)"; cx.beginPath(); cx.ellipse(x, y + 1, 10, 4, 0, 0, 6.3); cx.fill();
      if (!ok(pi)) return;
      var d = hero.dir, row, fr;
      if (hero.act) { row = 9 + d; fr = Math.floor((t - hero.act.at) / 140) % 4; if (hero.act.kind === "chest") { row = 0 + d; fr = 0; } }
      else if (hero.moving) { row = 3 + d; fr = Math.floor(t / 100) % 6; }
      else { row = d; fr = Math.floor(t / 170) % 4; }
      drawSheet(pi, row, fr, 32, x - 16, y - 28, 32, d === 2 && hero.flip);
      if (hero.act) { var p = (t - hero.act.at) / hero.act.dur; cx.fillStyle = "rgba(0,0,0,0.6)"; cx.fillRect(x - 15, y - 36, 30, 5); cx.fillStyle = "#fbbf24"; cx.fillRect(x - 14, y - 35, 28 * Math.min(1, p), 3); }
    }
    function bar(x, y, w, v, max, col) { cx.fillStyle = "rgba(0,0,0,0.65)"; cx.fillRect(x, y, w, 7); cx.fillStyle = col; cx.fillRect(x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, v / Math.max(1, max))), 5); }
    function drawHud(t) {
      var h = opts.hud(), z = zone();
      cx.fillStyle = "rgba(11,16,32,0.6)"; cx.fillRect(4, 4, 118, 49);
      txt(z.name, 8, 15, "#fde68a", 9); txt(z.town || z.home ? "Safe" : "Zone Lv " + z.lv, 8, 25, !z.safe && z.lv > h.lv + 8 ? "#fca5a5" : "#bbf7d0", 8);
      bar(8, 29, 110, h.hp, h.hpMax, "#ef4444"); bar(8, 38, 110, h.mp, h.mpMax, "#3b82f6");
      txt("HP " + Math.floor(h.hp) + "/" + h.hpMax, 12, 35, "#fff", 6); txt("Lv " + h.lv + " · " + h.gold + "g", 8, 51, "#fff", 8);
      // minimap
      var mx = canvas.width - 100, my = 4, sx = Math.max(0, Math.min(W - 48, Math.floor(hero.x - 24))), sy = Math.max(0, Math.min(H - 32, Math.floor(hero.y - 16)));
      cx.fillStyle = "#000"; cx.fillRect(mx - 2, my - 2, 100, 68); cx.drawImage(mapCv, sx, sy, 48, 32, mx, my, 96, 64);
      cx.fillStyle = "#fff"; cx.fillRect(mx + (hero.x - sx) * 2 - 2, my + (hero.y - sy) * 2 - 2, 4, 4);
      cx.fillStyle = "#fbbf24"; cx.fillRect(mx + (TX - sx) * 2 - 2, my + (TY - sy) * 2 - 2, 4, 4);
      var dl2 = dayLight(t); txt((dl2 > 0.62 ? "Day" : dl2 > 0.38 ? "Dusk" : "Night") + " · M map · F eat", mx + 48, my + 76, "#e5e7eb", 8, "center");
      // prompt + toasts
      if (nearest) txt("E / tap: " + labelFor(nearest), canvas.width / 2, canvas.height - 10, "#fde68a", 10, "center");
      toasts = toasts.filter(function (q) { return t - q.at < 3500; });
      toasts.forEach(function (q, i) { cx.globalAlpha = Math.min(1, (3500 - (t - q.at)) / 600); txt(q.t, canvas.width / 2, 66 + i * 12, "#fff", 9, "center"); cx.globalAlpha = 1; });
      var q = h.quests || [];
      if (q.length) { cx.fillStyle = "rgba(11,16,32,0.5)"; cx.fillRect(4, 56, 118, 4 + q.length * 10); q.forEach(function (e, i) { txt(e.t + " " + e.have + "/" + e.need, 8, 65 + i * 10, "#e5e7eb", 7); }); }
      if (h.saved && t - h.saved < 1800) { cx.globalAlpha = Math.min(1, (1800 - (t - h.saved)) / 500); txt("● Saved", canvas.width - 52, my + 98, "#86efac", 8, "center"); cx.globalAlpha = 1; }
      if (coarse && !mapOpen) drawPad();
      if (mapOpen) drawMap(t);
    }
    function circ(x, y, r, a) { cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fillStyle = "rgba(255,255,255," + a + ")"; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = "rgba(255,255,255,0.45)"; cx.stroke(); }
    function drawPad() {
      var j = joyC(), a = actC(), e = eatC();
      circ(j.x, j.y, JOY.r, 0.1); circ(j.x + (joy ? joy.x * 20 : 0), j.y + (joy ? joy.y * 20 : 0), 15, joy ? 0.35 : 0.2);
      circ(a.x, a.y, BTN.r, nearest ? 0.35 : 0.12); txt("E", a.x, a.y + 4, "#fff", 12, "center");
      circ(e.x, e.y, 16, 0.12); txt("Eat", e.x, e.y + 3, "#fff", 8, "center");
    }
    var MAPR = { x: 16, y: 0, s: 2.5 };
    if (canvas.width < 480) { MAPR.s = (canvas.width - 8) / W; MAPR.x = 4; }
    function drawMap(t) {
      cx.fillStyle = "rgba(5,8,20,0.94)"; cx.fillRect(0, 0, canvas.width, canvas.height);
      cx.drawImage(mapCv, 0, 0, W, H, MAPR.x, MAPR.y, W * MAPR.s, H * MAPR.s);
      cx.strokeStyle = "#e5e7eb"; cx.strokeRect(MAPR.x + 0.5, 0.5, W * MAPR.s - 1, H * MAPR.s - 1);
      function P(x, y) { return [MAPR.x + x * MAPR.s, MAPR.y + y * MAPR.s]; }
      var p = P(TX, TY); cx.fillStyle = "#fbbf24"; cx.fillRect(p[0] - 4, p[1] - 4, 8, 8); txt("Town", p[0], p[1] - 7, "#fde68a", 8, "center");
      G.camps.forEach(function (c) { if (!S.world.wp[c.id]) return; var q = P(c.x, c.y); cx.fillStyle = "#60a5fa"; cx.fillRect(q[0] - 3, q[1] - 3, 6, 6); });
      G.bosses.forEach(function (b) { if (S.world.fog.charAt(fogKey(b.x, b.y)) !== "1") return; var q = P(b.x, b.y); cx.fillStyle = dep("b" + b.id, BOSS_RESPAWN) ? "#6b7280" : "#ef4444"; cx.fillRect(q[0] - 3, q[1] - 3, 6, 6); txt("Lv " + b.def.lv, q[0], q[1] - 6, "#fca5a5", 7, "center"); });
      var hp = P(hero.x, hero.y); if (Math.floor(t / 300) % 2) { cx.fillStyle = "#fff"; cx.fillRect(hp[0] - 3, hp[1] - 3, 6, 6); }
      cx.fillStyle = "#e5e7eb"; cx.fillRect(canvas.width - 22, 4, 18, 14); txt("X", canvas.width - 13, 15, "#0b1020", 10, "center");
      txt("Tap a camp (blue) or Town to fast travel", canvas.width - 4, canvas.height - 6, "#e5e7eb", 7, "right");
    }
    function mapTap(px, py) {
      if (px > canvas.width - 24 && py < 20) { mapOpen = false; return; }
      var best = null, bd = 12;
      function chk(id, x, y, name) { var d = Math.sqrt(Math.pow(MAPR.x + x * MAPR.s - px, 2) + Math.pow(MAPR.y + y * MAPR.s - py, 2)); if (d < bd && S.world.wp[id]) { bd = d; best = { x: x, y: y, name: name }; } }
      chk("town", TX, TY + 3, "Town"); G.camps.forEach(function (c) { chk(c.id, c.x, c.y + 1, c.name); });
      if (best) { hero.x = best.x + 0.5; hero.y = best.y + 0.5; hero.path = null; hero.goal = null; mapOpen = false; reveal(false); toast("Travelled to " + best.name); burst("magic", hero.x, hero.y, 18); }
    }

    // ---------- input ----------
    function typing(e) { var n = e.target && e.target.tagName; return n === "INPUT" || n === "TEXTAREA" || n === "SELECT"; }
    function onKey(e, down) {
      if (!canvas.isConnected) { if (e.key) delete keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; return; }
      if (!canvas.isConnected || typing(e)) return;
      var a = document.activeElement, k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (a && a !== document.body && a !== canvas && /^(BUTTON|A|SUMMARY)$/.test(a.tagName)) return;
      var mv = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, w: 1, a: 1, s: 1, d: 1 };
      if (mv[k]) { keys[k] = down; e.preventDefault(); return; }
      if (!down) return;
      if (k === "e" || k === " " || k === "Enter") { e.preventDefault(); if (mapOpen) return; interact(nearest); }
      else if (k === "m") { mapOpen = !mapOpen; }
      else if (k === "f") { if (opts.onEat) opts.onEat(); }
      else if (k === "Escape") mapOpen = false;
    }
    window.addEventListener("keydown", function (e) { onKey(e, true); });
    window.addEventListener("keyup", function (e) { onKey(e, false); });
    window.addEventListener("blur", function () { keys = {}; steer = null; });
    function cpos(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; }
    var down = null;
    function inC(p, c, r) { return Math.pow(p.x - c.x, 2) + Math.pow(p.y - c.y, 2) <= r * r; }
    function joyMove(p) { var c = joyC(), dx = p.x - c.x, dy = p.y - c.y, l = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, l / JOY.r); joy = { x: dx / l * k, y: dy / l * k }; }
    canvas.addEventListener("pointerdown", function (e) {
      if (coarse && !mapOpen && joyId === null) {
        var q = cpos(e);
        if (inC(q, joyC(), JOY.r + 14)) { joyId = e.pointerId; joyMove(q); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } e.preventDefault(); return; }
        if (inC(q, actC(), BTN.r + 8)) { if (nearest) interact(nearest); e.preventDefault(); return; }
        if (inC(q, eatC(), 22)) { if (opts.onEat) opts.onEat(); e.preventDefault(); return; }
      }
      canvas.focus({ preventScroll: true }); var p = cpos(e); down = { x: p.x, y: p.y, at: Date.now(), moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
    canvas.addEventListener("pointermove", function (e) {
      if (e.pointerId === joyId) { joyMove(cpos(e)); return; }
      if (!down || mapOpen) return; var p = cpos(e);
      if (down.moved || Date.now() - down.at > 250 || Math.abs(p.x - down.x) + Math.abs(p.y - down.y) > 14) { down.moved = true; steer = p; }
    });
    function up(e) {
      if (e.pointerId === joyId) { joyId = null; joy = null; return; }
      if (!down) return; var p = cpos(e), d = down; down = null; steer = null;
      if (d.moved) return;
      if (mapOpen) { mapTap(p.x, p.y); return; }
      if (p.x > canvas.width - 104 && p.y < 72) { mapOpen = true; return; }
      var wx = p.x / TS + camX(), wy = p.y / TS + camY(), best = null, bd = 1.1;
      // entities near the tap
      var list = entList(); G.lots.forEach(function (l) { list.push({ t: "lot", e: l, x: l.x + 0.5, y: l.y - 1, r: 1.6 }); });
      G.buildings.forEach(function (b) { if (b.door) list.push({ t: "door", e: b, x: b.x + 0.5, y: b.y + 0.5, r: 1.6, tap: [b.px / TS, b.py / TS, b.w / TS, b.h / TS] }); });
      list.forEach(function (en) {
        var d = Math.sqrt(Math.pow(en.x - wx, 2) + Math.pow(en.y - wy, 2));
        if (en.tap && wx > en.tap[0] && wx < en.tap[0] + en.tap[2] && wy > en.tap[1] && wy < en.tap[1] + en.tap[3] + 1) d = 0;
        if (en.t === "lot" && wx > en.e.x - 2 && wx < en.e.x + 2 && wy > en.e.y - 3 && wy < en.e.y + 1) d = 0.5;
        if (en.t === "boss") d = Math.min(d, Math.sqrt(Math.pow(en.x - wx, 2) + Math.pow(en.y - 1 - wy, 2)));
        if (d < bd) { bd = d; best = en; }
      });
      if (best) { var dd = Math.sqrt(Math.pow(best.x - hero.x, 2) + Math.pow(best.y - hero.y, 2)); if (dd <= best.r) interact(best); else goTo(Math.floor(best.t === "boss" ? best.x : best.x), Math.floor(best.t === "boss" ? best.y + 1.5 : best.y), best); }
      else goTo(Math.floor(wx), Math.floor(wy));
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", function (e) { if (e.pointerId === joyId) { joyId = null; joy = null; } down = null; steer = null; });

    // ---------- loop ----------
    function frame(ts) {
      if (!canvas.isConnected) { running = false; return; }
      var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      if (S) { update(dt); render(); }
      requestAnimationFrame(frame);
    }
    function attach(parent) {
      parent.appendChild(canvas);
      keys = {}; steer = null; joy = null; joyId = null; down = null; hero.path = null; hero.goal = null;
      if (S !== opts.save()) loadSave();
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    }
    function battleResult(res) {
      var p = pend; pend = null; if (!p) return;
      keys = {}; steer = null; joy = null; joyId = null; down = null; hero.path = null; hero.goal = null;
      var m = p.mon, bs = p.boss, ex = m ? m.x : bs.x + 0.5, ey = m ? m.y : bs.y + 0.5;
      if (res === "win") {
        if (m) m.dead = Date.now() + MON_RESPAWN; else S.world.dep["b" + bs.id] = Date.now();
        burst("hit", ex, ey, 18); burst("coin", ex, ey, 10);
      } else if (res === "lose") {
        hero.x = SPX; hero.y = SPY; hero.path = null; hero.goal = null; toast("You wake up in Rivermoor Town.");
      } else if (m) { m.ignore = Date.now() + 6000; m.chase = false; var dx = hero.x - m.x, dy = hero.y - m.y, dd = Math.sqrt(dx * dx + dy * dy) || 1; if (!boxBlocked(hero.x + dx / dd * 2, hero.y + dy / dd * 2)) { hero.x += dx / dd * 2; hero.y += dy / dd * 2; } }
      S.world.x = hero.x; S.world.y = hero.y;
    }
    return {
      attach: attach, reload: loadSave, battleResult: battleResult, toast: toast, floatText: floatText, burst: function (k, n) { burst(k, hero.x, hero.y, n); },
      zone: zone, canvas: canvas, mapOpen: function (v) { mapOpen = v; }, townTile: [TX, TY], atTown: function () { return zone().town; }, atMain: function () { return zone().main; }, npcs: function () { return G.npcs; }, dungeons: function () { return G.dungeons; }, atHome: function () { return zone().home; },
      tp: function (x, y) { hero.x = x; hero.y = y; hero.path = null; reveal(false); }, toTown: function () { hero.x = SPX; hero.y = SPY; hero.path = null; hero.goal = null; reveal(false); burst("magic", hero.x, hero.y, 18); }, goHome: function () { hero.x = HOME.x - 0.5; hero.y = TY + 0.5; reveal(false); }
    };
  }

  window.HeroesWorld = { create: create, BOSSES: BOSSES, BIOMES: BIOMES, MON: MON, lvAt: lvAt, ZONE_NAMES: ZONE_NAMES, HOME: HOME, LOT_SPR: LOT_SPR };
})();
