(function () {
  "use strict";

  var SAVE_KEY = "tidal-forge-v1";

  var ITEMS = {
    kelp: "Kelp", shell: "Shell", coral: "Coral", pearl: "Black pearl",
    scale: "Fish scale", fang: "Eel fang", ink: "Ink vial", trident: "Trident shard",
    potion: "Tide tonic"
  };

  var ZONES = [
    { id: "shallows", name: "Shallows", level: 1, gather: ["kelp", "shell"], foes: [
      { name: "Crab", hp: 14, atk: 3, xp: 6, drops: { shell: 0.6, scale: 0.2 } },
      { name: "Pufferfish", hp: 18, atk: 4, xp: 8, drops: { scale: 0.5 } }] },
    { id: "reef", name: "Coral Reef", level: 3, gather: ["coral", "shell", "kelp"], foes: [
      { name: "Moray eel", hp: 30, atk: 7, xp: 16, drops: { fang: 0.6, scale: 0.4 } },
      { name: "Lionfish", hp: 36, atk: 8, xp: 20, drops: { scale: 0.7, ink: 0.2 } }] },
    { id: "abyss", name: "Abyss", level: 6, gather: ["pearl", "coral"], foes: [
      { name: "Anglerfish", hp: 60, atk: 13, xp: 40, drops: { fang: 0.8, ink: 0.5 } },
      { name: "Kraken spawn", hp: 85, atk: 16, xp: 65, drops: { ink: 0.8, trident: 0.35, pearl: 0.3 } }] }
  ];

  var RECIPES = [
    { id: "potion", name: "Tide tonic", desc: "Heal 40 HP when used.", cost: { kelp: 3, shell: 1 }, kind: "consumable" },
    { id: "shellblade", name: "Shell blade", desc: "Weapon, +4 attack.", cost: { shell: 4, coral: 1 }, kind: "weapon", atk: 4 },
    { id: "fangspear", name: "Fang spear", desc: "Weapon, +9 attack.", cost: { fang: 3, coral: 3, kelp: 2 }, kind: "weapon", atk: 9 },
    { id: "tridentblade", name: "Abyssal trident", desc: "Weapon, +18 attack.", cost: { trident: 2, pearl: 2, ink: 2 }, kind: "weapon", atk: 18 },
    { id: "scalemail", name: "Scale mail", desc: "Armor, +3 defense.", cost: { scale: 5, kelp: 2 }, kind: "armor", def: 3 },
    { id: "pearlplate", name: "Pearl plate", desc: "Armor, +8 defense.", cost: { pearl: 3, scale: 6, ink: 1 }, kind: "armor", def: 8 }
  ];

  function fresh() {
    return { level: 1, xp: 0, hp: 50, gold: 0, inv: {}, weapon: null, armor: null, zone: "shallows", log: [] };
  }

  var s = load();
  var enemy = null;
  var $ = function (id) { return document.getElementById(id); };

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (d && typeof d.level === "number" && d.inv) return Object.assign(fresh(), d);
    } catch (e) { /* ignore corrupt save */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  function recipe(id) { return RECIPES.find(function (r) { return r.id === id; }); }
  function zone() { return ZONES.find(function (z) { return z.id === s.zone; }); }
  function maxHp() { return 40 + s.level * 10; }
  function atk() { return 4 + s.level * 2 + (s.weapon ? recipe(s.weapon).atk : 0); }
  function def() { return Math.floor(s.level / 2) + (s.armor ? recipe(s.armor).def : 0); }
  function xpNeeded() { return 20 + s.level * s.level * 10; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function add(item, n) { s.inv[item] = (s.inv[item] || 0) + n; }

  function log(msg, cls) {
    s.log.unshift({ m: msg, c: cls || "" });
    s.log.length = Math.min(s.log.length, 40);
  }

  function gainXp(n) {
    s.xp += n;
    while (s.xp >= xpNeeded()) {
      s.xp -= xpNeeded();
      s.level++;
      s.hp = maxHp();
      log("Level up! You are now level " + s.level + ".", "info");
    }
  }

  function gather() {
    if (enemy) return;
    var z = zone();
    var item = z.gather[rnd(0, z.gather.length - 1)];
    var n = rnd(1, 3);
    add(item, n);
    log("Gathered " + n + " " + ITEMS[item] + ".", "good");
    if (Math.random() < 0.15) { var g = rnd(1, 3) * z.level; s.gold += g; log("Found " + g + " pearls.", "good"); }
    gainXp(1);
    render();
  }

  function hunt() {
    if (enemy) return;
    var foes = zone().foes;
    var f = foes[rnd(0, foes.length - 1)];
    enemy = { def: f, hp: f.hp };
    log("A " + f.name + " attacks!", "bad");
    render();
  }

  function attack() {
    if (!enemy) return;
    var dmg = Math.max(1, atk() + rnd(-2, 2));
    enemy.hp -= dmg;
    log("You hit the " + enemy.def.name + " for " + dmg + ".");
    if (enemy.hp <= 0) {
      var f = enemy.def;
      var g = rnd(Math.floor(f.xp / 2), f.xp);
      s.gold += g;
      log(f.name + " defeated! +" + f.xp + " XP, +" + g + " pearls.", "good");
      Object.keys(f.drops).forEach(function (k) {
        if (Math.random() < f.drops[k]) { add(k, 1); log("Dropped: " + ITEMS[k] + ".", "good"); }
      });
      gainXp(f.xp);
      enemy = null;
    } else {
      var hit = Math.max(1, enemy.def.atk + rnd(-2, 2) - def());
      s.hp -= hit;
      log("The " + enemy.def.name + " hits you for " + hit + ".", "bad");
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
    if (Math.random() < 0.6) { log("You escaped into the current.", "info"); enemy = null; }
    else {
      var hit = Math.max(1, enemy.def.atk - def());
      s.hp = Math.max(1, s.hp - hit);
      log("Failed to flee! Took " + hit + ".", "bad");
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
    log("Crafted " + r.name + ".", "good");
    save();
    render();
  }

  function usePotion() {
    if ((s.inv.potion || 0) < 1 || s.hp >= maxHp()) return;
    s.inv.potion--;
    s.hp = Math.min(maxHp(), s.hp + 40);
    log("You drink a Tide tonic.", "good");
    save();
    render();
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

    var eq = $("equipped");
    eq.textContent = "";
    [["Weapon", s.weapon], ["Armor", s.armor]].forEach(function (p) {
      var li = el("li", "", p[0] + ": ");
      li.appendChild(el("strong", "", p[1] ? recipe(p[1]).name : "none"));
      eq.appendChild(li);
    });

    var inv = $("inventory");
    inv.textContent = "";
    var keys = Object.keys(s.inv).filter(function (k) { return s.inv[k] > 0; });
    if (!keys.length) inv.appendChild(el("li", "empty", "Empty. Go gather something."));
    keys.forEach(function (k) {
      var li = el("li");
      li.appendChild(el("span", "", ITEMS[k]));
      li.appendChild(el("span", "", "×" + s.inv[k]));
      if (k === "potion") {
        var b = el("button", "btn btn-secondary", "Use");
        b.type = "button";
        b.disabled = s.hp >= maxHp();
        b.addEventListener("click", usePotion);
        li.appendChild(b);
      }
      inv.appendChild(li);
    });

    var zs = $("zones");
    zs.textContent = "";
    ZONES.forEach(function (z) {
      var b = el("button", "", z.name + " (Lv " + z.level + ")");
      b.type = "button";
      b.setAttribute("aria-pressed", String(z.id === s.zone));
      b.disabled = s.level < z.level || !!enemy;
      b.addEventListener("click", function () { s.zone = z.id; save(); render(); });
      zs.appendChild(b);
    });

    $("btn-gather").disabled = !!enemy;
    $("btn-fight").disabled = !!enemy;
    $("enemy").hidden = !enemy;
    if (enemy) {
      $("enemy-name").textContent = enemy.def.name;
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
        var sp = el("span", have < r.cost[k] ? "short" : "", ITEMS[k] + " " + have + "/" + r.cost[k]);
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

    var lg = $("log");
    lg.textContent = "";
    s.log.slice().reverse().forEach(function (e) { lg.appendChild(el("li", e.c, e.m)); });
  }

  $("btn-gather").addEventListener("click", function () { gather(); save(); });
  $("btn-fight").addEventListener("click", hunt);
  $("btn-attack").addEventListener("click", attack);
  $("btn-flee").addEventListener("click", flee);
  $("btn-reset").addEventListener("click", function () {
    if (window.confirm("Erase all progress?")) { s = fresh(); enemy = null; log("A new dive begins.", "info"); save(); render(); }
  });

  if (!s.log.length) log("Welcome to Tidal Forge. Gather materials, craft gear, hunt bigger prey.", "info");
  render();
})();
