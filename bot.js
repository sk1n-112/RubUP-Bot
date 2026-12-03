require("dotenv").config();
const path = require("path");
const express = require("express");
const TelegramBot = require("node-telegram-bot-api");
const { TELEGRAM_NFTS, NFT_BY_ID, CASES_CATALOG } = require("./nftCatalog");
const {
  loadState,
  saveState,
  getOrCreateUser,
  getUserInventory,
  grantNft,
  pushLiveEvent,
  provablyFairRoll
} = require("./store");

const BOT_TOKEN = process.env.BOT_TOKEN || "9010620115:AAFLUOpylZQdeP135NIGQZD6pj6O6TlIalQ";
const ADMIN_ID = Number(process.env.ADMIN_ID || "5224967757");
const GRAM_WALLET = process.env.GRAM_WALLET || "UQDgTQgbqk0EHqVksEXlBKi3GcIZ0b_0tB0E2jJt6wXqDC8l";
const WEBAPP_URL = (process.env.WEBAPP_URL || "http://localhost:3000").replace(/\/$/, "");
const GRAM_RATE_RUB = Number(process.env.GRAM_RATE_RUB || "2.5");
const DEPOSIT_BONUS = Number(process.env.DEPOSIT_BONUS || "5");
const PORT = Number(process.env.PORT || "3000");

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function mainKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "🕹 Играть", web_app: { url: `${WEBAPP_URL}/` } },
        { text: "🎁 Бонусы", web_app: { url: `${WEBAPP_URL}/?tab=bonuses` } }
      ],
      [
        { text: "💳 Пополнить", web_app: { url: `${WEBAPP_URL}/?tab=deposit` } },
        { text: "📤 Вывести", web_app: { url: `${WEBAPP_URL}/?tab=withdraw` } }
      ]
    ]
  };
}

bot.onText(/\/start(?:\s+(\d+))?/, async (msg, match) => {
  const userId = msg.from.id;
  const refId = match && match[1] ? Number(match[1]) : null;
  await getOrCreateUser(userId, msg.from.username || "", msg.from.first_name || "Игрок", refId);

  const text =
    "💠 <b>RubUP — игры, кейсы и NFT-подарки Telegram</b>\n\n" +
    "🎄 Ежедневные бесплатные кейсы\n" +
    "🎁 Коллекционные NFT-подарки в Апгрейдере\n" +
    "💸 Еженедельный кэшбэк и рейкбек\n" +
    "⚡️ Простые задания с моментальной наградой\n" +
    `💎 <b>+${DEPOSIT_BONUS}% на пополнение</b> через GRAM\n\n` +
    "Нажми <b>«Играть»</b>, чтобы открыть приложение 👇";

  bot.sendMessage(msg.chat.id, text, {
    parse_mode: "HTML",
    reply_markup: mainKeyboard()
  });
});

bot.onText(/\/admin/, async (msg) => {
  if (msg.from.id !== ADMIN_ID) return;
  const state = await loadState();
  const usersCount = Object.keys(state.users).length;
  const pendingCount = state.transactions.filter((t) => t.status === "pending").length;

  bot.sendMessage(
    msg.chat.id,
    `👑 <b>Админ-панель RubUP</b>\n\n` +
      `👥 Игроков: <b>${usersCount}</b>\n` +
      `⏳ Ожидающих заявок: <b>${pendingCount}</b>\n` +
      `💼 Кошелёк GRAM: <code>${GRAM_WALLET}</code>\n\n` +
      `Выдать баланс вручную:\n<code>/give ID СУММА</code>`,
    { parse_mode: "HTML" }
  );
});

bot.onText(/\/give\s+(\d+)\s+([0-9.]+)/, async (msg, match) => {
  if (msg.from.id !== ADMIN_ID) return;
  const uid = Number(match[1]);
  const amount = Number(match[2]);
  await getOrCreateUser(uid);
  const state = await loadState();
  state.users[String(uid)].balance = Number((state.users[String(uid)].balance + amount).toFixed(2));
  await saveState(state);

  bot.sendMessage(msg.chat.id, `✅ Начислено <b>${amount.toFixed(2)} ₽</b> игроку <code>${uid}</code>`, {
    parse_mode: "HTML"
  });
  bot.sendMessage(uid, `💰 Администратор начислил вам <b>${amount.toFixed(2)} ₽</b>!`, {
    parse_mode: "HTML"
  }).catch(() => {});
});

bot.on("callback_query", async (query) => {
  if (query.from.id !== ADMIN_ID) {
    return bot.answerCallbackQuery(query.id, { text: "Нет доступа", show_alert: true });
  }
  const data = query.data || "";
  if (!data.startsWith("tx_")) return;

  const [, action, txIdStr] = data.split("_");
  const txId = Number(txIdStr);
  const state = await loadState();
  const tx = state.transactions.find((t) => t.txId === txId);

  if (!tx) {
    return bot.answerCallbackQuery(query.id, { text: "Заявка не найдена", show_alert: true });
  }
  if (tx.status !== "pending") {
    return bot.answerCallbackQuery(query.id, { text: `Уже обработано (${tx.status})`, show_alert: true });
  }

  const user = state.users[String(tx.userId)];

  if (action === "approve") {
    tx.status = "approved";
    if (tx.txType === "deposit" && user) {
      const bonus = Number((tx.amountRub * (DEPOSIT_BONUS / 100)).toFixed(2));
      const total = Number((tx.amountRub + bonus).toFixed(2));
      user.balance = Number((user.balance + total).toFixed(2));
      await saveState(state);

      bot.editMessageText(
        `${query.message.text}\n\n✅ ПОДТВЕРЖДЕНО (+${total.toFixed(2)} ₽ с бонусом)`,
        { chat_id: query.message.chat.id, message_id: query.message.message_id }
      ).catch(() => {});

      bot.sendMessage(
        tx.userId,
        `✅ Ваше пополнение <b>#${txId}</b> подтверждено!\nНачислено: <b>${total.toFixed(2)} ₽</b> (вкл. бонус +${DEPOSIT_BONUS}%).`,
        { parse_mode: "HTML" }
      ).catch(() => {});
    } else {
      await saveState(state);
      bot.editMessageText(
        `${query.message.text}\n\n✅ ВЫПЛАЧЕНО / ОТПРАВЛЕНО`,
        { chat_id: query.message.chat.id, message_id: query.message.message_id }
      ).catch(() => {});

      bot.sendMessage(
        tx.userId,
        `✅ Ваша заявка на вывод <b>#${txId}</b> успешно выполнена!`,
        { parse_mode: "HTML" }
      ).catch(() => {});
    }
  } else if (action === "reject") {
    tx.status = "rejected";
    if (tx.txType === "withdraw_gram" && user) {
      user.balance = Number((user.balance + tx.amountRub).toFixed(2));
    } else if (tx.txType === "withdraw_nft" && tx.invId) {
      const item = state.inventory.find((i) => i.invId === tx.invId);
      if (item) item.status = "active";
    }
    await saveState(state);

    bot.editMessageText(
      `${query.message.text}\n\n❌ ОТКЛОНЕНО`,
      { chat_id: query.message.chat.id, message_id: query.message.message_id }
    ).catch(() => {});

    bot.sendMessage(
      tx.userId,
      `❌ Заявка <b>#${txId}</b> отклонена администратором. Средства или подарок возвращены.`,
      { parse_mode: "HTML" }
    ).catch(() => {});
  }

  bot.answerCallbackQuery(query.id, { text: "Готово" });
});

// ================= API ДЛЯ MINI APP =================

app.post("/api/state", async (req, res) => {
  const { userId, username, firstName } = req.body;
  if (!userId) return res.status(400).json({ error: "userId required" });

  const user = await getOrCreateUser(userId, username, firstName);
  const state = await loadState();
  const inventory = getUserInventory(state, userId);
  const claimedTasks = state.tasksClaimed[String(userId)] || [];

  res.json({
    user,
    inventory,
    nfts: TELEGRAM_NFTS,
    cases: CASES_CATALOG,
    live: state.liveFeed,
    claimedTasks,
    config: {
      gramWallet: GRAM_WALLET,
      gramRateRub: GRAM_RATE_RUB,
      depositBonus: DEPOSIT_BONUS,
      online: 3200 + Math.floor(Math.random() * 280)
    }
  });
});

app.post("/api/upgrade", async (req, res) => {
  const { userId, targetNftId, betRub, invId } = req.body;
  const target = NFT_BY_ID[targetNftId];
  if (!target) return res.status(400).json({ error: "NFT не найден" });

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  let stakeValue = 0;
  if (invId) {
    const invItem = state.inventory.find(
      (i) => i.invId === Number(invId) && Number(i.userId) === Number(userId) && i.status === "active"
    );
    if (!invItem) return res.status(400).json({ error: "Предмет не найден в инвентаре" });
    stakeValue = Number(NFT_BY_ID[invItem.nftId].price);
    invItem.status = "used";
  } else {
    stakeValue = Number(Number(betRub || 0).toFixed(2));
    if (stakeValue < 5) return res.status(400).json({ error: "Минимальная ставка 5 ₽" });
    if (user.balance < stakeValue) return res.status(400).json({ error: "Недостаточно средств на балансе" });
    user.balance = Number((user.balance - stakeValue).toFixed(2));
  }

  const targetPrice = Number(target.price);
  if (targetPrice <= stakeValue * 1.05) {
    return res.status(400).json({ error: "Выберите подарок дороже ставки" });
  }

  const chance = Number(Math.min(80, Math.max(1, (stakeValue / targetPrice) * 94)).toFixed(2));
  user.nonce += 1;
  const roll = provablyFairRoll(user.serverSeed, user.clientSeed, user.nonce);
  const win = roll <= chance;

  user.totalWagered = Number((user.totalWagered + stakeValue).toFixed(2));
  user.gamesPlayed += 1;
  user.rakeback = Number((user.rakeback + stakeValue * 0.005).toFixed(2));

  if (win) {
    user.totalWon = Number((user.totalWon + targetPrice).toFixed(2));
    grantNft(state, userId, target.id);
    pushLiveEvent(state, user.firstName, "Апгрейд", target.name, target.emoji, targetPrice);
  }

  await saveState(state);
  res.json({
    win,
    chance,
    roll: Number(roll.toFixed(2)),
    target,
    user,
    inventory: getUserInventory(state, userId)
  });
});

app.post("/api/case/open", async (req, res) => {
  const { userId, caseId } = req.body;
  const box = CASES_CATALOG.find((c) => c.id === caseId);
  if (!box) return res.status(400).json({ error: "Кейс не найден" });

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  const now = Date.now();
  if (box.price === 0) {
    if (now - (user.lastFreeCase || 0) < 86400000) {
      const hoursLeft = Math.ceil((86400000 - (now - user.lastFreeCase)) / 3600000);
      return res.status(400).json({ error: `Доступно через ${hoursLeft} ч.` });
    }
    user.lastFreeCase = now;
  } else {
    if (user.balance < box.price) return res.status(400).json({ error: "Недостаточно средств" });
    user.balance = Number((user.balance - box.price).toFixed(2));
    user.totalWagered = Number((user.totalWagered + box.price).toFixed(2));
    user.gamesPlayed += 1;
  }

  const pool = box.items.map((id) => NFT_BY_ID[id]);
  const weights = pool.map((item) => 1 / Math.pow(item.price, 0.72));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * totalW;
  let wonNft = pool[0];
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      wonNft = pool[i];
      break;
    }
  }

  grantNft(state, userId, wonNft.id);
  pushLiveEvent(state, user.firstName, "Кейсы", wonNft.name, wonNft.emoji, wonNft.price);
  await saveState(state);

  res.json({
    wonNft,
    user,
    inventory: getUserInventory(state, userId)
  });
});

app.post("/api/inventory/sell", async (req, res) => {
  const { userId, invId } = req.body;
  const state = await loadState();
  const user = state.users[String(userId)];
  const item = state.inventory.find(
    (i) => i.invId === Number(invId) && Number(i.userId) === Number(userId) && i.status === "active"
  );
  if (!user || !item) return res.status(400).json({ error: "Предмет не найден" });

  const nft = NFT_BY_ID[item.nftId];
  item.status = "sold";
  user.balance = Number((user.balance + nft.price).toFixed(2));
  await saveState(state);

  res.json({
    soldPrice: nft.price,
    user,
    inventory: getUserInventory(state, userId)
  });
});

app.post("/api/game/play", async (req, res) => {
  const { userId, game, bet, targetMult } = req.body;
  const stake = Number(Number(bet || 0).toFixed(2));
  const mult = Math.max(1.1, Math.min(50, Number(targetMult || 2)));
  if (stake < 5) return res.status(400).json({ error: "Минимальная ставка 5 ₽" });

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user || user.balance < stake) return res.status(400).json({ error: "Недостаточно средств" });

  const chance = Math.min(90, 94 / mult);
  user.nonce += 1;
  const roll = provablyFairRoll(user.serverSeed, user.clientSeed, user.nonce);
  const win = roll <= chance;
  const payout = win ? Number((stake * mult).toFixed(2)) : 0;

  user.balance = Number((user.balance - stake + payout).toFixed(2));
  user.totalWagered = Number((user.totalWagered + stake).toFixed(2));
  user.totalWon = Number((user.totalWon + payout).toFixed(2));
  user.gamesPlayed += 1;
  user.rakeback = Number((user.rakeback + stake * 0.005).toFixed(2));

  if (win) {
    pushLiveEvent(state, user.firstName, game || "Игра", `x${mult.toFixed(2)}`, "🔥", payout);
  }
  await saveState(state);

  res.json({
    win,
    payout,
    crashPoint: Number((win ? mult : Math.max(1.0, mult * (0.35 + Math.random() * 0.55))).toFixed(2)),
    user
  });
});

app.post("/api/deposit", async (req, res) => {
  const { userId, amountGram, comment } = req.body;
  const gram = Number(amountGram || 0);
  if (gram < 1) return res.status(400).json({ error: "Минимум 1 GRAM" });

  const user = await getOrCreateUser(userId);
  const state = await loadState();
  const rub = Number((gram * GRAM_RATE_RUB).toFixed(2));
  const txId = state.nextTxId++;

  state.transactions.push({
    txId,
    userId: Number(userId),
    txType: "deposit",
    amountRub: rub,
    amountGram: gram,
    walletOrTag: GRAM_WALLET,
    comment: String(comment || ""),
    status: "pending",
    createdAt: Date.now()
  });
  await saveState(state);

  bot.sendMessage(
    ADMIN_ID,
    `💳 <b>НОВАЯ ЗАЯВКА НА ПОПОЛНЕНИЕ #${txId}</b>\n\n` +
      `👤 Игрок: <b>${user.firstName}</b> (@${user.username || "нет"})\n` +
      `🆔 ID: <code>${userId}</code>\n` +
      `💎 Сумма: <b>${gram} GRAM</b> (~<b>${rub.toFixed(2)} ₽</b>)\n` +
      `🎁 С бонусом +${DEPOSIT_BONUS}%: <b>${(rub * (1 + DEPOSIT_BONUS / 100)).toFixed(2)} ₽</b>\n` +
      `📝 Комментарий / TX: <code>${comment || "не указан"}</code>`,
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [[
          { text: `✅ Подтвердить (+${DEPOSIT_BONUS}%)`, callback_data: `tx_approve_${txId}` },
          { text: "❌ Отклонить", callback_data: `tx_reject_${txId}` }
        ]]
      }
    }
  ).catch(() => {});

  res.json({ ok: true, txId });
});

app.post("/api/withdraw", async (req, res) => {
  const { userId, withdrawType, amountRub, walletOrTag, invId } = req.body;
  if (!walletOrTag || !String(walletOrTag).trim()) {
    return res.status(400).json({ error: "Укажите кошелёк GRAM или @username" });
  }

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  const txId = state.nextTxId++;
  let adminText = "";

  if (withdrawType === "gram") {
    const rub = Number(Number(amountRub || 0).toFixed(2));
    if (rub < 100) return res.status(400).json({ error: "Минимальный вывод — 100 ₽" });
    if (user.balance < rub) return res.status(400).json({ error: "Недостаточно средств" });

    const gram = Number((rub / GRAM_RATE_RUB).toFixed(2));
    user.balance = Number((user.balance - rub).toFixed(2));
    state.transactions.push({
      txId,
      userId: Number(userId),
      txType: "withdraw_gram",
      amountRub: rub,
      amountGram: gram,
      walletOrTag: String(walletOrTag).trim(),
      status: "pending",
      createdAt: Date.now()
    });
    adminText =
      `📤 <b>ЗАЯВКА НА ВЫВОД GRAM #${txId}</b>\n\n` +
      `👤 Игрок: <b>${user.firstName}</b> (@${user.username || "нет"})\n` +
      `🆔 ID: <code>${userId}</code>\n` +
      `💰 Сумма: <b>${rub.toFixed(2)} ₽</b> (~<b>${gram} GRAM</b>)\n` +
      `💼 Кошелёк:\n<code>${String(walletOrTag).trim()}</code>`;
  } else if (withdrawType === "nft") {
    const item = state.inventory.find(
      (i) => i.invId === Number(invId) && Number(i.userId) === Number(userId) && i.status === "active"
    );
    if (!item) return res.status(400).json({ error: "NFT не найден в инвентаре" });

    const nft = NFT_BY_ID[item.nftId];
    item.status = "withdrawing";
    state.transactions.push({
      txId,
      userId: Number(userId),
      txType: "withdraw_nft",
      amountRub: nft.price,
      walletOrTag: String(walletOrTag).trim(),
      invId: item.invId,
      status: "pending",
      createdAt: Date.now()
    });
    adminText =
      `🎁 <b>ЗАЯВКА НА ВЫВОД NFT-ПОДАРКА #${txId}</b>\n\n` +
      `👤 Игрок: <b>${user.firstName}</b> (@${user.username || "нет"})\n` +
      `🆔 ID: <code>${userId}</code>\n` +
      `🏆 Подарок: <b>${nft.emoji} ${nft.name}</b> (${nft.price} ₽)\n` +
      `📨 Кому отправить: <code>${String(walletOrTag).trim()}</code>`;
  } else {
    return res.status(400).json({ error: "Неверный тип вывода" });
  }

  await saveState(state);

  bot.sendMessage(ADMIN_ID, adminText, {
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [[
        { text: "✅ Выплачено", callback_data: `tx_approve_${txId}` },
        { text: "❌ Отклонить", callback_data: `tx_reject_${txId}` }
      ]]
    }
  }).catch(() => {});

  res.json({
    ok: true,
    txId,
    user,
    inventory: getUserInventory(state, userId)
  });
});

app.post("/api/task/claim", async (req, res) => {
  const { userId, taskId } = req.body;
  const rewards = {
    welcome_bonus: 15,
    first_upgrade: 25,
    invite_friend: 50,
    play_5_games: 40
  };
  if (!rewards[taskId]) return res.status(400).json({ error: "Задание не найдено" });

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });
  if (taskId === "play_5_games" && user.gamesPlayed < 5) {
    return res.status(400).json({ error: "Сначала сыграйте 5 игр" });
  }

  const key = String(userId);
  state.tasksClaimed[key] = state.tasksClaimed[key] || [];
  if (state.tasksClaimed[key].includes(taskId)) {
    return res.status(400).json({ error: "Награда уже получена" });
  }

  state.tasksClaimed[key].push(taskId);
  user.balance = Number((user.balance + rewards[taskId]).toFixed(2));
  await saveState(state);

  res.json({ reward: rewards[taskId], user });
});

app.post("/api/promo", async (req, res) => {
  const { userId, code } = req.body;
  const clean = String(code || "").trim().toUpperCase();
  const promos = { RUBUP: 30, NFT2026: 50, START: 20 };
  if (!promos[clean]) return res.status(400).json({ error: "Промокод не найден" });

  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  const key = String(userId);
  state.promoUsed[key] = state.promoUsed[key] || [];
  if (state.promoUsed[key].includes(clean)) {
    return res.status(400).json({ error: "Промокод уже использован" });
  }

  state.promoUsed[key].push(clean);
  user.balance = Number((user.balance + promos[clean]).toFixed(2));
  await saveState(state);

  res.json({ reward: promos[clean], user });
});

app.post("/api/rakeback/claim", async (req, res) => {
  const { userId } = req.body;
  const state = await loadState();
  const user = state.users[String(userId)];
  if (!user || user.rakeback < 1) return res.status(400).json({ error: "Минимум для сбора — 1 ₽" });

  const claimed = Number(user.rakeback.toFixed(2));
  user.balance = Number((user.balance + claimed).toFixed(2));
  user.rakeback = 0;
  await saveState(state);

  res.json({ claimed, user });
});

app.listen(PORT, () => {
  console.log(`RubUP server running on port ${PORT}`);
});