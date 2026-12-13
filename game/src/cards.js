window.DeckData = (function() {
  function seededRandom(seed) {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  const CARDS = {
    root: { name: "Root Strike", cost: 1, type: "Attack", rarity: "starter", text: "Deal 6 damage.", target: "enemy", dmg: 6 },
    loam: { name: "Loam Guard", cost: 1, type: "Guard", rarity: "starter", text: "Gain 5 Block.", target: "none", block: 5 },
    seedling: { name: "Seedling", cost: 1, type: "Plant", rarity: "starter", text: "Plant a Seed in an empty plot.", target: "none", plant: { name: "Seedling", bloomText: "+8 dmg / +8 blk" }, grow: 1 },
    water: { name: "Water Can", cost: 0, type: "Skill", rarity: "starter", text: "Advance plot growth by 1. Draw 1 card.", target: "none", draw: 1 },
    
    sun: { name: "Sunray", cost: 1, type: "Skill", rarity: "common", text: "Advance all plot growth by 1.", target: "none" },
    fertilize: { name: "Fertilizer", cost: 1, type: "Skill", rarity: "common", text: "Advance a plot growth by 2. Gain 1 Energy.", target: "none", energy: 1 },
    harvest: { name: "Harvest", cost: 1, type: "Skill", rarity: "common", text: "Trigger all fully bloomed plots instantly. Draw 2.", target: "none", draw: 2 },
    prune: { name: "Prune", cost: 0, type: "Attack", rarity: "common", text: "Deal 4 damage. Apply 1 Vulnerable.", target: "enemy", dmg: 4, vuln: 1 },
    bramble_card: { name: "Bramble Seed", cost: 1, type: "Plant", rarity: "common", text: "Plant Bramble. Blooms into Thorns & Spikes.", target: "none", plant: { name: "Bramble", bloomText: "Deal 14 dmg & 4 Thorns" }, grow: 1 },
    
    shroom_card: { name: "Spore Shroom", cost: 1, type: "Plant", rarity: "uncommon", text: "Plant Shroom. Blooms into Poison cloud.", target: "none", plant: { name: "Shroom", bloomText: "Apply 6 Poison to all enemies" }, grow: 1 },
    pumpkin_card: { name: "Iron Pumpkin", cost: 2, type: "Plant", rarity: "rare", text: "Plant Pumpkin. Blooms into massive Block & HP.", target: "none", plant: { name: "Pumpkin", bloomText: "Gain 22 Block & Heal 6 HP" }, grow: 2 },
    sunflower_card: { name: "Sun Petal", cost: 1, type: "Plant", rarity: "uncommon", text: "Plant Sunflower. Blooms into Energy & Draw.", target: "none", plant: { name: "Sunflower", bloomText: "+2 Energy & Draw 3" }, grow: 1 },

    heavy_vine: { name: "Vine Whip", cost: 2, type: "Attack", rarity: "common", text: "Deal 16 damage. Apply 2 Weak.", target: "enemy", dmg: 16, weak: 2 },
    bark_skin: { name: "Bark Armor", cost: 2, type: "Guard", rarity: "uncommon", text: "Gain 14 Block. Gain 2 Thorns.", target: "none", block: 14, thorns: 2 },
    compost: { name: "Compost", cost: 1, type: "Skill", rarity: "uncommon", text: "Discard a card, gain 2 Energy and draw 2.", target: "none", energy: 2, draw: 2 },
    pollen: { name: "Pollen Blast", cost: 1, type: "Attack", rarity: "uncommon", text: "Deal 8 damage to all. Apply 2 Poison.", target: "enemy", dmg: 8, poison: 2 },
    root_spike: { name: "Root Spike", cost: 1, type: "Attack", rarity: "rare", text: "Deal 12 damage. If a plot is bloomed, repeat.", target: "enemy", dmg: 12 },
    green_house: { name: "Greenhouse", cost: 2, type: "Skill", rarity: "rare", text: "Advance all plots by 2. Gain 8 Block.", target: "none", block: 8 }
  };

  const ENEMIES = {
    weed_ling: { name: "Weedling", hp: 28, symbol: "🌿", intents: [{ kind: "attack", value: 6, label: "Attack 6" }, { kind: "debuff", value: 1, label: "Weak 1" }] },
    thorny_vine: { name: "Thorny Vine", hp: 42, symbol: "🌵", intents: [{ kind: "attack", value: 9, label: "Attack 9" }, { kind: "buff", value: 2, label: "Thorns +2" }] },
    spore_blob: { name: "Spore Blob", hp: 35, symbol: "🍄", intents: [{ kind: "debuff", value: 3, label: "Poison 3" }, { kind: "attack", value: 5, label: "Attack 5" }] },
    bramble_beast: { name: "Bramble Beast", hp: 65, symbol: "🐾", elite: true, intents: [{ kind: "attack", value: 14, label: "Attack 14" }, { kind: "block", value: 10, label: "Block 10" }] },
    moss_golem: { name: "Moss Golem", hp: 80, symbol: "🗿", elite: true, intents: [{ kind: "attack", value: 18, label: "Attack 18" }, { kind: "debuff", value: 2, label: "Vulnerable 2" }] },
    paving_king: { name: "The Paving King", hp: 180, symbol: "👑", boss: true, intents: [{ kind: "pave", value: 16, label: "Attack 16 + Pave Plot" }, { kind: "attack", value: 22, label: "Paving Slam 22" }, { kind: "buff", value: 15, label: "Stone Armor 15" }] }
  };

  const RELICS = [
    { id: "copper_trowel", name: "Copper Trowel", text: "Start every combat with 1 Seed in the center plot." },
    { id: "dew_drop", name: "Morning Dew", text: "Whenever a plot blooms, gain 3 Block." },
    { id: "fertile_soil", name: "Rich Compost", text: "Plants start at Sprout stage instead of Seed." },
    { id: "sun_stone", name: "Sun Stone", text: "Gain +1 Max Energy at start of run." },
    { id: "brier_shield", name: "Brier Gauntlet", text: "Start combat with 3 Thorns." },
    { id: "acorn_charm", name: "Golden Acorn", text: "Elite and Boss combats yield 50% more gold." }
  ];

  return { CARDS, ENEMIES, RELICS, seededRandom };
})();
