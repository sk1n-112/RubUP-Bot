const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Redis = require("ioredis");
const { NFT_BY_ID } = require("./nftCatalog");

const DATA_FILE = path.join(__dirname, "data.json");
const REDIS_KEY = "rubup:state:v1";

let redis = null;
if (process.env.REDIS_URL) {
  redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 2 });
  redis.on("error", () => {});
}

const DEFAULT_STATE = {
  users: {},       // [userId]: { userId, username, firstName, balance, totalWagered, totalWon, gamesPlayed, rakeback, referrerId, lastDaily, lastFreeCase, serverSeed, clientSeed, nonce, createdAt }
  inventory: [],   // { invId, userId, nftId, status: 'active'|'used'|'sold'|'withdrawing', createdAt }
  transactions: [],// { txId, userId, txType: 'deposit'|'withdraw_gram'|'withdraw_nft', amountRub, amountGram, walletOrTag, comment, invId, status: 'pending'|'approved'|'rejected', createdAt }
  tasksClaimed: {},// { [userId]: [taskId] }
  promoUsed: {},   // { [userId]: [code] }
  liveFeed: [
    { userName: "winke", game: "Апгрейд", itemName: "Swiss Watch", emoji: "⌚", amount: 16500, ts: Date.now() - 60000 },
    { userName: "Игрок", game: "Кейсы", itemName: "Ion Gem", emoji: "💎", amount: 6200, ts: Date.now() - 120000 },
    { userName: "sasha_77", game: "Ракетка", itemName: "x3.42", emoji: "🚀", amount: 2545, ts: Date.now() - 180000 }
  ],
  nextInvId: 1,
  nextTxId: 1
};

let cache = null;

function readLocalState() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch (_) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function writeLocalState(state) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
}

async function loadState() {
  if (cache) return cache;
  if (redis) {
    try {
      const raw = await redis.get(REDIS_KEY);
      if (raw) {
        cache = { ...DEFAULT_STATE, ...JSON.parse(raw) };
        return cache;
      }
    } catch (_) {}
  }
  cache = readLocalState();
  return cache;
}

async function saveState(state) {
  cache = state;
  writeLocalState(state);
  if (redis) {
    try {
      await redis.set(REDIS_KEY, JSON.stringify(state));
    } catch (_) {}
  }
}

async function getOrCreateUser(userId, username = "", firstName = "Игрок", referrerId = null) {
  const state = await loadState();
  const key = String(userId);
  if (!state.users[key]) {
    const validRef = referrerId && Number(referrerId) !== Number(userId) && state.users[String(referrerId)]
      ? Number(referrerId)
      : null;
    state.users[key] = {
      userId: Number(userId),
      username: username || "",
      firstName: firstName || "Игрок",
      balance: 0,
      totalWagered: 0,
      totalWon: 0,
      gamesPlayed: 0,
      rakeback: 0,
      referrerId: validRef,
      lastDaily: 0,
      lastFreeCase: 0,
      serverSeed: crypto.randomBytes(16).toString("hex"),
      clientSeed: crypto.randomBytes(8).toString("hex"),
      nonce: 0,
      createdAt: Date.now()
    };
    if (validRef) {
      state.users[String(validRef)].balance = Number(((state.users[String(validRef)].balance || 0) + 25).toFixed(2));
    }
    await saveState(state);
  } else {
    let changed = false;
    if (username && state.users[key].username !== username) {
      state.users[key].username = username;
      changed = true;
    }
    if (firstName && state.users[key].firstName !== firstName) {
      state.users[key].firstName = firstName;
      changed = true;
    }
    if (changed) await saveState(state);
  }
  return state.users[key];
}

function getUserInventory(state, userId) {
  return state.inventory
    .filter((item) => Number(item.userId) === Number(userId) && item.status === "active")
    .map((item) => {
      const nft = NFT_BY_ID[item.nftId];
      return nft ? { invId: item.invId, ...nft } : null;
    })
    .filter(Boolean)
    .reverse();
}

function grantNft(state, userId, nftId) {
  const invId = state.nextInvId++;
  state.inventory.push({
    invId,
    userId: Number(userId),
    nftId,
    status: "active",
    createdAt: Date.now()
  });
  return invId;
}

function pushLiveEvent(state, userName, game, itemName, emoji, amount) {
  state.liveFeed.unshift({
    userName: String(userName || "Игрок").slice(0, 14),
    game,
    itemName,
    emoji,
    amount: Number(Number(amount || 0).toFixed(2)),
    ts: Date.now()
  });
  if (state.liveFeed.length > 20) {
    state.liveFeed = state.liveFeed.slice(0, 20);
  }
}

function provablyFairRoll(serverSeed, clientSeed, nonce) {
  const hash = crypto
    .createHash("sha256")
    .update(`${serverSeed}:${clientSeed}:${nonce}`)
    .digest("hex");
  const num = parseInt(hash.slice(0, 8), 16);
  return (num % 1000000) / 10000; // 0.0000 .. 99.9999
}

module.exports = {
  loadState,
  saveState,
  getOrCreateUser,
  getUserInventory,
  grantNft,
  pushLiveEvent,
  provablyFairRoll
};