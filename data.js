// ==========================================
// LUMINE ADVENTURE - DATA & GACHA SYSTEM
// Simpan sebagai: data.js (sejajar index.html)
// ==========================================

const SAVE_KEY = "lumine_adventure_save_v1";

// 1. DATABASE 20 KARAKTER GENSHIN (SKILL UNTUK LUMINE)
const CHARACTER_SKILLS = [
  // --- BINTANG 5 (6 Karakter) ---
  { id: "venti", name: "Venti", rarity: 5, element: "Anemo", color: "#52d1a0", skill: "Wind's Grand Ode", desc: "Menyedot musuh & memberi lompatan tinggi", dmg: 45, cd: 8000, effect: "vortex" },
  { id: "zhongli", name: "Zhongli", rarity: 5, element: "Geo", color: "#e8b94d", skill: "Planet Befall", desc: "Menjatuhkan meteor Geo & shield kebal 4 detik", dmg: 85, cd: 12000, effect: "meteor_shield" },
  { id: "diluc", name: "Diluc", rarity: 5, element: "Pyro", color: "#ff5c33", skill: "Dawn", desc: "Menembakkan burung phoenix api lurus ke depan", dmg: 75, cd: 9000, effect: "phoenix" },
  { id: "raiden", name: "Raiden Shogun", rarity: 5, element: "Electro", color: "#a45de8", skill: "Musou Shinsetsu", desc: "Tebasan petir besar dengan area luas", dmg: 95, cd: 11000, effect: "slash_wave" },
  { id: "nahida", name: "Nahida", rarity: 5, element: "Dendro", color: "#79cc3b", skill: "Illusory Heart", desc: "Kubah Dendro yang memberi damage terus-menerus", dmg: 60, cd: 10000, effect: "dome_dot" },
  { id: "furina", name: "Furina", rarity: 5, element: "Hydro", color: "#3d9eff", skill: "Let the People Rejoice", desc: "Buff serangan & kecepatan + semburan Hydro", dmg: 70, cd: 10000, effect: "buff_wave" },

  // --- BINTANG 4 (14 Karakter) ---
  { id: "bennett", name: "Bennett", rarity: 4, element: "Pyro", color: "#ff6e42", skill: "Fantastic Voyage", desc: "Heal sedikit + lingkaran buff damage", dmg: 35, cd: 7000, effect: "heal_buff" },
  { id: "xingqiu", name: "Xingqiu", rarity: 4, element: "Hydro", color: "#4da6ff", skill: "Raincutter", desc: "3 pedang air otomatis menyerang musuh", dmg: 40, cd: 7500, effect: "rain_swords" },
  { id: "xiangling", name: "Xiangling", rarity: 4, element: "Pyro", color: "#ff471a", skill: "Pyronado", desc: "Roda api berputar di sekitar Lumine", dmg: 45, cd: 8000, effect: "orbit_fire" },
  { id: "fischl", name: "Fischl", rarity: 4, element: "Electro", color: "#b366ff", skill: "Midnight Phantasmagoria", desc: "Memanggil Oz untuk menyambar petir", dmg: 38, cd: 7000, effect: "lightning_bolt" },
  { id: "sucrose", name: "Sucrose", rarity: 4, element: "Anemo", color: "#66e0b3", skill: "Forbidden Creation", desc: "Dorong mundur musuh dengan angin Anemo", dmg: 30, cd: 6500, effect: "push_wind" },
  { id: "chongyun", name: "Chongyun", rarity: 4, element: "Cryo", color: "#80d4ff", skill: "Cloud-Parting Star", desc: "3 bilah es jatuh menghantam tanah", dmg: 42, cd: 7500, effect: "ice_blades" },
  { id: "razor", name: "Razor", rarity: 4, element: "Electro", color: "#9966cc", skill: "Lightning Fang", desc: "Aura serigala petir mempercepat serangan", dmg: 44, cd: 8000, effect: "speed_slash" },
  { id: "barbara", name: "Barbara", rarity: 4, element: "Hydro", color: "#66c2ff", skill: "Shining Miracle", desc: "Memulihkan HP Lumine secara instan", dmg: 0, cd: 9000, effect: "heal_burst" },
  { id: "kaeya", name: "Kaeya", rarity: 4, element: "Cryo", color: "#73d9ff", skill: "Glacial Waltz", desc: "Bongkahan es berputar melindungi Lumine", dmg: 36, cd: 7000, effect: "orbit_ice" },
  { id: "lisa", name: "Lisa", rarity: 4, element: "Electro", color: "#b380ff", skill: "Lightning Rose", desc: "Lampu petir menyetrum musuh di sekitar", dmg: 40, cd: 8000, effect: "zap_area" },
  { id: "amber", name: "Amber", rarity: 4, element: "Pyro", color: "#ff704d", skill: "Fiery Rain", desc: "Hujan panah api di area depan", dmg: 34, cd: 6000, effect: "arrow_rain" },
  { id: "noelle", name: "Noelle", rarity: 4, element: "Geo", color: "#ffd966", skill: "Sweeping Time", desc: "Tebasan Geo lebar + perisai kecil", dmg: 38, cd: 8500, effect: "shield_slash" },
  { id: "beidou", name: "Beidou", rarity: 4, element: "Electro", color: "#8c52ff", skill: "Stormbreaker", desc: "Perisai petir yang memantulkan damage", dmg: 48, cd: 8500, effect: "counter_shield" },
  { id: "ningguang", name: "Ningguang", rarity: 4, element: "Geo", color: "#f2c94c", skill: "Starshatter", desc: "Rentetan proyektil batu Geo ke target", dmg: 46, cd: 7500, effect: "geo_homing" }
];

// 2. DATA BOSS (TERMASUK SECRET BOSS JACK-OWIE)
const BOSSES = {
  raiden: {
    id: "raiden",
    name: "Raiden Shogun",
    title: "Narukami Ogosho",
    maxHp: 320,
    reward: 220,
    color: "#8e44ad",
    accent: "#d6a4ff",
    attackInterval: 1800,
    pattern: "slash_storm"
  },
  childe: {
    id: "childe",
    name: "Childe (Tartaglia)",
    title: "Eleventh Fatui Harbinger",
    maxHp: 280,
    reward: 200,
    color: "#2980b9",
    accent: "#73c2fb",
    attackInterval: 1600,
    pattern: "hydro_dash"
  },
  jackowie: {
    id: "jackowie",
    name: "Jack-Owie",
    title: "Entitas Berkebaya Solo",
    lockedName: "???",
    lockedTitle: "Menang 5x Beruntun untuk Membuka",
    maxHp: 550,
    reward: 800,
    color: "#3e2723",
    accent: "#d4af37", // Emas motif batik/kebaya
    attackInterval: 1350,
    pattern: "kebaya_haunt",
    isSecret: true
  }
};

// 3. STATE DEFAULT & LOCAL STORAGE
const DEFAULT_SAVE = {
  points: 320, // Modal awal 2x pull biar bisa langsung tes
  winStreak: 0,
  jackOwieUnlocked: false,
  unlockedSkills: ["amber"], // Skill awal gratis biar Lumine gak polosan
  equippedSkill: "amber",
  totalPulls: 0,
  stardust: 0 // Dari hasil gacha ampas 3★
};

let gameData = loadGameData();

function loadGameData() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SAVE, ...parsed };
  } catch (e) {
    return { ...DEFAULT_SAVE };
  }
}

function saveGameData() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(gameData));
  } catch (e) {
    console.warn("Gagal menyimpan progres ke localStorage:", e);
  }
}

function addPoints(amount) {
  gameData.points = Math.max(0, gameData.points + Math.floor(amount));
  saveGameData();
  return gameData.points;
}

// 4. LOGIKA WIN STREAK & PEMBUKAAN SECRET BOSS JACK-OWIE
function recordBossResult(isWin) {
  if (isWin) {
    gameData.winStreak += 1;
    // Syarat: 5 kali menang berturut-turut membuka Jack-Owie permanen
    if (gameData.winStreak >= 5 && !gameData.jackOwieUnlocked) {
      gameData.jackOwieUnlocked = true;
      saveGameData();
      return {
        winStreak: gameData.winStreak,
        justUnlockedJackOwie: true
      };
    }
  } else {
    // Kalah 1x langsung reset streak ke 0 (kecuali sudah ter-unlock permanen)
    gameData.winStreak = 0;
  }

  saveGameData();
  return {
    winStreak: gameData.winStreak,
    justUnlockedJackOwie: false
  };
}

function isJackOwieAvailable() {
  return gameData.jackOwieUnlocked || gameData.winStreak >= 5;
}

// 5. SISTEM GACHA "KIKIR" (1x = 160, 10x = 1440 Disc 10%)
const GACHA_COST_SINGLE = 160;
const GACHA_COST_TEN = Math.floor(GACHA_COST_SINGLE * 10 * 0.9); // 1440

// Rate kikir:
// 5★ = 0.6% | 4★ = 5.0% | 3★ (Ampas) = 94.4%
function rollSingleGacha() {
  gameData.totalPulls += 1;
  const r = Math.random() * 100;

  if (r < 0.6) {
    // Dapat 5★
    const pool = CHARACTER_SKILLS.filter(c => c.rarity === 5);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !gameData.unlockedSkills.includes(pick.id);
    if (isNew) {
      gameData.unlockedSkills.push(pick.id);
    } else {
      gameData.stardust += 25; // Kompensasi dupe kecil
    }
    return { rarity: 5, character: pick, isNew, label: pick.name + " (5★)" };
  }

  if (r < 5.6) {
    // Dapat 4★
    const pool = CHARACTER_SKILLS.filter(c => c.rarity === 4);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !gameData.unlockedSkills.includes(pick.id);
    if (isNew) {
      gameData.unlockedSkills.push(pick.id);
    } else {
      gameData.stardust += 10; // Kompensasi dupe
    }
    return { rarity: 4, character: pick, isNew, label: pick.name + " (4★)" };
  }

  // Ampas 3★
  const trashItems = [
    "Debu Bintang",
    "Pedang Tumpul",
    "Slime Condensate",
    "Sweet Flower Kering",
    "Ranting Kering Mondstadt"
  ];
  const trash = trashItems[Math.floor(Math.random() * trashItems.length)];
  gameData.stardust += 1;
  return { rarity: 3, character: null, isNew: false, label: trash + " (3★)" };
}

function pullGacha(times = 1) {
  const cost = times === 10 ? GACHA_COST_TEN : GACHA_COST_SINGLE;
  if (gameData.points < cost) {
    return { ok: false, message: `Point kurang! Butuh ${cost} Point.` };
  }

  gameData.points -= cost;
  const results = [];
  for (let i = 0; i < times; i++) {
    results.push(rollSingleGacha());
  }

  saveGameData();
  return {
    ok: true,
    cost,
    results,
    remainingPoints: gameData.points
  };
}

// 6. HELPER SKILL AKTIF
function getEquippedSkillData() {
  return CHARACTER_SKILLS.find(c => c.id === gameData.equippedSkill) || CHARACTER_SKILLS[0];
}

function equipSkill(skillId) {
  if (!gameData.unlockedSkills.includes(skillId)) return false;
  gameData.equippedSkill = skillId;
  saveGameData();
  return true;
}
