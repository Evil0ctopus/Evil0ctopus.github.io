(function () {
  "use strict";

  var SAVE_KEY = "tidal-forge-v1";
  var REBIRTH_LEVEL = 15;
  var OFFLINE_MIN_MINUTES = 2;
  var OFFLINE_CAP_MINUTES = 480;

  var T = 24, VW = 20, VH = 12, W = VW * T, H = VH * T;
  var SCALE = 2;
  var MOVE_MS = 130;

  var ITEMS = {
    kelp: ["🌿", "Kelp"], shell: ["🐚", "Shell"], coral: ["🪸", "Coral"], pearl: ["⚫", "Black pearl"],
    scale: ["🐟", "Fish scale"], fang: ["🦷", "Eel fang"], ink: ["🧪", "Ink vial"], trident: ["🔱", "Trident shard"],
    timber: ["🪵", "Driftwood"], brass: ["⚙️", "Brass cog"], glowcap: ["🍄", "Glowcap"], abyssite: ["💎", "Abyssite"],
    trophy: ["🏆", "Boss trophy"], net: ["🕸️", "Coral net"], potion: ["🍶", "Tide tonic"], bigpotion: ["🧴", "Deep tonic"]
  };

  var ZONES = [
    { id: "hollow", name: "Anemone Hollow", level: 1, gate: 0, town: true, gather: [], foes: [], boss: null,
      theme: { a: "#e3cf9a", b: "#d9c48a", wall: "#b86f50", deco: "🏠", bg: "#9fd9e6" } },
    { id: "shallows", name: "Shallows", level: 1, gate: 0, gather: ["kelp", "shell"],
      theme: { a: "#3aa6b0", b: "#35999f", wall: "#c9a46a", deco: "🪨", bg: "#7fd6e0" },
      foes: [
        { name: "Crab", icon: "🦀", hp: 14, atk: 3, xp: 6, drops: { shell: 0.6, scale: 0.2 } },
        { name: "Pufferfish", icon: "🐡", hp: 18, atk: 4, xp: 8, drops: { scale: 0.5 } }],
      boss: { name: "Crab King", icon: "👑", hp: 70, atk: 8, xp: 45, drops: { shell: 1, scale: 1, trophy: 1 } } },
    { id: "kelp", name: "Kelp Forest", level: 2, gate: 2, npc: "mossback", gather: ["kelp", "kelp", "shell", "scale"],
      theme: { a: "#2f8f62", b: "#2a8458", wall: "#1d5a3a", deco: "🌿", bg: "#5fc79a" },
      foes: [
        { name: "Hermit crab", icon: "🐚", hp: 22, atk: 5, xp: 10, drops: { shell: 0.6, kelp: 0.4 } },
        { name: "Kelp snapper", icon: "🐟", hp: 26, atk: 6, xp: 13, drops: { scale: 0.6 } }],
      boss: { name: "Strangler Vine", icon: "🌱", hp: 100, atk: 10, xp: 60, drops: { kelp: 4, scale: 2, trophy: 1 } } },
    { id: "reef", name: "Coral Reef", level: 3, gate: 3, npc: "nerissa", gather: ["coral", "shell", "kelp"],
      theme: { a: "#2a8f8a", b: "#258380", wall: "#e0607a", deco: "🪸", bg: "#4cc2b0" },
      foes: [
        { name: "Moray eel", icon: "🐍", hp: 30, atk: 7, xp: 16, drops: { fang: 0.6, scale: 0.4 } },
        { name: "Lionfish", icon: "🐠", hp: 36, atk: 8, xp: 20, drops: { scale: 0.7, ink: 0.2 } }],
      boss: { name: "Tide Queen", icon: "🧜", hp: 140, atk: 13, xp: 90, drops: { fang: 2, coral: 3, trophy: 1 } } },
    { id: "abyss", name: "Abyss", level: 6, gate: 4, npc: "lamplighter", gather: ["pearl", "coral"],
      theme: { a: "#1d3a66", b: "#1a3360", wall: "#4a3a8a", deco: "🪨", bg: "#16284a" },
      foes: [
        { name: "Anglerfish", icon: "🎣", hp: 60, atk: 13, xp: 40, drops: { fang: 0.8, ink: 0.5 } },
        { name: "Kraken spawn", icon: "🦑", hp: 85, atk: 16, xp: 65, drops: { ink: 0.8, trident: 0.35, pearl: 0.3 } }],
      boss: { name: "Leviathan", icon: "🐋", hp: 260, atk: 22, xp: 180, drops: { trident: 2, ink: 3, trophy: 1 } } },
    { id: "wreck", name: "Sunken Wreck", level: 9, gate: 5, npc: "barnacle", gather: ["timber", "brass", "pearl"],
      theme: { a: "#2d4a4a", b: "#284242", wall: "#7a5430", deco: "⚓", bg: "#1b3030" },
      foes: [
        { name: "Drowned sailor", icon: "🧟", hp: 110, atk: 21, xp: 95, drops: { timber: 0.8, brass: 0.5 } },
        { name: "Ghost shark", icon: "🦈", hp: 135, atk: 25, xp: 125, drops: { brass: 0.7, trident: 0.3 } }],
      boss: { name: "Ghost Captain", icon: "👻", hp: 420, atk: 32, xp: 320, drops: { brass: 3, timber: 3, trophy: 1 } } },
    { id: "trench", name: "Black Trench", level: 13, gate: 7, npc: "forgekeeper", gather: ["glowcap", "abyssite", "pearl"],
      theme: { a: "#17133a", b: "#120f30", wall: "#5a2a7a", deco: "💠", bg: "#0a0820" },
      foes: [
        { name: "Gulper eel", icon: "🐉", hp: 190, atk: 33, xp: 190, drops: { glowcap: 0.8, abyssite: 0.35 } },
        { name: "Void jelly", icon: "🪼", hp: 220, atk: 38, xp: 240, drops: { glowcap: 0.7, abyssite: 0.5 } }],
      boss: { name: "Void Maw", icon: "🕳️", hp: 700, atk: 48, xp: 600, drops: { abyssite: 3, ink: 4, trophy: 2 } } }
  ];

  var NPCS = {
    elder: { name: "Elder Nautilus", icon: "🐚" },
    shop: { name: "Hermit the Trader", icon: "🦐" },
    inn: { name: "Starfish Innkeeper", icon: "🌟" },
    bard: { name: "Bard Seal", icon: "🦭" },
    board: { name: "Quest Board", icon: "📜" },
    mossback: { name: "Mossback", icon: "🐢" },
    nerissa: { name: "Nerissa", icon: "🧜‍♀️" },
    lamplighter: { name: "Lamplighter", icon: "🏮" },
    barnacle: { name: "Old Barnacle", icon: "🧓" },
    forgekeeper: { name: "The Forgekeeper", icon: "🧙" }
  };

  var TOWN = [
    "############################",
    "#..........................#",
    "#...####..........####.....#",
    "#...####..........####.....#",
    "#....S..............I......#",
    "#..........................#",
    "#..........B........Q......#",
    "#..........................#",
    "#....E........@..........P.#",
    "#..........................#",
    "#...##..................##.#",
    "#...##..................##.#",
    "#..........................#",
    "############################"
  ];

  var COMPANIONS = {
    mossback: { name: "Mossback", icon: "🐢", cls: "Guardian", hp: [50, 12], atk: [2, 1.2], def: 2, skill: { name: "Shell Wall", cost: 4, kind: "guard", desc: "Halves all damage the party takes this round." },
      join: ["The forest and I are old friends, little one, but the Tide is older. I will walk with you.", "Slow and steady. I will keep the shells between you and harm."] },
    nerissa: { name: "Nerissa", icon: "🧜‍♀️", cls: "Tide Healer", hp: [35, 8], atk: [2, 1], def: 0, skill: { name: "Tide Song", cost: 5, kind: "heal", desc: "Heals every standing party member." },
      join: ["My queen is free because of you. Let me sing for you now.", "Wherever the current leads, my song will follow."] },
    lamplighter: { name: "Lamplighter", icon: "🏮", cls: "Lantern Mage", hp: [30, 7], atk: [3, 1.6], def: 0, skill: { name: "Lantern Burst", cost: 5, kind: "strike", mult: 2.4, el: "light", desc: "Light blast for 2.4x damage, may stun." },
      join: ["You lit my Abyss again. Now let me light your road.", "Stay close. Light has a way of finding the dark."] }
  };

  var CHAPTERS = [
    { title: "A Dimming Light", giver: "elder", zone: "hollow",
      goal: { type: "collect", items: { kelp: 3, shell: 2 }, text: "Bring Elder Nautilus 3 Kelp and 2 Shells" },
      intro: ["Little forger! You woke at the right moment. Look at the Hearth lamp. It flickers.",
        "The Tide Heart, the great current that warms our seas, is failing. Even the kelp grows thin.",
        "Start small. Gather 3 Kelp and 2 Shells from the Shallows through the portal to the east, and I will rekindle the lamp."],
      waiting: ["Three Kelp and two Shells. The Shallows lie through the portal to the east. Walk onto glowing finds to gather them."],
      outro: ["The lamp burns brighter! Take these tonics, you will need them.", "The real trouble is the Crab King, who now taxes every tide pool in the Shallows."],
      reward: { gold: 25, items: { potion: 2 } } },
    { title: "The Crab King's Toll", giver: "elder", zone: "hollow",
      goal: { type: "boss", zone: "shallows", text: "Defeat the Crab King in the Shallows" },
      intro: ["The Crab King has seized the Shallows and drinks what is left of the Heart's light.",
        "Defeat him in the far corner of the Shallows, where the red ring pulses. Craft a Shell blade first if you can."],
      waiting: ["The Crab King waits at the far end of the Shallows. Mind the red ring, and carry tonics."],
      outro: ["The King is toppled! His crown holds a Tide Charm that hums with the Heart's own song.",
        "The Kelp Forest opens to you now. Seek Mossback the turtle there."],
      reward: { gold: 60, items: { potion: 2 } } },
    { title: "Whispers in the Kelp", giver: "mossback", zone: "kelp",
      goal: { type: "kill", zone: "kelp", n: 6, text: "Defeat 6 foes in the Kelp Forest" },
      intro: ["Slowly, slowly... The forest is restless. Something drives my kin mad.",
        "Thin the thrashing beasts, six of them, and I will tell you what the currents whisper."],
      waiting: ["Six beasts, little one. The forest is thick, but your arms are many."],
      outro: ["The whispers say the Tide Queen of the Reef weeps black ink. The Void has touched her.",
        "The Reef is open to you. Free her, and the rest will follow."],
      recruit: "mossback",
      reward: { gold: 90, items: { potion: 3 } } },
    { title: "The Tide Queen's Sorrow", giver: "nerissa", zone: "reef",
      goal: { type: "boss", zone: "reef", text: "Defeat the Tide Queen in the Coral Reef" },
      intro: ["Please... my queen was kind once. Now the Void speaks through her.",
        "Defeat her, gently if you can, but defeat her. The Abyss beyond holds the answers."],
      waiting: ["The Queen waits where the coral is darkest. Be brave."],
      outro: ["She is herself again. Before she faded, she gave this Pearl Compass. It points to the Abyss.",
        "Beware the Leviathan. It guards the last Lantern."],
      recruit: "nerissa",
      reward: { gold: 150, items: { pearl: 2 } } },
    { title: "Lanterns in the Dark", giver: "lamplighter", zone: "abyss",
      goal: { type: "boss", zone: "abyss", text: "Defeat the Leviathan in the Abyss" },
      intro: ["Light, traveler! Every lantern in the Abyss has gone out except mine.",
        "The Leviathan swallows the glow. Slay it and the dark will lift."],
      waiting: ["The Leviathan lurks at the deepest edge of the Abyss. Bring your best gear."],
      outro: ["The Abyss glows again! Take this ink and these pearls.",
        "A ship sank in the Wreck long ago, carrying a piece of the Tide Heart. Old Barnacle knows the tale."],
      recruit: "lamplighter",
      reward: { gold: 250, items: { ink: 2, pearl: 2, potion: 3 } } },
    { title: "The Captain's Log", giver: "barnacle", zone: "wreck",
      goal: { type: "collect", items: { brass: 3, timber: 3 }, text: "Bring Old Barnacle 3 Brass cogs and 3 Driftwood" },
      intro: ["Aye, I served on the Maelstrom, the ship that carried the Tide Heart's core.",
        "The Captain swore to keep it from the Void, and the Void took him instead.",
        "Bring me 3 Brass cogs and 3 Driftwood, and I will rebuild his compass and read you the log."],
      waiting: ["Brass cogs and Driftwood, lad. The Wreck is full of both."],
      outro: ["Here it is... 'The core was not stolen. I hid it in the Black Trench, where only the Void can reach.'",
        "Now the Captain himself must be laid to rest. He drifts at the far end of the Wreck."],
      reward: { gold: 200, items: {} } },
    { title: "The Ghost Captain", giver: "barnacle", zone: "wreck",
      goal: { type: "boss", zone: "wreck", text: "Defeat the Ghost Captain in the Sunken Wreck" },
      intro: ["He was my friend. End his torment."],
      waiting: ["The Captain walks the far end of the Wreck. Go gently, and strike true."],
      outro: ["He is at peace... and he left a Heartkey. The Black Trench will open to you.",
        "The Void Maw waits there, hungry for the core. Go, forger. The sea is counting on you."],
      reward: { gold: 400, items: { trophy: 1 } } },
    { title: "The Void Maw", giver: "forgekeeper", zone: "trench",
      goal: { type: "boss", zone: "trench", text: "Defeat the Void Maw in the Black Trench" },
      intro: ["So you came. I tended the forge at the world's heart until the Void rose.",
        "The Maw feeds on the Tide Heart's core. Strike it down, and the current will flow again."],
      waiting: ["The Maw waits at the bottom of the Trench. Bring everything you have forged."],
      outro: ["The Maw shrieks and shatters. The Heart's core blazes, and the whole sea exhales.",
        "The tides are restored, because of you. But the deep is wide and new dangers dive. Rebirth, grow stronger, and the Trench will always welcome you."],
      reward: { gold: 1000, items: { trophy: 2 } } }
  ];

  var INTRO_LINES = ["The sea is dimming. Currents stall, and the old lights go out one by one.",
    "You wake in Anemone Hollow, a small octopus with a forge-born spark and a very big job.",
    "Walk into people to talk. Speak to Elder Nautilus first. M opens the menu."];

  var BARD_LINES = [
    ["They say the Hearth lamp was lit by the first forger. Funny, it never flickered before."],
    ["I wrote a song about the Crab King. It rhymes terribly. He took offense."],
    ["Mossback tells slow stories, but they are never wrong."],
    ["The Tide Queen used to sing at dusk. The reef has been silent since."],
    ["Lanterns going out in the Abyss... I do not like that one bit."],
    ["Barnacle will not say what he saw aboard the Maelstrom. Not for any coin."],
    ["Ghosts are just sailors who forgot the way home."],
    ["The tide is back and I have a new song. It rhymes this time. Mostly."]
  ];

  var SELL = { kelp: 2, shell: 3, coral: 5, pearl: 12, scale: 4, fang: 8, ink: 10, trident: 25, timber: 5, brass: 10, glowcap: 12, abyssite: 35, trophy: 60 };
  var BUY = { potion: 20, bigpotion: 90, net: 40 };

  var RECIPES = [
    { id: "potion", name: "Tide tonic", desc: "Heal 40 HP when used.", cost: { kelp: 3, shell: 1 }, kind: "consumable", heal: 40 },
    { id: "bigpotion", name: "Deep tonic", desc: "Heal 120 HP when used.", cost: { glowcap: 3, ink: 1, kelp: 2 }, kind: "consumable", heal: 120 },
    { id: "net", name: "Coral net", desc: "Throw in battle to capture a weakened foe as a summon.", cost: { kelp: 3, coral: 1 }, kind: "consumable" },
    { id: "shellblade", name: "Shell blade", desc: "Weapon, +4 attack.", cost: { shell: 4, coral: 1 }, kind: "weapon", atk: 4 },
    { id: "fangspear", name: "Fang spear", desc: "Weapon, +9 attack. Spark element, may poison.", cost: { fang: 3, coral: 3, kelp: 2 }, kind: "weapon", atk: 9, el: "spark", poison: 0.3 },
    { id: "tridentblade", name: "Abyssal trident", desc: "Weapon, +18 attack. Spark element.", cost: { trident: 2, pearl: 2, ink: 2 }, kind: "weapon", atk: 18, el: "spark" },
    { id: "cutlass", name: "Brass cutlass", desc: "Weapon, +30 attack. Flame element.", cost: { brass: 4, timber: 3, trophy: 1 }, kind: "weapon", atk: 30, el: "flame" },
    { id: "voidlance", name: "Void lance", desc: "Weapon, +48 attack. Light element.", cost: { abyssite: 4, trident: 2, trophy: 2 }, kind: "weapon", atk: 48, el: "light" },
    { id: "kelpcharm", name: "Kelp charm", desc: "Charm, +20 max HP.", cost: { kelp: 4, shell: 2 }, kind: "charm", hp: 20 },
    { id: "pearlcharm", name: "Pearl charm", desc: "Charm, +3 attack, +3 defense, +40 max HP.", cost: { pearl: 3, coral: 3, glowcap: 1 }, kind: "charm", atk: 3, def: 3, hp: 40 },
    { id: "heartcharm", name: "Heart charm", desc: "Charm, +8 attack, +8 defense, +90 max HP.", cost: { abyssite: 3, ink: 3, trophy: 1 }, kind: "charm", atk: 8, def: 8, hp: 90 },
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
    { id: "boss-5", name: "Tyrant of the deep", desc: "Defeat every boss.", test: function (s) { return s.stats.bossIds.length >= ZONES.filter(function (z) { return z.boss; }).length; } },
    { id: "tide", name: "Tide restored", desc: "Finish the story.", test: function (s) { return !!s.story.ended; } },
    { id: "temper-5", name: "Master smith", desc: "Temper any gear to +5.", test: function (s) { return Object.keys(s.up).some(function (k) { return s.up[k] >= 5; }); } },
    { id: "tame-1", name: "Tamer", desc: "Capture a creature.", test: function (s) { return Object.keys(s.tamed).length >= 1; } },
    { id: "tame-all", name: "Menagerie", desc: "Capture every creature species.", test: function (s) { return Object.keys(s.tamed).length >= species().length; } },
    { id: "side-5", name: "Good neighbor", desc: "Complete 5 side quests.", test: function (s) { return Object.keys(s.side.done).length >= 5; } },
    { id: "bestiary", name: "Naturalist", desc: "Record every foe in the bestiary.", test: function (s) { return bestiaryList().every(function (f) { return f.name in s.best; }); } },
    { id: "ngplus", name: "Veteran of the Deep", desc: "Begin New Game+.", test: function (s) { return s.ng >= 1; } },
    { id: "craft-5", name: "Tinkerer", desc: "Craft 5 things.", test: function (s) { return s.stats.crafted >= 5; } },
    { id: "level-10", name: "Seasoned", desc: "Reach level 10.", test: function (s) { return s.level >= 10 || s.stats.bestLevel >= 10; } },
    { id: "rich", name: "Pearl baron", desc: "Hold 1000 pearls.", test: function (s) { return s.gold >= 1000; } },
    { id: "rebirth", name: "Tidal rebirth", desc: "Rebirth for the first time.", test: function (s) { return s.shards >= 1; } }
  ];

  var ELEM = { spark: "⚡ Spark", flame: "🔥 Flame", light: "✨ Light" };
  var FOE_FX = {
    "Crab": { weak: "spark" }, "Pufferfish": { weak: "spark", inflict: 1 }, "Crab King": { weak: "spark" }, "Hermit crab": { weak: "flame" },
    "Kelp snapper": { weak: "flame" }, "Strangler Vine": { weak: "flame" }, "Moray eel": { weak: "spark", inflict: 1 }, "Lionfish": { weak: "light", inflict: 1 },
    "Tide Queen": { weak: "light" }, "Anglerfish": { weak: "flame" }, "Kraken spawn": { weak: "spark" }, "Leviathan": { weak: "light" },
    "Drowned sailor": { weak: "flame" }, "Ghost shark": { weak: "light" }, "Ghost Captain": { weak: "light" }, "Gulper eel": { weak: "spark" },
    "Void jelly": { weak: "light", inflict: 1 }, "Void Maw": { weak: "light" }
  };
  var UP_STEP = { weapon: 3, armor: 2, charm: 8 };
  var UP_MAX = 5;
  var UP_MATS = { weapon: ["coral", "pearl", "abyssite"], armor: ["scale", "pearl", "abyssite"], charm: ["shell", "glowcap", "abyssite"] };
  var SLOTS = [["weapon", "Weapon"], ["armor", "Armor"], ["charm", "Charm"]];

  var TABS = [["items", "Items"], ["forge", "Forge"], ["status", "Status"], ["party", "Party"], ["creatures", "Creatures"], ["bestiary", "Bestiary"], ["board", "Board"], ["quests", "Quests"],
    ["shop", "Shop"], ["travel", "Travel"], ["rebirth", "Rebirth"], ["options", "Options"]];

  function fresh() {
    return {
      level: 1, xp: 0, hp: 50, gold: 0, inv: {}, weapon: null, armor: null, zone: "hollow", log: [], story: { ch: 0, state: "new", prog: 0, chests: {}, ended: false, intro: false },
      shards: 0, ach: {}, mute: false, last: Date.now(), party: [], pstate: {}, charm: null, limit: 0, tamed: {}, summon: null, side: { active: {}, done: {} }, best: {}, ng: 0, up: { weapon: 0, armor: 0, charm: 0 },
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

  function load(raw) {
    var base = fresh();
    try {
      var d = JSON.parse(raw === undefined ? localStorage.getItem(SAVE_KEY) : raw);
      if (d && typeof d.level === "number" && d.inv) {
        var merged = Object.assign(base, d);
        merged.stats = Object.assign(base.stats, d.stats || {});
        merged.ach = d.ach || {};
        if (!d.story) { merged.story = base.story; merged.zone = "hollow"; }
        else merged.story = Object.assign(base.story, d.story, { chests: d.story.chests || {} });
        if (!Array.isArray(merged.stats.bossIds)) merged.stats.bossIds = [];
        merged.up = Object.assign({ weapon: 0, armor: 0, charm: 0 }, d.up || {});
        if (merged.charm && !RECIPES.some(function (r) { return r.id === merged.charm; })) merged.charm = null;
        merged.party = Array.isArray(d.party) ? d.party.filter(function (id) { return COMPANIONS[id]; }) : [];
        merged.pstate = d.pstate && typeof d.pstate === "object" ? d.pstate : {};
        CHAPTERS.forEach(function (c, i) { if (c.recruit && i < merged.story.ch && merged.party.indexOf(c.recruit) < 0) merged.party.push(c.recruit); });
        merged.party.forEach(function (id) {
          var ps = merged.pstate[id] || {};
          merged.pstate[id] = { hp: typeof ps.hp === "number" ? ps.hp : 9999, sp: typeof ps.sp === "number" ? ps.sp : 9999 };
        });
        if (typeof merged.last !== "number") merged.last = Date.now();
        if (!ZONES.some(function (z) { return z.id === merged.zone; })) merged.zone = "hollow";
        var mz = ZONES.find(function (z) { return z.id === merged.zone; });
        if (merged.level < mz.level || merged.story.ch < mz.gate) merged.zone = "hollow";
        return merged;
      }
    } catch (e) { /* ignore corrupt save */ }
    return base;
  }
  function save() {
    s.last = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- time, scaling and save slots ---------- */
  var DAY_MS = 240000;
  var SLOT_COUNT = 3;
  var stepsSince = 0;
  function dayPhase() { return (Date.now() % DAY_MS) / DAY_MS; }
  function darkness() {
    var p = dayPhase();
    if (p < 0.45) return 0;
    if (p < 0.55) return (p - 0.45) / 0.1;
    if (p < 0.9) return 1;
    return (1 - p) / 0.1;
  }
  function isNight() { return darkness() > 0.5; }
  function ngMult() { return 1 + 0.5 * (s.ng || 0); }
  function slotKey(i) { return SAVE_KEY + "-slot" + i; }
  function validSave(raw) {
    try { var d = JSON.parse(raw); return d && typeof d.level === "number" && d.inv && typeof d.inv === "object" ? d : null; } catch (e) { return null; }
  }
  function slotInfo(i) {
    try { return validSave(localStorage.getItem(slotKey(i))); } catch (e) { return null; }
  }
  function applySave(raw) {
    s = load(raw);
    enemy = null; battle = null; mode = "world"; dialog = null;
    enterZone(s.zone, true);
    log("Save loaded.", "info");
    render();
  }
  function saveSlot(i) {
    save();
    try { localStorage.setItem(slotKey(i), JSON.stringify(s)); log("Saved to slot " + i + ".", "info"); } catch (e) { log("Could not write the save slot.", "bad"); }
    render();
  }
  function loadSlot(i) {
    var raw = null;
    try { raw = localStorage.getItem(slotKey(i)); } catch (e) { /* unavailable */ }
    if (!validSave(raw) || enemy) return;
    if (window.confirm("Load slot " + i + "? Unsaved progress is replaced.")) applySave(raw);
  }
  function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); }
  function importCode(code) {
    var raw = null;
    try { raw = decodeURIComponent(escape(atob(String(code).trim()))); } catch (e) { /* invalid */ }
    if (!validSave(raw)) { log("That save code is not valid.", "bad"); render(); return; }
    if (window.confirm("Import this save? Current progress is replaced.")) { applySave(raw); save(); }
  }
  function newGamePlus() {
    if (!s.story.ended || enemy) return;
    if (!window.confirm("Begin New Game+? The story, level, items and pearls reset. You keep gear, Tide shards, companions, creatures and the bestiary. Foes gain 50% more health and attack, and you earn 3 Tide shards.")) return;
    var keep = { shards: s.shards + 3, ach: s.ach, mute: s.mute, stats: s.stats, party: s.party, pstate: s.pstate, tamed: s.tamed, summon: s.summon, best: s.best,
      ng: (s.ng || 0) + 1, weapon: s.weapon, armor: s.armor, charm: s.charm, up: s.up };
    s = Object.assign(fresh(), keep);
    healParty(true);
    log("New Game+ " + s.ng + " begins. The deep grows fiercer.", "info");
    checkAchievements();
    enterZone("hollow", true);
    render();
    startIntro();
  }

  var SIDE_MAX_ACTIVE = 3;
  var SIDE_COLLECT = [
    { id: "kelp-bundle", title: "Kelp for the soup pot", item: "kelp", n: 8, level: 1, gold: 25, items: { potion: 1 } },
    { id: "shell-chimes", title: "Shells for wind chimes", item: "shell", n: 6, level: 1, gold: 25, items: { net: 1 } },
    { id: "coral-garden", title: "Coral for the garden", item: "coral", n: 6, level: 3, gold: 70, items: { potion: 2 } },
    { id: "glow-lanterns", title: "Glowcaps for lanterns", item: "glowcap", n: 6, level: 6, gold: 160, items: { bigpotion: 1 } },
    { id: "brass-repairs", title: "Brass for boat repairs", item: "brass", n: 5, level: 7, gold: 220, items: { net: 2 } }
  ];
  function sideQuests() {
    var out = [];
    ZONES.forEach(function (z) {
      z.foes.forEach(function (f) {
        out.push({ id: "hunt-" + f.name, title: "Hunt: " + f.name, kind: "kill", target: f.name, icon: f.icon, n: 4 + z.level % 3, level: z.level,
          gold: 20 + 25 * z.level, items: z.level > 2 ? { potion: 2 } : { potion: 1 } });
      });
    });
    SIDE_COLLECT.forEach(function (c) { out.push(Object.assign({ kind: "collect", target: c.item }, c)); });
    return out;
  }
  function sideById(id) { return sideQuests().find(function (q) { return q.id === id; }); }
  function sideProgress(q) {
    return q.kind === "kill" ? Math.min(s.side.active[q.id] || 0, q.n) : Math.min(s.inv[q.target] || 0, q.n);
  }
  function sideReady(q) { return sideProgress(q) >= q.n; }
  function sideKill(name) {
    Object.keys(s.side.active).forEach(function (id) {
      var q = sideById(id);
      if (q && q.kind === "kill" && q.target === name && (s.side.active[id] || 0) < q.n) {
        s.side.active[id] = (s.side.active[id] || 0) + 1;
        if (sideReady(q)) log("Side quest ready: " + q.title + ". Visit the Quest Board.", "info");
      }
    });
  }
  function sideAccept(id) {
    var q = sideById(id);
    if (!q || s.side.done[id] || s.side.active[id] !== undefined || s.level < q.level || zone().id !== "hollow") return;
    if (Object.keys(s.side.active).length >= SIDE_MAX_ACTIVE) return;
    s.side.active[id] = 0;
    log("Accepted: " + q.title + ".", "info");
    save();
    render();
  }
  function sideTurnIn(id) {
    var q = sideById(id);
    if (!q || s.side.active[id] === undefined || !sideReady(q) || zone().id !== "hollow") return;
    if (q.kind === "collect") s.inv[q.target] -= q.n;
    delete s.side.active[id];
    s.side.done[id] = 1;
    s.gold += q.gold;
    var parts = [q.gold + " pearls"];
    Object.keys(q.items).forEach(function (k) { add(k, q.items[k]); parts.push(q.items[k] + " " + itemName(k)); });
    log("Quest complete: " + q.title + "! Received " + parts.join(", ") + ".", "good");
    SFX.level();
    checkAchievements();
    save();
    render();
  }
  function recordBest(name, killed) {
    if (!(name in s.best)) s.best[name] = 0;
    if (killed) s.best[name]++;
  }
  function bestiaryList() {
    var out = [];
    ZONES.forEach(function (z) {
      z.foes.forEach(function (f) { out.push(f); });
      if (z.boss) out.push(Object.assign({ isBoss: true }, z.boss));
    });
    return out;
  }

  function recipe(id) { return RECIPES.find(function (r) { return r.id === id; }); }
  function zone() { return ZONES.find(function (z) { return z.id === s.zone; }); }
  function bonus() { return 1 + 0.1 * s.shards + 0.01 * Object.keys(s.tamed).length; }
  function species() {
    var out = [];
    ZONES.forEach(function (z) { z.foes.forEach(function (f) { out.push(f); }); });
    return out;
  }
  function speciesByName(n) { return species().find(function (f) { return f.name === n; }); }
  function creatureMult(c) { return 1.6 + 0.3 * c.lv; }
  function maxHp() { return 40 + s.level * 10 + gearHp(); }
  function gear(slot) { return s[slot] ? recipe(s[slot]) : null; }
  function upLv(slot) { return s.up[slot] || 0; }
  function gearAtk() { return (gear("weapon") ? gear("weapon").atk + UP_STEP.weapon * upLv("weapon") : 0) + (gear("charm") ? (gear("charm").atk || 0) : 0); }
  function gearDef() { return (gear("armor") ? gear("armor").def + UP_STEP.armor * upLv("armor") : 0) + (gear("charm") ? (gear("charm").def || 0) : 0); }
  function gearHp() { return gear("charm") ? (gear("charm").hp || 0) + UP_STEP.charm * upLv("charm") : 0; }
  function power(r, slot) {
    return (r.atk || 0) + (r.def || 0) + (r.hp || 0) / 5 +
      (slot ? UP_STEP[slot] * upLv(slot) / (slot === "charm" ? 5 : 1) : 0);
  }
  function atk() { return Math.floor((4 + s.level * 2 + gearAtk()) * bonus()); }
  function def() { return Math.floor(s.level / 2) + gearDef(); }
  function members() { return ["hero"].concat(s.party); }
  function mInfo(id) { return id === "hero" ? { name: "Octopus", icon: "🐙", cls: "Forger" } : COMPANIONS[id]; }
  function mMaxHp(id) { return id === "hero" ? maxHp() : COMPANIONS[id].hp[0] + s.level * COMPANIONS[id].hp[1]; }
  function mMaxSp(id) { return id === "hero" ? 0 : 8 + s.level; }
  function mHp(id) { return id === "hero" ? s.hp : Math.min(s.pstate[id].hp, mMaxHp(id)); }
  function mSp(id) { return id === "hero" ? 0 : Math.min(s.pstate[id].sp, mMaxSp(id)); }
  function setHp(id, v) {
    v = clamp(v, 0, mMaxHp(id));
    if (id === "hero") s.hp = v; else s.pstate[id].hp = v;
  }
  function mAtk(id) { return id === "hero" ? atk() : Math.floor((COMPANIONS[id].atk[0] + s.level * COMPANIONS[id].atk[1]) * bonus()); }
  function mDef(id) { return id === "hero" ? def() : COMPANIONS[id].def + Math.floor(s.level / 3); }
  function healParty(withSp) {
    members().forEach(function (id) { setHp(id, mMaxHp(id)); });
    if (withSp) s.party.forEach(function (id) { s.pstate[id].sp = mMaxSp(id); });
  }
  function recruit(id) {
    if (s.party.indexOf(id) >= 0) return;
    s.party.push(id);
    s.pstate[id] = { hp: mMaxHp(id), sp: mMaxSp(id) };
  }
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

  function flood(map, mw, mh, from) {
    var seen = [];
    for (var y = 0; y < mh; y++) { seen.push([]); for (var x = 0; x < mw; x++) seen[y].push(false); }
    var q = [from]; seen[from.y][from.x] = true;
    while (q.length) {
      var p = q.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = p.x + d[0], ny = p.y + d[1];
        if (nx >= 0 && ny >= 0 && nx < mw && ny < mh && !seen[ny][nx] && map[ny][nx] === 0) { seen[ny][nx] = true; q.push({ x: nx, y: ny }); }
      });
    }
    return seen;
  }

  function makeMini(map, mw, mh, th) {
    var c = document.createElement("canvas");
    c.width = mw * 2; c.height = mh * 2;
    var g = c.getContext("2d");
    for (var y = 0; y < mh; y++) for (var x = 0; x < mw; x++) {
      g.fillStyle = map[y][x] === 1 ? "rgba(20,20,40,0.85)" : "rgba(160,220,230,0.55)";
      g.fillRect(x * 2, y * 2, 2, 2);
    }
    return c;
  }

  function buildTown(z) {
    var mh = TOWN.length, mw = TOWN[0].length, map = [], npcs = [], spawn = { x: 2, y: 2 }, portal = { x: 2, y: 3 };
    var ids = { E: "elder", S: "shop", I: "inn", B: "bard", Q: "board" };
    for (var y = 0; y < mh; y++) {
      map.push([]);
      for (var x = 0; x < mw; x++) {
        var ch = TOWN[y].charAt(x);
        map[y].push(ch === "#" ? 1 : 0);
        if (ch === "@") spawn = { x: x, y: y };
        else if (ch === "P") portal = { x: x, y: y };
        else if (ids[ch]) npcs.push({ id: ids[ch], x: x, y: y });
      }
    }
    return { zone: z, map: map, mw: mw, mh: mh, free: [], spawn: spawn, portal: portal, npcs: npcs, nodes: [], foes: [], chests: [],
      boss: null, mini: makeMini(map, mw, mh, z.theme) };
  }

  function buildWorld(z) {
    if (z.town) return buildTown(z);
    var mw = 44, mh = 30;
    var r = rng(hashStr(z.id));
    var map = [];
    var y, x;
    for (y = 0; y < mh; y++) {
      map.push([]);
      for (x = 0; x < mw; x++) map[y].push(x === 0 || y === 0 || x === mw - 1 || y === mh - 1 ? 1 : (r() < 0.12 ? 1 : 0));
    }
    var spawn = { x: mw >> 1, y: mh >> 1 };
    var portal = { x: spawn.x - 3, y: spawn.y };
    var npcPos = { x: spawn.x + 3, y: spawn.y };
    var bossPos = { x: mw - 4, y: mh - 4 };
    for (y = spawn.y - 1; y <= spawn.y + 1; y++) for (x = spawn.x - 4; x <= spawn.x + 4; x++) map[y][x] = 0;
    for (y = bossPos.y - 1; y <= bossPos.y + 1; y++) for (x = bossPos.x - 1; x <= bossPos.x + 1; x++) map[y][x] = 0;
    var reach = flood(map, mw, mh, spawn);
    if (!reach[bossPos.y][bossPos.x]) {
      for (x = spawn.x; x <= bossPos.x; x++) map[spawn.y][x] = 0;
      for (y = spawn.y; y <= bossPos.y; y++) map[y][bossPos.x] = 0;
      reach = flood(map, mw, mh, spawn);
    }
    var free = [];
    for (y = 1; y < mh - 1; y++) for (x = 1; x < mw - 1; x++) {
      if (!reach[y][x]) map[y][x] = 1;
      else if (Math.abs(x - spawn.x) <= 5 && Math.abs(y - spawn.y) <= 2) continue;
      else if (Math.abs(x - bossPos.x) + Math.abs(y - bossPos.y) > 3) free.push({ x: x, y: y });
    }
    var w = { zone: z, map: map, mw: mw, mh: mh, free: free, spawn: spawn, portal: portal, npcs: [], nodes: [], foes: [], chests: [],
      boss: { x: bossPos.x, y: bossPos.y, dead: 0 }, mini: makeMini(map, mw, mh, z.theme) };
    if (z.npc) w.npcs.push({ id: z.npc, x: npcPos.x, y: npcPos.y });
    var rc = rng(hashStr(z.id + ":chests"));
    var guard = 0;
    while (w.chests.length < 3 && guard++ < 200) {
      var p = free[Math.floor(rc() * free.length)];
      if (Math.abs(p.x - spawn.x) + Math.abs(p.y - spawn.y) < 10) continue;
      if (w.chests.some(function (c) { return c.x === p.x && c.y === p.y; })) continue;
      w.chests.push({ x: p.x, y: p.y, id: z.id + ":" + w.chests.length });
    }
    var i;
    for (i = 0; i < 14; i++) w.nodes.push(placeNode(w, { gone: 0 }));
    for (i = 0; i < 8; i++) w.foes.push(placeFoe(w, { dead: 0, next: now() + rnd(300, 900) }));
    return w;
  }

  function chestOpen(c) { return !!s.story.chests[c.id]; }

  function occupied(w, x, y) {
    if (x === hero.x && y === hero.y) return true;
    if (x === w.portal.x && y === w.portal.y) return true;
    if (w.boss && x === w.boss.x && y === w.boss.y) return true;
    return w.npcs.some(function (n) { return n.x === x && n.y === y; }) ||
      w.chests.some(function (c) { return c.x === x && c.y === y; }) ||
      w.nodes.some(function (n) { return !n.gone && n.x === x && n.y === y; }) ||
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

  function canEnter(z) { return s.level >= z.level && s.story.ch >= z.gate; }
  function lockReason(z) {
    if (s.story.ch < z.gate) return "Story: finish \"" + CHAPTERS[z.gate - 1].title + "\"";
    if (s.level < z.level) return "Needs level " + z.level;
    return "";
  }

  function enterZone(id, silent) {
    s.zone = id;
    world = buildWorld(zone());
    hero.x = world.spawn.x; hero.y = world.spawn.y;
    banner = { text: zone().name, t0: now() };
    if (!silent) log("You swim into the " + zone().name + ".", "info");
    save();
  }

  /* ---------- story and dialogue ---------- */
  var dialog = null;

  function zoneById(id) { return ZONES.find(function (z) { return z.id === id; }); }
  function curChapter() { return CHAPTERS[s.story.ch] || null; }

  function startDialog(speaker, lines, done) {
    menuOpen = false;
    dialog = { speaker: speaker, lines: lines, i: 0, done: done || null };
    keys = {}; taps = {};
    render();
  }
  function advanceDialog() {
    if (!dialog) return;
    dialog.i++;
    var finished = false;
    if (dialog.i >= dialog.lines.length) {
      var d = dialog.done;
      dialog = null;
      finished = true;
      if (d) d();
    }
    render();
    if (finished && !dialog) $("ff").focus({ preventScroll: true });
  }

  function goalMet(ch) {
    var g = ch.goal;
    if (g.type === "collect") return Object.keys(g.items).every(function (k) { return (s.inv[k] || 0) >= g.items[k]; });
    if (g.type === "boss") return s.story.prog >= 1;
    return s.story.prog >= g.n;
  }
  function goalProgress(ch) {
    var g = ch.goal;
    if (g.type === "collect") return Object.keys(g.items).map(function (k) { return itemName(k) + " " + Math.min(s.inv[k] || 0, g.items[k]) + "/" + g.items[k]; }).join(", ");
    if (g.type === "boss") return s.story.prog >= 1 ? "done" : "0/1";
    return Math.min(s.story.prog, g.n) + "/" + g.n;
  }

  function questLine() {
    var ch = curChapter();
    if (!ch) return "The tide is restored. Explore, rebirth, grow.";
    var label = "Ch." + (s.story.ch + 1) + " " + ch.title + ": ";
    if (s.story.state === "new") return label + "talk to " + NPCS[ch.giver].name + " in " + zoneById(ch.zone).name;
    if (goalMet(ch)) return label + "return to " + NPCS[ch.giver].name;
    return label + ch.goal.text + " (" + goalProgress(ch) + ")";
  }

  function storyKill(isBoss) {
    var ch = curChapter();
    if (!ch || s.story.state !== "active" || goalMet(ch)) return;
    var g = ch.goal;
    if (g.type === "boss" && isBoss && g.zone === zone().id) s.story.prog = 1;
    else if (g.type === "kill" && g.zone === zone().id) s.story.prog++;
    else return;
    if (goalMet(ch)) log("Objective complete! Return to " + NPCS[ch.giver].name + ".", "info");
  }

  function finishChapter(ch) {
    if (ch.goal.type === "collect") Object.keys(ch.goal.items).forEach(function (k) { s.inv[k] -= ch.goal.items[k]; });
    var parts = [];
    if (ch.reward.gold) { s.gold += ch.reward.gold; parts.push(ch.reward.gold + " pearls"); }
    Object.keys(ch.reward.items).forEach(function (k) { add(k, ch.reward.items[k]); parts.push(ch.reward.items[k] + " " + itemName(k)); });
    log("Chapter complete: " + ch.title + "!" + (parts.length ? " Received " + parts.join(", ") + "." : ""), "info");
    var joined = ch.recruit && s.party.indexOf(ch.recruit) < 0 ? ch.recruit : null;
    if (joined) {
      recruit(joined);
      log(COMPANIONS[joined].name + " joined your party!", "info");
    }
    s.story.ch++;
    s.story.state = "new";
    s.story.prog = 0;
    if (s.story.ch >= CHAPTERS.length) s.story.ended = true;
    SFX.level();
    checkAchievements();
    save();
    if (joined) startDialog(COMPANIONS[joined].name, COMPANIONS[joined].join);
  }

  function talkNpc(npc) {
    var def = NPCS[npc.id];
    var ch = curChapter();
    if (ch && ch.giver === npc.id && ch.zone === zone().id) {
      if (s.story.state === "new") {
        startDialog(def.name, ch.intro, function () {
          s.story.state = "active";
          s.story.prog = 0;
          log("New chapter: " + ch.title + ".", "info");
          save();
        });
      } else if (goalMet(ch)) startDialog(def.name, ch.outro, function () { finishChapter(ch); });
      else startDialog(def.name, ch.waiting);
      return;
    }
    if (npc.id === "board") startDialog(def.name, ["Requests from the villagers are pinned here."], function () { openMenu("board"); });
    else if (npc.id === "shop") startDialog(def.name, ["Welcome to the Hollow's finest stall. Sell me your spoils, or buy a tonic."], function () { openMenu("shop"); });
    else if (npc.id === "inn") {
      startDialog(def.name, ["Rest, little forger. It is on the house."], function () {
        healParty(true);
        log("You rest at the inn and feel renewed.", "good");
        SFX.level();
        save();
      });
    } else if (npc.id === "bard") startDialog(def.name, BARD_LINES[Math.min(s.story.ch, BARD_LINES.length - 1)]);
    else startDialog(def.name, ["Thank you again, forger. The sea remembers what you did."]);
  }

  function openChest(c) {
    var z = zone();
    var g = rnd(10, 25) * Math.max(1, z.level);
    var item = z.gather[rnd(0, z.gather.length - 1)];
    var n = rnd(2, 4);
    s.story.chests[c.id] = 1;
    s.gold += g;
    add(item, n);
    var extra = "";
    if (Math.random() < 0.5) { add("potion", 1); extra = " and a Tide tonic"; }
    log("Treasure! " + g + " pearls, " + n + " " + itemName(item) + extra + ".", "good");
    worldFx("🎁 +" + g, "#fde68a", c.x, c.y);
    SFX.win();
    checkAchievements();
    save();
    render();
  }

  function startIntro() {
    if (s.story.intro) return;
    s.story.intro = true;
    save();
    startDialog("", INTRO_LINES);
  }

  function sellItem(k, n) {
    n = Math.min(n, s.inv[k] || 0);
    if (!n || !SELL[k]) return;
    s.inv[k] -= n;
    s.gold += n * SELL[k];
    log("Sold " + n + " " + itemName(k) + " for " + n * SELL[k] + " pearls.", "good");
    SFX.gather();
    checkAchievements();
    save();
    render();
  }
  function buyItem(id) {
    if (s.gold < BUY[id]) return;
    s.gold -= BUY[id];
    add(id, 1);
    log("Bought a " + recipe(id).name + ".", "good");
    SFX.craft();
    save();
    render();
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
      healParty(false);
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
    if (nx < 0 || ny < 0 || nx >= world.mw || ny >= world.mh || world.map[ny][nx] === 1) return;
    var t = now();
    var npc = world.npcs.find(function (n) { return n.x === nx && n.y === ny; });
    if (npc) { talkNpc(npc); return; }
    var chest = world.chests.find(function (c) { return c.x === nx && c.y === ny; });
    if (chest) { if (!chestOpen(chest)) openChest(chest); return; }
    if (world.boss && world.boss.x === nx && world.boss.y === ny && !world.boss.dead) { startBattle(world.boss, true); return; }
    var foe = world.foes.find(function (f) { return !f.dead && f.x === nx && f.y === ny; });
    if (foe) { startBattle(foe, false); return; }
    hero.x = nx; hero.y = ny;
    renderGameStatus();
    var node = world.nodes.find(function (n) { return !n.gone && n.x === nx && n.y === ny; });
    if (node) gatherNode(node); else SFX.step();
    if (nx === world.portal.x && ny === world.portal.y) { openMenu("travel"); return; }
    var near = world.foes.find(function (f) { return !f.dead && Math.abs(f.x - nx) + Math.abs(f.y - ny) === 1; });
    if (near && t > grace) { startBattle(near, false); return; }
    var zf = world.zone.foes;
    if (!world.zone.town && zf && zf.length && ++stepsSince >= 8 && t > grace && Math.random() < (isNight() ? 0.08 : 0.04)) {
      stepsSince = 0;
      log("Ambush!", "bad");
      startBattle({ def: zf[rnd(0, zf.length - 1)] }, false);
    }
  }

  function updateWorld(t) {
    if (dialog) { taps = {}; return; }
    var tapped = taps.up || taps.down || taps.left || taps.right;
    var dx = (keys.right || taps.right ? 1 : 0) - (keys.left || taps.left ? 1 : 0);
    var dy = (keys.down || taps.down ? 1 : 0) - (keys.up || taps.up ? 1 : 0);
    taps = {};
    if ((dx || dy) && (tapped || t - lastMove >= MOVE_MS)) {
      lastMove = t;
      if (dx && dy) { if (Math.random() < 0.5) dy = 0; else dx = 0; }
      tryMove(dx, dy);
      if (mode !== "world" || menuOpen || dialog) return;
    }
    world.nodes.forEach(function (n) { if (n.gone && t > n.gone) placeNode(world, n); });
    if (world.boss && world.boss.dead && t > world.boss.dead) world.boss.dead = 0;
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
    if (mode === "world" && t - lastRegen > 4000 && members().some(function (id) { return mHp(id) < mMaxHp(id); })) {
      lastRegen = t;
      members().forEach(function (id) { if (mHp(id) < mMaxHp(id)) setHp(id, mHp(id) + 1); });
      save();
      renderHud();
    }
  }

  /* ---------- battle ---------- */
  function partyPos(i) { return { x: 270 + i * 44, y: 130 + (i % 2) * 20 }; }
  function partyIdx(id) { return members().indexOf(id); }
  function liveMembers() { return members().filter(function (id) { return mHp(id) > 0; }); }
  function curActor() { return battle && battle.ready; }
  function elemOf(id) { var w = id === "hero" ? gear("weapon") : null; return w && w.el || null; }
  function enemyHas(st) { return enemy && enemy.status[st] > 0; }
  var SPEED = { hero: 1, mossback: 0.7, nerissa: 0.9, lamplighter: 0.85 };

  function startBattle(ref, isBoss) {
    var def = isBoss ? zone().boss : ref.def;
    var max = Math.round(def.hp * (1 + 0.5 * s.party.length) * ngMult());
    var fx0 = FOE_FX[def.name] || {};
    enemy = { def: def, hp: max, max: max, boss: isBoss, ref: ref, weak: fx0.weak || null, inflict: fx0.inflict || null, am: ngMult() * (isNight() ? 1.2 : 1), status: { poison: 0, stun: 0 } };
    mode = "battle";
    recordBest(def.name, false);
    battle = { cmd: 0, sub: null, busy: false, over: false, hitT: 0, hurtT: 0, hurtId: "hero", started: now(), last: now(),
      ready: null, gauge: { foe: 20 }, pois: {}, guard: false, summoned: false };
    members().forEach(function (id) { battle.gauge[id] = rnd(10, 45); });
    menuOpen = false;
    keys = {};
    log((isBoss ? "Boss! " : "") + "A " + def.name + " attacks!" + (enemy.weak ? " (Weak to " + ELEM[enemy.weak] + ")" : ""), "bad");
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
    s.party.forEach(function (id) {
      if (mHp(id) <= 0) setHp(id, Math.ceil(mMaxHp(id) / 4));
      if (result === "won") s.pstate[id].sp = Math.min(mMaxSp(id), mSp(id) + 3);
    });
    if (result === "ko") { hero.x = world.spawn.x; hero.y = world.spawn.y; s.limit = 0; }
    grace = now() + 3000;
    enemy = null;
    battle = null;
    mode = "world";
    save();
    render();
  }

  function release(b, ms) {
    setTimeout(function () { if (battle === b && !b.over) { b.busy = false; render(); } }, ms || 500);
  }

  function addLimit(n) { s.limit = Math.min(100, (s.limit || 0) + n); }

  function tickBattle(t) {
    var b = battle;
    var dt = Math.min(100, t - b.last);
    b.last = t;
    if (b.over || b.busy || b.ready || dialog) return;
    var rates = { foe: (enemy.boss ? 0.8 : 0.9) + 0.12 * s.party.length };
    liveMembers().forEach(function (id) { rates[id] = SPEED[id] || 0.8; });
    Object.keys(rates).forEach(function (k) { b.gauge[k] = Math.min(100, b.gauge[k] + rates[k] * dt * 0.03); });
    var best = null;
    Object.keys(rates).forEach(function (k) { if (b.gauge[k] >= 100 && (!best || b.gauge[k] > b.gauge[best])) best = k; });
    if (!best) return;
    b.gauge[best] = 0;
    if (best === "foe") { enemyAct(); return; }
    var p = b.pois[best];
    if (p > 0) {
      var d = Math.min(mHp(best) - 1, 3 + Math.floor(s.level / 2));
      b.pois[best]--;
      if (d > 0) { setHp(best, mHp(best) - d); var pp = partyPos(partyIdx(best)); addFx("-" + d, "#a78bfa", pp.x, pp.y, "screen"); log(mInfo(best).name + " suffers poison for " + d + ".", "bad"); }
    }
    b.ready = best;
    b.sub = null;
    b.cmd = 0;
    render();
  }

  function nextActor() {
    var b = battle;
    b.gauge[b.ready] = 0;
    b.ready = null;
    b.sub = null;
    b.cmd = 0;
    b.busy = true;
    save();
    render();
    release(b, 450);
  }

  function hitEnemy(id, base, el, verb, status) {
    var weak = el && enemy.weak === el;
    var dmg = Math.max(1, Math.floor(base * (weak ? 1.5 : 1)) + rnd(-2, 2));
    enemy.hp -= dmg;
    battle.hitT = now();
    log(mInfo(id).name + " " + verb + " the " + enemy.def.name + " for " + dmg + (weak ? ". Weak point!" : "."));
    addFx((weak ? "WEAK " : "") + "-" + dmg, weak ? "#fb923c" : "#fde68a", 130, 110, "screen");
    SFX.hit();
    addLimit(4);
    if (enemy.hp > 0 && status && Math.random() < status.p) {
      enemy.status[status.k] = status.n;
      log("The " + enemy.def.name + " is " + (status.k === "stun" ? "stunned" : "poisoned") + "!", "info");
    }
    if (enemy.hp > 0) { nextActor(); return; }
    defeatEnemy();
  }

  function defeatEnemy() {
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
    recordBest(f.name, true);
    sideKill(f.name);
    if (enemy.boss) {
      s.stats.bosses++;
      var zid = zone().id;
      if (s.stats.bossIds.indexOf(zid) < 0) s.stats.bossIds.push(zid);
    }
    storyKill(enemy.boss);
    SFX.win();
    gainXp(isNight() ? Math.ceil(f.xp * 1.25) : f.xp);
    battle.over = true;
    battle.ready = null;
    checkAchievements();
    save();
    render();
    setTimeout(function () { endBattle("won"); }, 1300);
  }

  function attack() {
    if (!enemy || battle.busy || battle.over || !battle.ready) return;
    battle.busy = true;
    var id = curActor();
    var w = id === "hero" ? gear("weapon") : null;
    hitEnemy(id, mAtk(id), elemOf(id), "hits", w && w.poison ? { k: "poison", p: w.poison, n: 3 } : null);
  }

  function useSkill() {
    if (!enemy || battle.busy || battle.over || !battle.ready) return;
    var id = curActor();
    var sk = id !== "hero" && COMPANIONS[id].skill;
    if (!sk || mSp(id) < sk.cost) return;
    battle.busy = true;
    s.pstate[id].sp = mSp(id) - sk.cost;
    if (sk.kind === "strike") {
      hitEnemy(id, Math.floor(mAtk(id) * sk.mult), sk.el, "unleashes " + sk.name + " on", { k: "stun", p: 0.35, n: 1 });
    } else if (sk.kind === "heal") {
      var amt = 15 + s.level * 3;
      liveMembers().forEach(function (m) {
        setHp(m, mHp(m) + amt);
        delete battle.pois[m];
        var p = partyPos(partyIdx(m));
        addFx("+" + amt, "#34d399", p.x, p.y, "screen");
      });
      log(mInfo(id).name + " sings " + sk.name + ". The party recovers " + amt + " HP and shakes off poison.", "good");
      SFX.craft();
      nextActor();
    } else {
      battle.guard = true;
      log(mInfo(id).name + " raises " + sk.name + ". The party braces.", "info");
      SFX.craft();
      nextActor();
    }
  }

  function summonLevelUp(name) {
    var c = s.tamed[name];
    c.use++;
    if (c.lv < 5 && c.use >= c.lv * 3) { c.lv++; c.use = 0; log(name + " grew to level " + c.lv + "!", "info"); }
  }

  function useSummon() {
    if (!enemy || battle.busy || battle.over || curActor() !== "hero" || battle.summoned || !s.summon || !s.tamed[s.summon]) return;
    battle.busy = true;
    battle.summoned = true;
    var name = s.summon, c = s.tamed[name];
    var st = c.lv >= 3 ? { k: "stun", p: 0.3, n: 1 } : null;
    addFx(speciesByName(name).icon, "#fff", 400, 100, "screen");
    summonLevelUp(name);
    hitEnemy("hero", Math.floor(mAtk("hero") * creatureMult(c)), (FOE_FX[name] || {}).weak || null, "calls " + name + " to strike", st);
  }

  function useNet() {
    if (!enemy || battle.busy || battle.over || curActor() !== "hero" || (s.inv.net || 0) < 1) return;
    if (enemy.boss) { log("Bosses cannot be netted.", "info"); return; }
    battle.busy = true;
    s.inv.net--;
    var chance = clamp(0.2 + 0.6 * (1 - enemy.hp / enemy.max) + (enemy.status.stun > 0 ? 0.2 : 0), 0.05, 0.95);
    if (Math.random() >= chance) {
      log("The " + enemy.def.name + " slips out of the net!", "bad");
      SFX.hurt();
      nextActor();
      return;
    }
    var name = enemy.def.name;
    var fresh = !s.tamed[name];
    if (fresh) s.tamed[name] = { lv: 1, use: 0 };
    else summonLevelUp(name);
    if (!s.summon) s.summon = name;
    log((fresh ? "Captured the " + name + "! It is now a summon." : "Caught another " + name + ", and it grows stronger."), "good");
    SFX.win();
    s.stats.kills++;
    recordBest(name, true);
    sideKill(name);
    storyKill(false);
    battle.over = true;
    battle.ready = null;
    checkAchievements();
    save();
    render();
    setTimeout(function () { endBattle("won"); }, 1100);
  }

  function useLimit() {
    if (!enemy || battle.busy || battle.over || curActor() !== "hero" || s.limit < 100) return;
    battle.busy = true;
    s.limit = 0;
    var heal = Math.ceil(maxHp() * 0.2);
    liveMembers().forEach(function (m) { setHp(m, mHp(m) + Math.ceil(mMaxHp(m) * 0.2)); });
    log("LIMIT BREAK! Maelstrom surges and the party recovers.", "info");
    addFx("MAELSTROM", "#fde68a", W / 2, 90, "screen");
    SFX.level();
    hitEnemy("hero", mAtk("hero") * 4, null, "unleashes Maelstrom on", { k: "stun", p: 1, n: 1 });
  }

  function enemyAct() {
    var b = battle;
    b.busy = true;
    if (enemy.status.poison > 0) {
      enemy.status.poison--;
      var pd = Math.max(2, Math.floor(enemy.max * 0.06));
      enemy.hp -= pd;
      addFx("-" + pd, "#a78bfa", 130, 130, "screen");
      log("The " + enemy.def.name + " suffers poison for " + pd + ".", "info");
      if (enemy.hp <= 0) { defeatEnemy(); return; }
    }
    if (enemy.status.stun > 0) {
      enemy.status.stun--;
      log("The " + enemy.def.name + " is stunned and loses its turn.", "info");
      save();
      render();
      release(b, 600);
      return;
    }
    var live = liveMembers();
    var id = live[rnd(0, live.length - 1)];
    var hit = Math.max(1, Math.round(enemy.def.atk * enemy.am) + rnd(-2, 2) - mDef(id));
    if (b.guard) hit = Math.max(1, Math.ceil(hit / 2));
    b.guard = false;
    setHp(id, mHp(id) - hit);
    b.hurtT = now();
    b.hurtId = id;
    log("The " + enemy.def.name + " hits " + (id === "hero" ? "you" : mInfo(id).name) + " for " + hit + ".", "bad");
    var p = partyPos(partyIdx(id));
    addFx("-" + hit, "#f87171", p.x, p.y, "screen");
    SFX.hurt();
    addLimit(8);
    if (enemy.inflict && mHp(id) > 0 && !b.pois[id] && Math.random() < 0.35) {
      b.pois[id] = 3;
      log(mInfo(id).name + " is poisoned!", "bad");
    }
    if (id !== "hero" && mHp(id) <= 0) log(mInfo(id).name + " is down!", "bad");
    if (s.hp <= 0) {
      var lost = Math.floor(s.gold / 4);
      s.gold -= lost;
      s.hp = Math.ceil(maxHp() / 2);
      s.party.forEach(function (m) { setHp(m, Math.max(mHp(m), Math.ceil(mMaxHp(m) / 2))); });
      b.over = true;
      log("You were knocked out and washed ashore" + (lost ? ", losing " + lost + " pearls" : "") + ".", "bad");
      save();
      render();
      setTimeout(function () { endBattle("ko"); }, 1500);
      return;
    }
    save();
    render();
    release(b, 600);
  }

  function flee() {
    if (!enemy || battle.busy || battle.over || !battle.ready) return;
    battle.busy = true;
    if (Math.random() < (enemy.boss ? 0.35 : 0.6)) {
      log("The party escaped into the current.", "info");
      battle.over = true;
      battle.ready = null;
      render();
      setTimeout(function () { endBattle("fled"); }, 700);
    } else {
      var id = curActor();
      var hit = Math.max(1, Math.round(enemy.def.atk * enemy.am) - mDef(id));
      setHp(id, Math.max(1, mHp(id) - hit));
      log("Failed to flee! " + mInfo(id).name + " took " + hit + ".", "bad");
      var p = partyPos(partyIdx(id));
      addFx("-" + hit, "#f87171", p.x, p.y, "screen");
      SFX.hurt();
      nextActor();
    }
  }

  function useConsumable(itemId, who) {
    var r = recipe(itemId);
    who = enemy ? curActor() : (who || "hero");
    if (!who || !r || (s.inv[itemId] || 0) < 1 || mHp(who) <= 0 || mHp(who) >= mMaxHp(who)) return;
    if (enemy && (battle.busy || battle.over)) return;
    s.inv[itemId]--;
    var before = mHp(who);
    setHp(who, before + r.heal);
    var gained = mHp(who) - before;
    log((who === "hero" ? "You drink" : mInfo(who).name + " drinks") + " a " + r.name + ".", "good");
    SFX.craft();
    if (enemy) {
      var p = partyPos(partyIdx(who));
      addFx("+" + gained, "#34d399", p.x, p.y, "screen");
      nextActor();
      return;
    }
    if (who === "hero") worldFx("+" + gained, "#34d399", hero.x, hero.y);
    save();
    render();
  }

  function battleOptions() {
    if (!battle) return [];
    var id = curActor();
    if (!id) return [{ label: battle.over ? "…" : "Waiting…", fn: function () {}, disabled: true }];
    if (battle.sub === "items") {
      var list = RECIPES.filter(function (r) { return r.heal && (s.inv[r.id] || 0) > 0; }).map(function (r) {
        return { label: ITEMS[r.id][0] + " " + r.name + " ×" + s.inv[r.id], fn: function () { useConsumable(r.id); }, disabled: mHp(id) >= mMaxHp(id) };
      });
      list.push({ label: "Back", fn: function () { battle.sub = null; battle.cmd = 0; render(); }, back: true });
      return list;
    }
    var opts = [{ label: "Fight", fn: attack }];
    if (id === "hero" && s.limit >= 100) opts.push({ label: "★ Maelstrom (LIMIT)", fn: useLimit });
    if (id && id !== "hero") {
      var sk = COMPANIONS[id].skill;
      opts.push({ label: sk.name + " (" + sk.cost + " SP)", fn: useSkill, disabled: mSp(id) < sk.cost });
    }
    if (id === "hero" && s.summon && s.tamed[s.summon] && !battle.summoned) opts.push({ label: "Summon: " + speciesByName(s.summon).icon + " " + s.summon, fn: useSummon });
    if (id === "hero" && (s.inv.net || 0) > 0 && !enemy.boss) opts.push({ label: "🕸️ Net ×" + s.inv.net + " (" + Math.round(100 * clamp(0.2 + 0.6 * (1 - enemy.hp / enemy.max) + (enemy.status.stun > 0 ? 0.2 : 0), 0.05, 0.95)) + "%)", fn: useNet });
    opts.push({ label: "Item", fn: function () { battle.sub = "items"; battle.cmd = 0; render(); } });
    opts.push({ label: "Run", fn: flee });
    return opts;
  }

  /* ---------- crafting and menu actions ---------- */
  function canCraft(r) {
    if (r.kind !== "consumable") {
      var cur = gear(r.kind);
      if (cur && power(r) <= power(cur, r.kind)) return false;
    }
    return Object.keys(r.cost).every(function (k) { return (s.inv[k] || 0) >= r.cost[k]; });
  }

  function craft(id) {
    var r = recipe(id);
    if (!r || !canCraft(r)) return;
    Object.keys(r.cost).forEach(function (k) { s.inv[k] -= r.cost[k]; });
    if (r.kind === "consumable") add(r.id, 1);
    else {
      s[r.kind] = r.id;
      s.up[r.kind] = 0;
      s.hp = Math.min(s.hp, maxHp());
    }
    s.stats.crafted++;
    log("Crafted " + r.name + ".", "good");
    SFX.craft();
    checkAchievements();
    save();
    render();
  }

  function upgradeCost(slot) {
    var n = upLv(slot);
    var mat = UP_MATS[slot][n < 2 ? 0 : n < 4 ? 1 : 2];
    var cost = {};
    cost[mat] = 2 + n;
    return { gold: 40 * (n + 1) * (n + 1), items: cost };
  }
  function canUpgrade(slot) {
    if (!s[slot] || upLv(slot) >= UP_MAX || enemy) return false;
    var c = upgradeCost(slot);
    return s.gold >= c.gold && Object.keys(c.items).every(function (k) { return (s.inv[k] || 0) >= c.items[k]; });
  }
  function upgrade(slot) {
    if (!canUpgrade(slot)) return;
    var c = upgradeCost(slot);
    s.gold -= c.gold;
    Object.keys(c.items).forEach(function (k) { s.inv[k] -= c.items[k]; });
    s.up[slot]++;
    s.stats.crafted++;
    log(gear(slot).name + " tempered to +" + s.up[slot] + ".", "good");
    SFX.craft();
    checkAchievements();
    save();
    render();
  }
  function gearLabel(slot) { return gear(slot) ? gear(slot).name + (upLv(slot) ? " +" + upLv(slot) : "") : "none"; }

  function rebirthShards() { return 1 + Math.floor((s.level - REBIRTH_LEVEL) / 5); }

  function rebirth() {
    if (s.level < REBIRTH_LEVEL || enemy) return;
    var gain = rebirthShards();
    if (!window.confirm("Rebirth? You reset level, gear, items and pearls, and gain " + gain +
      " Tide shard" + (gain > 1 ? "s" : "") + " (+" + gain * 10 + "% attack and XP forever).")) return;
    var story = Object.assign({}, s.story, { chests: {} });
    var keep = { shards: s.shards + gain, ach: s.ach, mute: s.mute, stats: s.stats, story: story, party: s.party, pstate: s.pstate, tamed: s.tamed, summon: s.summon, best: s.best, ng: s.ng };
    keep.stats.bestLevel = Math.max(keep.stats.bestLevel, s.level);
    s = Object.assign(fresh(), keep);
    healParty(true);
    log("You are reborn with " + s.shards + " Tide shard" + (s.shards > 1 ? "s" : "") + ".", "info");
    checkAchievements();
    enterZone("hollow", true);
    render();
  }

  function travel(id) {
    var z = ZONES.find(function (q) { return q.id === id; });
    if (!z || !canEnter(z) || enemy) return;
    $("ff").focus({ preventScroll: true });
    menuOpen = false;
    enterZone(id);
    render();
  }

  function offlineProgress() {
    var minutes = Math.min((now() - s.last) / 60000, OFFLINE_CAP_MINUTES);
    if (!(minutes >= OFFLINE_MIN_MINUTES)) return;
    var z = zone().town ? zoneById("shallows") : zone();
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
  function closeMenu() { menuOpen = false; render(); $("ff").focus({ preventScroll: true }); }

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
    body.appendChild(el("h3", "", "Temper equipment"));
    var up = el("ul", "ff-list ff-recipes");
    SLOTS.forEach(function (sl) {
      var slot = sl[0];
      var li = el("li");
      li.appendChild(el("strong", "", sl[1] + ": " + gearLabel(slot)));
      if (!s[slot]) li.appendChild(el("span", "dim", "Craft one below first."));
      else if (upLv(slot) >= UP_MAX) li.appendChild(el("span", "dim", "Fully tempered."));
      else {
        var c = upgradeCost(slot);
        var cost = el("span", "dim", "Needs: ");
        cost.appendChild(el("span", s.gold < c.gold ? "short" : "", c.gold + " pearls"));
        Object.keys(c.items).forEach(function (k) {
          var have = s.inv[k] || 0;
          cost.appendChild(document.createTextNode(", "));
          cost.appendChild(el("span", have < c.items[k] ? "short" : "", ITEMS[k][0] + " " + itemName(k) + " " + have + "/" + c.items[k]));
        });
        li.appendChild(cost);
        li.appendChild(button("Temper +" + (upLv(slot) + 1), "ff-btn", function () { upgrade(slot); }, !canUpgrade(slot)));
      }
      up.appendChild(li);
    });
    body.appendChild(up);
    body.appendChild(el("h3", "", "Craft"));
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
      li.appendChild(button("Craft", "ff-btn", function () { craft(r.id); }, !canCraft(r) || r.kind !== "consumable" && s[r.kind] === r.id));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabStatus(body) {
    var dl = el("dl", "ff-stats");
    [["Level", s.level], ["Attack", atk()], ["Defense", def()], ["Pearls", s.gold], ["Tide shards", s.shards], ["Time", isNight() ? "Night" : "Day"], ["New Game+", s.ng || 0],
      ["Weapon", gearLabel("weapon")], ["Armor", gearLabel("armor")], ["Charm", gearLabel("charm")]].forEach(function (p) {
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

  function tabParty(body) {
    members().forEach(function (id) {
      var m = mInfo(id);
      var card = el("div", "ff-member");
      card.appendChild(el("strong", "", m.icon + " " + m.name + " · " + m.cls + " · Lv " + s.level));
      card.appendChild(el("p", "", "HP " + mHp(id) + "/" + mMaxHp(id) + (id === "hero" ? "" : " · SP " + mSp(id) + "/" + mMaxSp(id)) +
        " · ATK " + mAtk(id) + " · DEF " + mDef(id)));
      if (id !== "hero") card.appendChild(el("p", "", "Skill: " + m.skill.name + " (" + m.skill.cost + " SP). " + m.skill.desc));
      var tonic = RECIPES.find(function (r) { return r.heal && (s.inv[r.id] || 0) > 0; });
      if (tonic) card.appendChild(button("Use " + tonic.name, "ff-btn", function () { useConsumable(tonic.id, id); }, mHp(id) >= mMaxHp(id)));
      body.appendChild(card);
    });
    Object.keys(COMPANIONS).filter(function (id) { return s.party.indexOf(id) < 0; }).forEach(function (id) {
      var ch = CHAPTERS.find(function (c) { return c.recruit === id; });
      body.appendChild(el("div", "ff-member locked", "🔒 " + COMPANIONS[id].cls + " joins after: " + ch.title));
    });
  }

  function tabCreatures(body) {
    body.appendChild(el("p", "dim", "Capture weakened foes with a Coral net. Each species adds +1% attack and XP. Your active summon strikes once per battle."));
    var list = el("ul", "ff-list");
    species().forEach(function (f) {
      var c = s.tamed[f.name];
      var li = el("li");
      if (!c) { li.appendChild(el("span", "dim", "❔ ???")); list.appendChild(li); return; }
      var el0 = FOE_FX[f.name] && FOE_FX[f.name].weak;
      li.appendChild(el("span", "", f.icon + " " + f.name + " Lv " + c.lv + " · " + (el0 ? ELEM[el0] : "Neutral") + " · " + Math.round(creatureMult(c) * 100) + "% power"));
      li.appendChild(s.summon === f.name ? el("span", "dim", "Active") : button("Set active", "ff-btn", function () { s.summon = f.name; save(); render(); }));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabBoard(body) {
    var inTown = zone().id === "hollow";
    body.appendChild(el("p", "dim", inTown ? "Accept up to " + SIDE_MAX_ACTIVE + " requests. Turn them in here when done." : "Return to Anemone Hollow to accept or turn in requests."));
    body.appendChild(el("h3", "", "Active (" + Object.keys(s.side.active).length + "/" + SIDE_MAX_ACTIVE + ")"));
    var al = el("ul", "ff-list ff-quests ff-board-quests");
    var ids = Object.keys(s.side.active);
    if (!ids.length) al.appendChild(el("li", "empty", "None."));
    ids.forEach(function (id) {
      var q = sideById(id);
      if (!q) return;
      var li = el("li");
      li.appendChild(el("strong", "", q.title + " " + sideProgress(q) + "/" + q.n));
      li.appendChild(el("span", "dim", q.gold + " pearls + " + Object.keys(q.items).map(function (k) { return q.items[k] + " " + itemName(k); }).join(", ")));
      li.appendChild(button("Turn in", "ff-btn", function () { sideTurnIn(id); }, !inTown || !sideReady(q)));
      al.appendChild(li);
    });
    body.appendChild(al);
    body.appendChild(el("h3", "", "Available"));
    var list = el("ul", "ff-list ff-quests ff-board-quests");
    var avail = sideQuests().filter(function (q) { return !s.side.done[q.id] && s.side.active[q.id] === undefined; });
    avail.forEach(function (q) {
      var li = el("li", s.level < q.level ? "locked" : "");
      li.appendChild(el("strong", "", q.title + " (" + (q.kind === "kill" ? "defeat " + q.n : "bring " + q.n + " " + itemName(q.target)) + ")"));
      li.appendChild(el("span", "dim", s.level < q.level ? "Requires level " + q.level : q.gold + " pearls + " + Object.keys(q.items).map(function (k) { return q.items[k] + " " + itemName(k); }).join(", ")));
      li.appendChild(button("Accept", "ff-btn", function () { sideAccept(q.id); }, !inTown || s.level < q.level || ids.length >= SIDE_MAX_ACTIVE));
      list.appendChild(li);
    });
    if (!avail.length) list.appendChild(el("li", "empty", "No more requests. Check back after a rebirth."));
    body.appendChild(list);
  }

  function tabBestiary(body) {
    var all = bestiaryList();
    var seen = all.filter(function (f) { return f.name in s.best; }).length;
    body.appendChild(el("p", "dim", "Recorded " + seen + "/" + all.length + ". Defeat foes to learn weaknesses (3) and drops (5)."));
    var list = el("ul", "ff-list");
    all.forEach(function (f) {
      var li = el("li");
      if (!(f.name in s.best)) { li.appendChild(el("span", "dim", "❔ ???")); list.appendChild(li); return; }
      var k = s.best[f.name];
      var fx0 = FOE_FX[f.name] || {};
      li.appendChild(el("strong", "", f.icon + " " + f.name + (f.isBoss ? " ★" : "") + " · defeated " + k));
      li.appendChild(el("span", "dim", "HP " + f.hp + " · ATK " + f.atk + " · " + (k >= 3 ? "Weak: " + (fx0.weak ? ELEM[fx0.weak] : "none") : "Weakness unknown") +
        " · " + (k >= 5 ? "Drops: " + Object.keys(f.drops).map(itemName).join(", ") : "Drops unknown")));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  function tabQuests(body) {
    body.appendChild(el("h3", "", "Story"));
    var sl = el("ul", "ff-list ff-quests");
    CHAPTERS.forEach(function (c, i) {
      var done = i < s.story.ch;
      var li = el("li", done ? "done" : "");
      li.appendChild(el("strong", "", (done ? "✅ " : i === s.story.ch ? "➡️ " : "▫️ ") + "Ch." + (i + 1) + " " + (done || i === s.story.ch ? c.title : "???")));
      if (i === s.story.ch) li.appendChild(el("span", "dim", questLine()));
      sl.appendChild(li);
    });
    body.appendChild(sl);
    body.appendChild(el("h3", "", "Achievements"));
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
      var locked = !canEnter(z);
      li.appendChild(el("span", "", (locked ? "🔒 " : "") + z.name + " (Lv " + z.level + ")" + (z.id === s.zone ? " · here" : "") + (locked ? " — " + lockReason(z) : "")));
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
        enterZone("hollow", true);
        render();
        startIntro();
      }
    }));
    if (s.story.ended) {
      body.appendChild(document.createTextNode(" "));
      body.appendChild(button("New Game+" + (s.ng ? " (" + s.ng + ")" : ""), "ff-btn", newGamePlus, !!enemy));
    }
    body.appendChild(el("h3", "", "Save slots"));
    var sl = el("ul", "ff-list");
    for (var i = 1; i <= SLOT_COUNT; i++) (function (n) {
      var d = slotInfo(n);
      var li = el("li");
      li.appendChild(el("span", "", "Slot " + n + " — " + (d ? "Level " + d.level + ", chapter " + ((d.story && d.story.ch) || 0) + (d.ng ? ", NG+" + d.ng : "") : "empty")));
      li.appendChild(button("Save", "ff-btn", function () { saveSlot(n); }));
      li.appendChild(button("Load", "ff-btn", function () { loadSlot(n); }, !d || !!enemy));
      sl.appendChild(li);
    })(i);
    body.appendChild(sl);
    var box = el("textarea", "ff-code");
    box.rows = 3;
    box.setAttribute("aria-label", "Save code");
    box.placeholder = "Export a save code here, or paste one to import.";
    body.appendChild(box);
    body.appendChild(button("Export", "ff-btn", function () { box.value = exportCode(); box.select(); }));
    body.appendChild(document.createTextNode(" "));
    body.appendChild(button("Import", "ff-btn", function () { importCode(box.value); }, !!enemy));
    body.appendChild(el("p", "dim", "Controls: arrows or WASD to swim, M or Esc for the menu. In battle: arrows and Enter, or tap."));
  }

  function tabShop(body) {
    body.appendChild(el("p", "dim", "Buy tonics or sell your spoils."));
    var list = el("ul", "ff-list");
    Object.keys(BUY).forEach(function (id) {
      var li = el("li");
      li.appendChild(el("span", "", recipe(id).name + " — " + BUY[id] + " pearls"));
      li.appendChild(button("Buy", "ff-btn", function () { buyItem(id); }, s.gold < BUY[id]));
      list.appendChild(li);
    });
    Object.keys(s.inv).filter(function (k) { return s.inv[k] > 0 && SELL[k]; }).forEach(function (k) {
      var li = el("li");
      li.appendChild(el("span", "", ITEMS[k][0] + " " + itemName(k) + " ×" + s.inv[k] + " — " + SELL[k] + " each"));
      li.appendChild(button("Sell 1", "ff-btn", function () { sellItem(k, 1); }));
      li.appendChild(button("Sell all", "ff-btn", function () { sellItem(k, s.inv[k]); }));
      list.appendChild(li);
    });
    body.appendChild(list);
  }

  var TAB_FN = { shop: tabShop, items: tabItems, forge: tabForge, status: tabStatus, party: tabParty, creatures: tabCreatures, bestiary: tabBestiary, board: tabBoard, quests: tabQuests, travel: tabTravel, rebirth: tabRebirth, options: tabOptions };

  function renderMenu() {
    var menu = $("menu");
    var restoreTabFocus = menu.contains(document.activeElement);
    menu.hidden = !menuOpen;
    if (!menuOpen) return;
    var nav = $("menu-nav");
    nav.textContent = "";
    var selectedTab;
    TABS.filter(function (t) { return t[0] !== "shop" || zone().town; }).forEach(function (t) {
      var b = button(t[1], "ff-tab", function () { menuTab = t[0]; render(); });
      b.setAttribute("aria-pressed", String(menuTab === t[0]));
      if (menuTab === t[0]) selectedTab = b;
      nav.appendChild(b);
    });
    nav.appendChild(button("Close", "ff-tab ff-close", closeMenu));
    var body = $("menu-body");
    body.textContent = "";
    if (menuTab === "shop" && !zone().town) menuTab = "items";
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
    $("quest-line").textContent = questLine();
  }

  function renderDialog() {
    var d = $("dialog");
    d.hidden = !dialog;
    $("btn-menu").disabled = !!dialog;
    if (!dialog) return;
    $("dialog-speaker").textContent = dialog.speaker;
    $("dialog-text").textContent = dialog.lines[dialog.i];
    $("dialog-announcer").textContent = (dialog.speaker ? dialog.speaker + ": " : "") + dialog.lines[dialog.i];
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
        "Enemy health: " + Math.max(0, Math.ceil(enemy.hp)) + " of " + enemy.max + ". " +
        members().map(function (m) { return mInfo(m).name + " " + mHp(m) + " of " + mMaxHp(m) + " health"; }).join(", ") + ". " +
        (enemy.weak ? " Weak to " + ELEM[enemy.weak] + "." : "") + (enemyHas("poison") ? " Poisoned." : "") + (enemyHas("stun") ? " Stunned." : "") +
        " Limit " + s.limit + " percent. " + (battle && !battle.over && curActor() ? mInfo(curActor()).name + "'s turn." : "Waiting.");
      if (battleStatus.textContent !== battleText) battleStatus.textContent = battleText;
      return;
    }
    if (battleStatus.textContent) battleStatus.textContent = "";
    if (!world) { if (worldStatus.textContent) worldStatus.textContent = ""; return; }
    var directions = [
      ["north", 0, -1], ["east", 1, 0], ["south", 0, 1], ["west", -1, 0]
    ].map(function (d) {
      var x = hero.x + d[1], y = hero.y + d[2];
      return d[0] + " " + (x < 0 || y < 0 || x >= world.mw || y >= world.mh || world.map[y][x] === 1 ? "wall" : "clear");
    });
    var nodes = world.nodes.filter(function (n) { return !n.gone; }).map(function (n) {
      return ITEMS[n.item][1] + " at column " + (n.x + 1) + ", row " + (n.y + 1);
    });
    var foes = world.foes.filter(function (f) { return !f.dead; }).map(function (f) {
      return f.def.name + " at column " + (f.x + 1) + ", row " + (f.y + 1);
    });
    var people = (world.npcs || []).map(function (n) {
      return NPCS[n.id].name + " at column " + (n.x + 1) + ", row " + (n.y + 1);
    });
    var chests = (world.chests || []).filter(function (c) { return !chestOpen(c); }).map(function (c) {
      return "chest at column " + (c.x + 1) + ", row " + (c.y + 1);
    });
    var text = zone().name + ". You are at column " + (hero.x + 1) + ", row " + (hero.y + 1) + ". " +
      "Adjacent tiles: " + directions.join(", ") + ". ";
    text += "Gather nodes: " + (nodes.length ? nodes.join("; ") : "none") + ". ";
    text += "Foes: " + (foes.length ? foes.join("; ") : "none") + ". ";
    if (people.length) text += "People: " + people.join("; ") + ". ";
    if (chests.length) text += "Chests: " + chests.join("; ") + ". ";
    if (world.boss) {
      text += world.boss.dead ? "The boss is defeated. " :
        "Boss " + zone().boss.name + " at column " + (world.boss.x + 1) + ", row " + (world.boss.y + 1) + ". ";
    }
    if (world.portal) text += "Portal at column " + (world.portal.x + 1) + ", row " + (world.portal.y + 1) + ". ";
    text += "Swim with the arrow keys or WASD.";
    if (worldStatus.textContent !== text) worldStatus.textContent = text;
  }

  function render() {
    renderHud();
    var lg = $("log");
    lg.textContent = "";
    s.log.slice(0, 3).reverse().forEach(function (e) { lg.appendChild(el("p", e.c, e.m)); });
    renderBattleMenu();
    renderMenu();
    renderDialog();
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
    var camX = clamp(hero.x * T + T / 2 - W / 2, 0, world.mw * T - W);
    var camY = clamp(hero.y * T + T / 2 - H / 2, 0, world.mh * T - H);
    camX = Math.round(camX); camY = Math.round(camY);
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(-camX, -camY);
    var x0 = Math.floor(camX / T), y0 = Math.floor(camY / T);
    var x, y;
    for (y = y0; y <= Math.min(world.mh - 1, y0 + VH); y++) for (x = x0; x <= Math.min(world.mw - 1, x0 + VW); x++) {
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
    if (world.boss && !world.boss.dead) {
      var b = world.boss;
      ctx.strokeStyle = "rgba(248,113,113," + (reduceMotion ? 0.8 : 0.5 + 0.4 * Math.sin(t / 200)) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x * T + T / 2, b.y * T + T / 2, T * 0.9, 0, Math.PI * 2); ctx.stroke();
      shadow(b.x * T + T / 2, b.y * T + T - 2, 14);
      emoji(zone().boss.icon, b.x * T + T / 2, b.y * T + T / 2 + bob, 34);
    }
    world.chests.forEach(function (c) {
      shadow(c.x * T + T / 2, c.y * T + T - 3, 9);
      emoji(chestOpen(c) ? "📭" : "🎁", c.x * T + T / 2, c.y * T + T / 2 + (chestOpen(c) ? 0 : bob), 18);
    });
    world.npcs.forEach(function (n) {
      shadow(n.x * T + T / 2, n.y * T + T - 3, 9);
      emoji(NPCS[n.id].icon, n.x * T + T / 2, n.y * T + T / 2 + bob, 22);
      var ch = curChapter();
      if (ch && ch.giver === n.id && ch.zone === zone().id) {
        var mark = s.story.state === "new" ? "❗" : goalMet(ch) ? "❓" : "";
        if (mark) emoji(mark, n.x * T + T / 2, n.y * T - 4 + bob, 14);
      }
    });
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

    ctx.globalAlpha = 0.9;
    ctx.drawImage(world.mini, 8, 58);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(8 + hero.x * 2 - 1, 58 + hero.y * 2 - 1, 4, 4);
    world.npcs.forEach(function (n) { ctx.fillStyle = "#86efac"; ctx.fillRect(8 + n.x * 2, 58 + n.y * 2, 3, 3); });
    if (world.boss && !world.boss.dead) { ctx.fillStyle = "#f87171"; ctx.fillRect(8 + world.boss.x * 2 - 1, 58 + world.boss.y * 2 - 1, 4, 4); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#dfe6ff"; ctx.lineWidth = 1;
    ctx.strokeRect(8, 58, world.mw * 2, world.mh * 2);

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
    emoji(enemy.def.icon, ex + 20, 130 + bob, big);
    ctx.globalAlpha = 1;
    members().forEach(function (id, i) {
      var p = partyPos(i);
      var down = mHp(id) <= 0;
      var shake = !reduceMotion && hurtAge < 250 && battle.hurtId === id ? Math.sin(hurtAge / 18) * 6 : 0;
      shadow(p.x, p.y + 38, 20);
      ctx.globalAlpha = down ? 0.35 : 1;
      emoji(mInfo(id).icon, p.x + (1 - slide) * 200 + shake, p.y + 20 + bob, id === "hero" ? 48 : 40);
      ctx.globalAlpha = 1;
    });
    if (hitAge < 120) { ctx.fillStyle = "rgba(255,255,255," + (0.5 - hitAge / 240) + ")"; ctx.fillRect(0, 0, W, H); }
    if (hurtAge < 160) { ctx.fillStyle = "rgba(248,113,113," + (0.4 - hurtAge / 400) + ")"; ctx.fillRect(0, 0, W, H); }

    ffBox(8, 8, 190, 60);
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText((enemy.boss ? "★ " : "") + enemy.def.name, 18, 26);
    ctx.fillStyle = "#000"; ctx.fillRect(18, 33, 170, 9);
    ctx.fillStyle = "#f87171"; ctx.fillRect(18, 33, 170 * clamp(enemy.hp / enemy.max, 0, 1), 9);
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#fde68a";
    ctx.fillText((enemy.weak ? "Weak: " + ELEM[enemy.weak] : "") + (enemyHas("poison") ? "  ☠" : "") + (enemyHas("stun") ? "  💫" : ""), 18, 60);

    var rows = members();
    var ph = 10 + rows.length * 30;
    ffBox(W - 178, 8, 170, ph);
    rows.forEach(function (id, i) {
      var y = 14 + i * 30;
      var active = battle && !battle.over && curActor() === id;
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.fillText((active ? "▶ " : "") + mInfo(id).name + (battle.pois[id] > 0 ? " ☠" : ""), W - 170, y + 10);
      ctx.font = "10px monospace"; ctx.textAlign = "right";
      ctx.fillText(Math.max(0, mHp(id)) + "/" + mMaxHp(id), W - 16, y + 10);
      ctx.fillStyle = "#000"; ctx.fillRect(W - 170, y + 14, 154, 5);
      ctx.fillStyle = mHp(id) > 0 ? "#34d399" : "#6b7280"; ctx.fillRect(W - 170, y + 14, 154 * clamp(mHp(id) / mMaxHp(id), 0, 1), 5);
      if (id !== "hero") { ctx.fillStyle = "#60a5fa"; ctx.fillRect(W - 170, y + 20, 154 * clamp(mSp(id) / mMaxSp(id), 0, 1), 2); }
      ctx.fillStyle = "#000"; ctx.fillRect(W - 170, y + 23, 154, 3);
      ctx.fillStyle = active ? "#fde68a" : "#fbbf24"; ctx.fillRect(W - 170, y + 23, 154 * clamp(battle.gauge[id] / 100, 0, 1), 3);
    });
    ffBox(8, 74, 190, 22);
    ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(s.limit >= 100 ? "LIMIT READY" : "LIMIT", 18, 89);
    ctx.fillStyle = "#000"; ctx.fillRect(94, 82, 94, 7);
    ctx.fillStyle = s.limit >= 100 ? "#f472b6" : "#a78bfa"; ctx.fillRect(94, 82, 94 * clamp(s.limit / 100, 0, 1), 7);
    ctx.textAlign = "left";
    drawFx("screen", t);
  }

  function drawDayNight() {
    var d = darkness();
    if (d > 0) { ctx.fillStyle = "rgba(8,16,56," + (0.42 * d).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
    emoji(isNight() ? "🌙" : "☀️", W - 100, 14, 14);
  }

  function frame() {
    var t = now();
    if (mode === "world" && !menuOpen) updateWorld(t);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (mode === "battle" && battle) tickBattle(t);
    if (mode === "battle" && battle) drawBattle(t);
    else { drawWorld(t); drawDayNight(); }
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  var DIRS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (dialog) {
      if (k === "Enter" || k === " " || k === "z" || k === "Z" || k === "Escape" || k === "x" || k === "X") { e.preventDefault(); advanceDialog(); }
      return;
    }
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
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); if (mode === "world" && !menuOpen && !dialog) { keys[d] = true; taps[d] = true; } });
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
  ff.addEventListener("blur", clearInput);
  window.addEventListener("blur", clearInput);
  ff.addEventListener("pointerdown", function (e) { if (e.target === canvas) ff.focus({ preventScroll: true }); });
  $("dialog").addEventListener("click", advanceDialog);
  $("btn-menu").addEventListener("click", function () { if (menuOpen) closeMenu(); else openMenu(); });
  bindDpad();

  canvas.width = W * SCALE;
  canvas.height = H * SCALE;

  if (!s.log.length) log("Welcome to Tidal Forge. Swim with the arrow keys and bump into friends to talk.", "info");
  offlineProgress();
  enterZone(s.zone, true);
  checkAchievements();
  save();
  render();
  startIntro();
  requestAnimationFrame(frame);
})();
