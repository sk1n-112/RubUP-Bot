const TELEGRAM_NFTS = [
  { id: "plush_pepe", name: "Plush Pepe", emoji: "🐸", price: 185000, rarity: "mythic", bg: "linear-gradient(135deg,#2a7a3b,#12351b)" },
  { id: "durovs_cap", name: "Durov's Cap", emoji: "🧢", price: 92000, rarity: "mythic", bg: "linear-gradient(135deg,#1f2329,#0d0f12)" },
  { id: "heart_locket", name: "Heart Locket", emoji: "💝", price: 68000, rarity: "mythic", bg: "linear-gradient(135deg,#9e1f56,#3d0a20)" },
  { id: "heroic_helmet", name: "Heroic Helmet", emoji: "🪖", price: 44000, rarity: "legendary", bg: "linear-gradient(135deg,#9a6416,#3c2405)" },
  { id: "precious_peach", name: "Precious Peach", emoji: "🍑", price: 36000, rarity: "legendary", bg: "linear-gradient(135deg,#b54c2a,#47180a)" },
  { id: "astral_shard", name: "Astral Shard", emoji: "💠", price: 29500, rarity: "legendary", bg: "linear-gradient(135deg,#2352a1,#0c1e42)" },
  { id: "nail_bracelet", name: "Nail Bracelet", emoji: "🔩", price: 24000, rarity: "legendary", bg: "linear-gradient(135deg,#6c727f,#25282e)" },
  { id: "loot_bag", name: "Loot Bag", emoji: "💰", price: 19800, rarity: "legendary", bg: "linear-gradient(135deg,#7d5e19,#2f2207)" },
  { id: "swiss_watch", name: "Swiss Watch", emoji: "⌚", price: 16500, rarity: "epic", bg: "linear-gradient(135deg,#2d4869,#101c2b)" },
  { id: "scared_cat", name: "Scared Cat", emoji: "🙀", price: 14200, rarity: "epic", bg: "linear-gradient(135deg,#5a2d82,#220f36)" },
  { id: "kissed_frog", name: "Kissed Frog", emoji: "🤴", price: 12400, rarity: "epic", bg: "linear-gradient(135deg,#28724f,#0e2e1f)" },
  { id: "perfume_bottle", name: "Perfume Bottle", emoji: "🧴", price: 10800, rarity: "epic", bg: "linear-gradient(135deg,#7a2968,#300d28)" },
  { id: "vintage_cigar", name: "Vintage Cigar", emoji: "🚬", price: 9400, rarity: "epic", bg: "linear-gradient(135deg,#6e4324,#2b180b)" },
  { id: "signet_ring", name: "Signet Ring", emoji: "💍", price: 8200, rarity: "epic", bg: "linear-gradient(135deg,#87671a,#332608)" },
  { id: "magic_potion", name: "Magic Potion", emoji: "🧪", price: 7100, rarity: "epic", bg: "linear-gradient(135deg,#482885,#1b0d38)" },
  { id: "ion_gem", name: "Ion Gem", emoji: "💎", price: 6200, rarity: "rare", bg: "linear-gradient(135deg,#1c6b8c,#092836)" },
  { id: "mini_oscar", name: "Mini Oscar", emoji: "🏆", price: 5400, rarity: "rare", bg: "linear-gradient(135deg,#8f6d18,#362807)" },
  { id: "toy_bear", name: "Toy Bear", emoji: "🧸", price: 4700, rarity: "rare", bg: "linear-gradient(135deg,#784928,#2e1a0d)" },
  { id: "diamond_ring", name: "Diamond Ring", emoji: "💠", price: 4100, rarity: "rare", bg: "linear-gradient(135deg,#25638a,#0d2536)" },
  { id: "genie_lamp", name: "Genie Lamp", emoji: "🪔", price: 3600, rarity: "rare", bg: "linear-gradient(135deg,#7d5a16,#302206)" },
  { id: "electric_skull", name: "Electric Skull", emoji: "💀", price: 3100, rarity: "rare", bg: "linear-gradient(135deg,#354c7c,#121b2e)" },
  { id: "cupid_charm", name: "Cupid Charm", emoji: "💘", price: 2750, rarity: "rare", bg: "linear-gradient(135deg,#8c264b,#360c1b)" },
  { id: "love_candle", name: "Love Candle", emoji: "🕯️", price: 2400, rarity: "rare", bg: "linear-gradient(135deg,#822737,#330d14)" },
  { id: "sharp_tongue", name: "Sharp Tongue", emoji: "👅", price: 2100, rarity: "rare", bg: "linear-gradient(135deg,#8f2438,#360b13)" },
  { id: "westside_sign", name: "Westside Sign", emoji: "🤟", price: 1850, rarity: "uncommon", bg: "linear-gradient(135deg,#6b541b,#292008)" },
  { id: "low_rider", name: "Low Rider", emoji: "🚗", price: 1620, rarity: "uncommon", bg: "linear-gradient(135deg,#4b2c7a,#1c0f30)" },
  { id: "voodoo_doll", name: "Voodoo Doll", emoji: "🪡", price: 1450, rarity: "uncommon", bg: "linear-gradient(135deg,#4a5c3d,#1a2215)" },
  { id: "flying_broom", name: "Flying Broom", emoji: "🧹", price: 1280, rarity: "uncommon", bg: "linear-gradient(135deg,#614223,#24180b)" },
  { id: "crystal_ball", name: "Crystal Ball", emoji: "🔮", price: 1120, rarity: "uncommon", bg: "linear-gradient(135deg,#4f297d,#1d0e30)" },
  { id: "eternal_rose", name: "Eternal Rose", emoji: "🌹", price: 980, rarity: "uncommon", bg: "linear-gradient(135deg,#7d1f32,#2e0911)" },
  { id: "berry_box", name: "Berry Box", emoji: "🫐", price: 850, rarity: "uncommon", bg: "linear-gradient(135deg,#313c7d,#111530)" },
  { id: "bunny_muffin", name: "Bunny Muffin", emoji: "🧁", price: 740, rarity: "uncommon", bg: "linear-gradient(135deg,#7a3c5d,#2e1522)" },
  { id: "mad_pumpkin", name: "Mad Pumpkin", emoji: "🎃", price: 640, rarity: "uncommon", bg: "linear-gradient(135deg,#854116,#331806)" },
  { id: "spiced_wine", name: "Spiced Wine", emoji: "🍷", price: 550, rarity: "common", bg: "linear-gradient(135deg,#691c30,#260810)" },
  { id: "skull_flower", name: "Skull Flower", emoji: "🌺", price: 480, rarity: "common", bg: "linear-gradient(135deg,#5e2652,#240c1f)" },
  { id: "witch_hat", name: "Witch Hat", emoji: "🧙", price: 420, rarity: "common", bg: "linear-gradient(135deg,#3e2666,#160d26)" },
  { id: "hex_pot", name: "Hex Pot", emoji: "🫕", price: 360, rarity: "common", bg: "linear-gradient(135deg,#2a5948,#0f211b)" },
  { id: "evil_eye", name: "Evil Eye", emoji: "🧿", price: 310, rarity: "common", bg: "linear-gradient(135deg,#1d4973,#0a1b2b)" },
  { id: "spy_agaric", name: "Spy Agaric", emoji: "🍄", price: 265, rarity: "common", bg: "linear-gradient(135deg,#732828,#2b0d0d)" },
  { id: "jester_hat", name: "Jester Hat", emoji: "🃏", price: 225, rarity: "common", bg: "linear-gradient(135deg,#5a2c6e,#210f29)" },
  { id: "snow_globe", name: "Snow Globe", emoji: "🔮", price: 190, rarity: "common", bg: "linear-gradient(135deg,#245473,#0c1e2b)" },
  { id: "santa_hat", name: "Santa Hat", emoji: "🎅", price: 160, rarity: "common", bg: "linear-gradient(135deg,#752222,#2b0b0b)" },
  { id: "jingle_bells", name: "Jingle Bells", emoji: "🔔", price: 135, rarity: "common", bg: "linear-gradient(135deg,#70581b,#292008)" },
  { id: "star_notepad", name: "Star Notepad", emoji: "🗒️", price: 110, rarity: "common", bg: "linear-gradient(135deg,#2d4c6e,#101c29)" },
  { id: "bday_candle", name: "B-Day Candle", emoji: "🎂", price: 90, rarity: "common", bg: "linear-gradient(135deg,#6e3656,#29121f)" },
  { id: "desk_calendar", name: "Desk Calendar", emoji: "📅", price: 75, rarity: "common", bg: "linear-gradient(135deg,#2a4966,#0f1b26)" },
  { id: "homemade_cake", name: "Homemade Cake", emoji: "🍰", price: 60, rarity: "common", bg: "linear-gradient(135deg,#6b3b30,#261410)" },
  { id: "cookie_heart", name: "Cookie Heart", emoji: "🍪", price: 48, rarity: "common", bg: "linear-gradient(135deg,#664226,#26170c)" },
  { id: "ginger_cookie", name: "Ginger Cookie", emoji: "🫚", price: 38, rarity: "common", bg: "linear-gradient(135deg,#613d22,#24160b)" },
  { id: "candy_cane", name: "Candy Cane", emoji: "🍬", price: 30, rarity: "common", bg: "linear-gradient(135deg,#6e2636,#290c13)" },
  { id: "party_sparkler", name: "Party Sparkler", emoji: "🎇", price: 22, rarity: "common", bg: "linear-gradient(135deg,#59481d,#211a09)" },
  { id: "lol_pop", name: "Lol Pop", emoji: "🍭", price: 15, rarity: "common", bg: "linear-gradient(135deg,#692952,#260d1d)" }
];

const NFT_BY_ID = Object.fromEntries(TELEGRAM_NFTS.map((item) => [item.id, item]));

const CASES_CATALOG = [
  {
    id: "free_daily",
    name: "Бесплатный кейс",
    price: 0,
    badge: "24ч",
    emoji: "🎁",
    items: ["lol_pop", "party_sparkler", "candy_cane", "ginger_cookie", "cookie_heart", "homemade_cake", "evil_eye"]
  },
  {
    id: "starter_gift",
    name: "Telegram Start",
    price: 49,
    badge: "ХИТ",
    emoji: "📦",
    items: ["lol_pop", "candy_cane", "cookie_heart", "bday_candle", "santa_hat", "evil_eye", "witch_hat", "eternal_rose"]
  },
  {
    id: "mystic_box",
    name: "Мистический",
    price: 249,
    badge: "TOP",
    emoji: "🔮",
    items: ["evil_eye", "witch_hat", "mad_pumpkin", "crystal_ball", "voodoo_doll", "love_candle", "electric_skull", "magic_potion"]
  },
  {
    id: "royal_nft",
    name: "Королевский NFT",
    price: 1490,
    badge: "VIP",
    emoji: "👑",
    items: ["eternal_rose", "low_rider", "ion_gem", "signet_ring", "swiss_watch", "loot_bag", "astral_shard", "heroic_helmet"]
  },
  {
    id: "durov_vault",
    name: "Сейф Дурова",
    price: 6900,
    badge: "MYTHIC",
    emoji: "💎",
    items: ["toy_bear", "magic_potion", "scared_cat", "nail_bracelet", "precious_peach", "heart_locket", "durovs_cap", "plush_pepe"]
  }
];

module.exports = {
  TELEGRAM_NFTS,
  NFT_BY_ID,
  CASES_CATALOG
};