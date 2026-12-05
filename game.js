(function () {
  "use strict";

  var SAVE_KEY = "tidal-forge-v1";
  var REBIRTH_LEVEL = 15;
  var OFFLINE_MIN_MINUTES = 2;
  var OFFLINE_CAP_MINUTES = 480;

  var ITEMS = {
    kelp: ["🌿", "Kelp"], shell: ["🐚", "Shell"], coral: ["🪸", "Coral"], pearl: ["⚫", "Black pearl"],
    scale: ["🐟", "Fish scale"], fang: ["🦷", "Eel fang"], ink: ["🧪", "Ink vial"], trident: ["🔱", "Trident shard"],
    timber: ["🪵", "Driftwood"], brass: ["⚙️", "Brass cog"], glowcap: ["🍄", "Glowcap"], abyssite: ["💎", "Abyssite"],
    trophy: ["🏆", "Boss trophy"], potion: ["🍶", "Tide tonic"], bigpotion: ["🧴", "Deep tonic"]
  };

  var ZONES = [
    { id: "shallows", name: "Shallows", level: 1, gather: ["kelp", "shell"],
      foes: [
        { name: "Crab", icon: "🦀", hp: 14, atk: 3, xp: 6, drops: { shell: 0.6, scale: 0.2 } },
        { name: "Pufferfish", icon: "🐡", hp: 18, atk: 4, xp: 8, drops: { scale: 0.5 } }],
      boss: { name: "Crab King", icon: "👑", hp: 70, atk: 8, xp: 45, drops: { shell: 1, scale: 1, trophy: 1 } } },
    { id: "reef", name: "Coral Reef", level: 3, gather: ["coral", "shell", "kelp"],
      foes: [
        { name: "Moray eel", icon: "🐍", hp: 30, atk: 7, xp: 16, drops: { fang: 0.6, scale: 0.4 } },
        { name: "Lionfish", icon: "🐠", hp: 36, atk: 8, xp: 20, drops: { scale: 0.7, ink: 0.2 } }],
      boss: { name: "Tide Queen", icon: "🧜", hp: 140, atk: 13, xp: 90, drops: { fang: 2, coral: 3, trophy: 1 } } },
    { id: "abyss", name: "Abyss", level: 6, gather: ["pearl", "coral"],
      foes: [
        { name: "Anglerfish", icon: "🎣", hp: 60, atk: 13, xp: 40, drops: { fang: 0.8, ink: 0.5 } },
        { name: "Kraken spawn", icon: "🦑", hp: 85, atk: 16, xp: 65, drops: { ink: 0.8, trident: 0.35, pearl: 0.3 } }],
      boss: { name: "Leviathan", icon: "🐋", hp: 260, atk: 22, xp: 180, drops: { trident: 2, ink: 3, trophy: 1 } } },
    { id: "wreck", name: "Sunken Wreck", level: 9, gather: ["timber", "brass", "pearl"],
      foes: [
        { name: "Drowned sailor", icon: "🧟", hp: 110, atk: 21, xp: 95, drops: { timber: 0.8, brass: 0.5 } },
        { name: "Ghost shark", icon: "🦈", hp: 135, atk: 25, xp: 125, drops: { brass: 0.7, trident: 0.3 } }],
      boss: { name: "Ghost Captain", icon: "👻", hp: 420, atk: 32, xp: 320, drops: { brass: 3, timber: 3, trophy: 1 } } },
    { id: "trench", name: "Black Trench", level: 13, gather: ["glowcap", "abyssite", "pearl"],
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

  function fresh() {
    return {
      level: 1, xp: 0, hp: 50, gold: 0, inv: {}, weapon: null, armor: null, zone: "shallows", log: [],
      shards: 0, ach: {}, mute: false, last: Date.now(),
      stats: { gathered: 0, kills: 0, bosses: 0, bossIds: [], crafted: 0, bestLevel: 1 }
    };
  }

  var s = load();
  var enemy = null;
  var audioCtx = null;
  var $ = function (id) { return document.getElementById(id); };

  function load() {
    var base = fresh();
    try {
      var d = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (d && typeof d.level === "number" && d.inv) {
        var merged = Object.assign(base, d);
        merged.stats = Object.assign(base.stats, d.stats || {});
        merged.ach = d.ach || {};
        if (!Array.isArray(merged.stats.bossIds)) merged.stats.bossIds = [];
        if (!merged.hasOwnProperty("last") || typeof merged.last !== "number") merged.last = Date.now();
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

  function log(msg, cls) {
    s.log.unshift({ m: msg, c: cls || "" });
    s.log.length = Math.min(s.log.length, 40);
  }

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
    craft: function () { beep(400, 0.06, "square"); setTimeout(function () { beep(600, 0.1, "square"); }, 70); }
  };

  function floatText(text, cls, targetId) {
    var host = $(targetId);
    if (!host) return;
    var f = document.createElement("span");
    f.className = "float " + cls;
    f.textContent = text;
    f.style.left = rnd(30, 70) + "%";
    host.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 900);
  }

  function shake(id) {
    var e = $(id);
    if (!e) return;
    e.classList.remove("shake");
    void e.offsetWidth;
    e.classList.add("shake");
  }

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
    }
  }

  function gather() {
    if (enemy) return;
    var z = zone();
    var item = z.gather[rnd(0, z.gather.length - 1)];
    var n = rnd(1, 3);
    add(item, n);
    s.stats.gathered++;
    log("Gathered " + n + " " + itemName(item) + ".", "good");
    floatText("+" + n + " " + ITEMS[item][0], "good", "dive-fx");
    if (Math.random() < 0.15) { var g = rnd(1, 3) * z.level; s.gold += g; log("Found " + g + " pearls.", "good"); }
    s.hp = Math.min(maxHp(), s.hp + 1);
    SFX.gather();
    gainXp(1 + Math.floor(z.level / 3));
    checkAchievements();
    save();
    render();
  }

  function startFight(foe, isBoss) {
    enemy = { def: foe, hp: foe.hp, boss: !!isBoss };
    log((isBoss ? "Boss! " : "") + "A " + foe.name + " attacks!", "bad");
    save();
    render();
  }

  function hunt() {
    if (enemy) return;
    var foes = zone().foes;
    startFight(foes[rnd(0, foes.length - 1)], false);
  }

  function fightBoss() {
    if (enemy) return;
    startFight(zone().boss, true);
  }

  function attack() {
    if (!enemy) return;
    var dmg = Math.max(1, atk() + rnd(-2, 2));
    enemy.hp -= dmg;
    log("You hit the " + enemy.def.name + " for " + dmg + ".");
    floatText("-" + dmg, "dmg", "enemy-fx");
    shake("enemy-icon");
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
      enemy = null;
      checkAchievements();
    } else {
      var hit = Math.max(1, enemy.def.atk + rnd(-2, 2) - def());
      s.hp -= hit;
      log("The " + enemy.def.name + " hits you for " + hit + ".", "bad");
      floatText("-" + hit, "hurt", "hero-fx");
      SFX.hurt();
      if (s.hp <= 0) {
        var lost = Math.floor(s.gold / 4);
        s.gold -= lost;
        s.hp = Math.ceil(maxHp() / 2);
        enemy = null;
        log("You were knocked out and washed ashore" + (lost ? ", losing " + lost + " pearls" : "") + ".", "bad");
      }
    }
    save();
    render();
  }

  function flee() {
    if (!enemy) return;
    if (!enemy.boss && Math.random() < 0.6) { log("You escaped into the current.", "info"); enemy = null; }
    else if (enemy.boss && Math.random() < 0.35) { log("You slipped away from the boss.", "info"); enemy = null; }
    else {
      var hit = Math.max(1, enemy.def.atk - def());
      s.hp = Math.max(1, s.hp - hit);
      log("Failed to flee! Took " + hit + ".", "bad");
      floatText("-" + hit, "hurt", "hero-fx");
      SFX.hurt();
    }
    save();
    render();
  }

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

  function useConsumable(id) {
    var r = recipe(id);
    if (!r || (s.inv[id] || 0) < 1 || s.hp >= maxHp()) return;
    s.inv[id]--;
    s.hp = Math.min(maxHp(), s.hp + r.heal);
    log("You drink a " + r.name + ".", "good");
    SFX.craft();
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
    enemy = null;
    log("You are reborn with " + s.shards + " Tide shard" + (s.shards > 1 ? "s" : "") + ".", "info");
    checkAchievements();
    save();
    render();
  }

  function offlineProgress() {
    var minutes = Math.min((Date.now() - s.last) / 60000, OFFLINE_CAP_MINUTES);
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

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function bar(prefix, cur, max) {
    $(prefix + "-fill").style.width = Math.max(0, Math.min(100, (cur / max) * 100)) + "%";
    $(prefix + "-text").textContent = Math.max(0, Math.ceil(cur)) + " / " + max;
  }

  function render() {
    bar("hp", s.hp, maxHp());
    bar("xp", s.xp, xpNeeded());
    $("st-level").textContent = s.level;
    $("st-atk").textContent = atk();
    $("st-def").textContent = def();
    $("st-gold").textContent = s.gold;
    $("st-shards").textContent = s.shards;

    var eq = $("equipped");
    eq.textContent = "";
    [["Weapon", s.weapon], ["Armor", s.armor]].forEach(function (p) {
      var li = el("li", "", p[0] + ": ");
      li.appendChild(el("strong", "", p[1] ? recipe(p[1]).name : "none"));
      eq.appendChild(li);
    });

    var inv = $("inventory");
    inv.textContent = "";
    var keys = Object.keys(s.inv).filter(function (k) { return s.inv[k] > 0 && ITEMS[k]; });
    if (!keys.length) inv.appendChild(el("li", "empty", "Empty. Go gather something."));
    keys.forEach(function (k) {
      var li = el("li");
      li.appendChild(el("span", "", ITEMS[k][0] + " " + ITEMS[k][1]));
      li.appendChild(el("span", "", "×" + s.inv[k]));
      if (recipe(k) && recipe(k).heal) {
        var b = el("button", "btn btn-secondary", "Use");
        b.type = "button";
        b.disabled = s.hp >= maxHp();
        b.addEventListener("click", function () { useConsumable(k); });
        li.appendChild(b);
      }
      inv.appendChild(li);
    });

    var zs = $("zones");
    zs.textContent = "";
    ZONES.forEach(function (z) {
      var locked = s.level < z.level;
      var b = el("button", "", locked ? "🔒 " + z.name + " (Lv " + z.level + ")" : z.name + " (Lv " + z.level + ")");
      b.type = "button";
      b.setAttribute("aria-pressed", String(z.id === s.zone));
      b.disabled = locked || !!enemy;
      b.addEventListener("click", function () { s.zone = z.id; save(); render(); });
      zs.appendChild(b);
    });

    var z = zone();
    $("btn-gather").disabled = !!enemy;
    $("btn-fight").disabled = !!enemy;
    $("btn-boss").disabled = !!enemy;
    $("btn-boss").textContent = "Boss: " + z.boss.name;
    $("enemy").hidden = !enemy;
    if (enemy) {
      $("enemy-name").textContent = (enemy.boss ? "Boss · " : "") + enemy.def.name;
      $("enemy-icon").textContent = enemy.def.icon;
      bar("enemy", enemy.hp, enemy.def.hp);
    }

    var rl = $("recipes");
    rl.textContent = "";
    RECIPES.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("span", "r-name", r.name));
      li.appendChild(el("span", "r-desc", r.desc));
      var cost = el("span", "r-cost", "Needs: ");
      Object.keys(r.cost).forEach(function (k, i) {
        var have = s.inv[k] || 0;
        var sp = el("span", have < r.cost[k] ? "short" : "", ITEMS[k][0] + " " + itemName(k) + " " + have + "/" + r.cost[k]);
        if (i) cost.appendChild(document.createTextNode(", "));
        cost.appendChild(sp);
      });
      li.appendChild(cost);
      var b = el("button", "btn btn-primary", "Craft");
      b.type = "button";
      b.disabled = !canCraft(r) || s.weapon === r.id || s.armor === r.id;
      b.addEventListener("click", function () { craft(r.id); });
      li.appendChild(b);
      rl.appendChild(li);
    });

    var ready = s.level >= REBIRTH_LEVEL;
    $("rebirth-info").textContent = ready
      ? "Rebirth now for " + rebirthShards() + " Tide shard(s): +10% attack and XP each, permanently."
      : "Reach level " + REBIRTH_LEVEL + " to rebirth for Tide shards (+10% attack and XP each, permanently).";
    $("btn-rebirth").disabled = !ready || !!enemy;

    var al = $("achievements");
    al.textContent = "";
    ACHIEVEMENTS.forEach(function (a) {
      var done = !!s.ach[a.id];
      var li = el("li", done ? "done" : "");
      li.appendChild(el("span", "", (done ? "🏅 " : "▫️ ") + a.name));
      li.appendChild(el("small", "", a.desc));
      al.appendChild(li);
    });

    $("btn-mute").textContent = s.mute ? "🔇 Sound off" : "🔊 Sound on";
    $("btn-mute").setAttribute("aria-pressed", String(!s.mute));

    var lg = $("log");
    lg.textContent = "";
    s.log.slice().reverse().forEach(function (e) { lg.appendChild(el("li", e.c, e.m)); });
  }

  $("btn-gather").addEventListener("click", gather);
  $("btn-fight").addEventListener("click", hunt);
  $("btn-boss").addEventListener("click", fightBoss);
  $("btn-attack").addEventListener("click", attack);
  $("btn-flee").addEventListener("click", flee);
  $("btn-rebirth").addEventListener("click", rebirth);
  $("btn-mute").addEventListener("click", function () { s.mute = !s.mute; save(); render(); });
  $("btn-reset").addEventListener("click", function () {
    if (window.confirm("Erase all progress, including Tide shards?")) { s = fresh(); enemy = null; log("A new dive begins.", "info"); save(); render(); }
  });

  if (!s.log.length) log("Welcome to Tidal Forge. Gather materials, craft gear, hunt bigger prey.", "info");
  offlineProgress();
  checkAchievements();
  save();
  render();
})();
