/**
 * 生成验证题（当前使用）
 * 随机从两种题型中出一种：四则运算 / emoji 计数，真人一眼就能看懂。
 * 两者都返回 { question, answer }，answer 统一为两位数字字符串，兼容选项与校验逻辑。
 */
function generateMathProblem() {
  // 50% 概率出 emoji 计数题，50% 出四则运算题
  if (Math.random() < 0.5) {
    return generateEmojiCountProblem();
  }

  const ops = ['+', '-', '*', '/'];
  const op = ops[Math.floor(Math.random() * ops.length)];

  let a, b, result;

  switch (op) {
    case '+': {
      // 两位数相加，结果不超过 99
      do {
        a = Math.floor(Math.random() * 90) + 10; // 10-99
        b = Math.floor(Math.random() * 90) + 10; // 10-99
      } while (a + b > 99);
      result = a + b;
      break;
    }
    case '-': {
      // 大数减小数，结果非负
      a = Math.floor(Math.random() * 90) + 10; // 10-99
      b = Math.floor(Math.random() * a) + 1;   // 1-a
      result = a - b;
      break;
    }
    case '*': {
      // 一位数乘一位数，结果 4-81
      a = Math.floor(Math.random() * 8) + 2; // 2-9
      b = Math.floor(Math.random() * 8) + 2; // 2-9
      result = a * b;
      break;
    }
    case '/': {
      // 整除：被除数 = 除数 × 商
      b = Math.floor(Math.random() * 8) + 2;     // 除数 2-9
      result = Math.floor(Math.random() * 8) + 2; // 商 2-9
      a = b * result;
      break;
    }
  }

  const symbol = { '+': '+', '-': '-', '*': '×', '/': '÷' }[op];
  const question = `${a} ${symbol} ${b} = ?`;
  return {
    question: question,
    answer: String(result).padStart(2, '0')
  };
}

/**
 * 生成 emoji 计数题
 * 一行 5~8 个混合 emoji，目标是数出其中某一种的数量（1~4 个），真人一眼即可数清。
 */
function generateEmojiCountProblem() {
  // 可用 emoji 池，保证字符宽度接近、视觉整齐
  const emojiPool = ['🍎', '🍌', '🍊', '🍇', '🍒', '🍓'];
  
  // 随机选一种作为"目标 emoji"
  const target = emojiPool[Math.floor(Math.random() * emojiPool.length)];
  // 目标的出现次数控制在 1~4（真实好数）
  const targetCount = Math.floor(Math.random() * 4) + 1;
  // 总共 5~8 个
  const total = 5 + Math.floor(Math.random() * 4);
  // 干扰种类（从剩余 emoji 中随机再挑 1~2 种，让区分度适中）
  const distractors = emojiPool
    .filter(e => e !== target)
    .sort(() => Math.random() - 0.5)
    .slice(0, 1 + Math.floor(Math.random() * 2));

  // 组装：先放 targetCount 个目标，再随机补满到 total 个干扰项，最后洗牌打乱位置
  const items = [];
  for (let i = 0; i < targetCount; i++) items.push(target);
  while (items.length < total) {
    items.push(distractors[Math.floor(Math.random() * distractors.length)]);
  }
  items.sort(() => Math.random() - 0.5);

  // 两行展示，避免一行过长
  const rowLen = Math.ceil(items.length / 2);
  const emojiRow1 = items.slice(0, rowLen).join(' ');
  const emojiRow2 = items.slice(rowLen).join(' ');

  return {
    question: `${emojiRow1}\n${emojiRow2}\n\n这些 emoji 里有多少个 ${target}？`,
    answer: String(targetCount).padStart(2, '0')
  };
}

/* ============================================================
 * 【旧版验证题】基于时间的数学题（暂时注释保留，可随时放开）
 * 如需恢复旧版：
 *   1. 删除上方"生成简单数学验证题"函数整体；
 *   2. 取消下方这段的注释即可。
 * 原逻辑：使用 Intl.DateTimeFormat 获取指定时区的时间，
 * 选取 HHMM 中两位数字各加随机值，超过10取个位数，组成答案。
 * ============================================================
function generateMathProblem() {
  // 使用 Intl.DateTimeFormat 获取指定时区的时间
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  
  // 解析格式化后的时间部分
  const parts = formatter.formatToParts(new Date());
  const timeObj = {};
  parts.forEach(part => {
    if (part.type !== 'literal') {
      timeObj[part.type] = part.value;
    }
  });
  
  // ✨ 改进 1：只取 HHmm（4位数字），不取秒
  const timeDigits = timeObj.hour + timeObj.minute;
  
  // 随机选取两个不同的位置
  let pos1 = Math.floor(Math.random() * timeDigits.length);
  let pos2 = Math.floor(Math.random() * timeDigits.length);
  while (pos2 === pos1) {
    pos2 = Math.floor(Math.random() * timeDigits.length);
  }
  
  // ✨ 随机生成两个不同的加值
  let addValue1 = Math.floor(Math.random() * (VERIFY_ADD_VALUE_MAX - VERIFY_ADD_VALUE_MIN + 1)) + VERIFY_ADD_VALUE_MIN;
  let addValue2 = Math.floor(Math.random() * (VERIFY_ADD_VALUE_MAX - VERIFY_ADD_VALUE_MIN + 1)) + VERIFY_ADD_VALUE_MIN;
  while (addValue2 === addValue1) {
    addValue2 = Math.floor(Math.random() * (VERIFY_ADD_VALUE_MAX - VERIFY_ADD_VALUE_MIN + 1)) + VERIFY_ADD_VALUE_MIN;
  }
  
  // 获取两个数字
  const digit1 = parseInt(timeDigits[pos1]);
  const digit2 = parseInt(timeDigits[pos2]);
  
  // 计算答案（超过10则取个位数）
  const result1 = (digit1 + addValue1) % 10;
  const result2 = (digit2 + addValue2) % 10;
  
  // ✨ 使用模板字符串保留前导0
  const answer = `${result1}${result2}`;
  
  // ✨ 改进 2：隐藏具体时间，只显示"UTC+8时间"提示
  const question = `以UTC+8时间的 时分（HHMM格式，仅数字）四位数字的\n\n第${pos1 + 1}位数字 + ${addValue1} = ?\n第${pos2 + 1}位数字 + ${addValue2} = ?\n\n按顺序组成两位数即为答案`;
  
  return { 
    question: question, 
    answer: answer
  };
}
 ============================================================ */


/**
 * 常量配置和环境变量初始化
 */
let TOKEN, WEBHOOK, SECRET, ADMIN_UID, db;

const NOTIFY_INTERVAL = 24 * 3600 * 1000;  // ⏱️ 24小时通知间隔
const fraudDb = 'https://raw.githubusercontent.com/lidengfengb-cpu/my-telegram-bot/main/data/fraud.db';
const notificationUrl = 'https://raw.githubusercontent.com/lidengfengb-cpu/my-telegram-bot/main/data/notification.txt';
const enable_notification = false;  // 🔕 通知功能开关（false=关闭，改为 true 后超间隔会提醒管理员）
const FRAUD_CACHE_TTL = 600000;     // ⏱️ 诈骗名单缓存时长：10 分钟
const MAX_VERIFY_ATTEMPTS = 3;  // 🔢 最多尝试3次（防止脚本穷举6个按钮）
const BLOCK_COOLDOWN_MS = 2 * 60 * 1000;  // ⏱️ 答错3次后的冷却时间：2 分钟（冷却结束后可重新验证）
const VERIFICATION_TTL = 300;  // ⏱️ 验证码过期时间：5分钟（300秒）
const VERIFIED_TTL = 259200;  // ⏱️ 验证成功有效期：3天（259200秒）
const VERIFY_REMIND_COOLDOWN_MS = 15 * 1000;  // ⏱️ 未验证状态连续发消息（如相册）的提醒节流：15 秒
const SPAM_KEYWORDS_MAP_KEY = 'config-spam-keywords';
const DEFAULT_SPAM_KEYWORDS = [
  '@kuai',
  '快搜百万',
  '拉新盛典',
  '购买广告',
  '锁定低价',
  '退订广告',
  '5折优惠券'
];

/**
 * 处理请求的主入口
 */
function initConfig(env) {
  TOKEN = env.BOT_TOKEN;
  SECRET = env.BOT_SECRET;
  ADMIN_UID = env.ADMIN_UID;
  WEBHOOK = '/endpoint';
  
  if (!TOKEN || !SECRET || !ADMIN_UID) {
    throw new Error('❌ 环境变量未配置: BOT_TOKEN, BOT_SECRET, ADMIN_UID');
  }
}

/**
 * 校验是否为管理员发起的接口请求（复用 BOT_SECRET 作为管理口令）
 * 支持两种传参方式：URL 查询参数 ?token=xxx，或请求头 X-Admin-Token: xxx
 */
function isAdminRequest(request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token') || request.headers.get('X-Admin-Token');
  return token === SECRET;
}

/**
 * D1 数据库操作类
 */
class Database {
  constructor(d1) {
    this.d1 = d1;
  }

  // 白名单操作
  async isWhitelisted(userId) {
    const result = await this.d1.prepare(
      'SELECT user_id FROM whitelist WHERE user_id = ?'
    ).bind(userId.toString()).first();
    
    return !!result;
  }

  async addWhitelist(userId) {
    await this.d1.prepare(
      'INSERT OR IGNORE INTO whitelist (user_id, created_at) VALUES (?, ?)'
    ).bind(userId.toString(), Date.now()).run();
  }

  async removeWhitelist(userId) {
    await this.d1.prepare(
      'DELETE FROM whitelist WHERE user_id = ?'
    ).bind(userId.toString()).run();
  }

  async getWhitelist() {
    const result = await this.d1.prepare(
      'SELECT user_id FROM whitelist ORDER BY created_at DESC'
    ).all();
    
    return result.results || [];
  }

  // 验证状态操作
  async getVerificationState(userId) {
    // ✨ 改进：直接在 SQL 中过滤过期数据，更高效
    const result = await this.d1.prepare(
      'SELECT answer, attempts, created_at FROM verification WHERE user_id = ? AND created_at > ?'
    ).bind(userId.toString(), Date.now() - VERIFICATION_TTL * 1000).first();
    
    return result || null;
  }

  async setVerification(userId, answer, attempts = 0, createdAt = Date.now()) {
    await this.d1.prepare(
      'INSERT OR REPLACE INTO verification (user_id, answer, attempts, created_at) VALUES (?, ?, ?, ?)'
    ).bind(userId.toString(), answer, attempts, createdAt).run();
  }

  async deleteVerification(userId) {
    await this.d1.prepare(
      'DELETE FROM verification WHERE user_id = ?'
    ).bind(userId.toString()).run();
  }

  // 定期清理已过期的临时验证记录（不动白名单、黑名单及历史消息映射）
  async cleanupExpiredVerificationData() {
    const now = Date.now();
    await Promise.all([
      this.d1.prepare('DELETE FROM verification WHERE created_at <= ?').bind(now - VERIFICATION_TTL * 1000).run(),
      this.d1.prepare('DELETE FROM verified_users WHERE expiry_time <= ?').bind(now).run(),
      this.d1.prepare('DELETE FROM verification_cooldowns WHERE cooldown_until <= ?').bind(now).run()
    ]);
  }

  // 验证成功状态
  async isVerified(userId) {
    const result = await this.d1.prepare(
      'SELECT user_id FROM verified_users WHERE user_id = ? AND expiry_time > ?'
    ).bind(userId.toString(), Date.now()).first();
    
    return !!result;
  }

  async setVerified(userId, expirationTtl = VERIFIED_TTL) {
    const expiryTime = Date.now() + (expirationTtl * 1000);
    await this.d1.prepare(
      'INSERT OR REPLACE INTO verified_users (user_id, expiry_time) VALUES (?, ?)'
    ).bind(userId.toString(), expiryTime).run();
  }

  async deleteVerified(userId) {
    await this.d1.prepare(
      'DELETE FROM verified_users WHERE user_id = ?'
    ).bind(userId.toString()).run();
  }

  // 屏蔽用户操作
  async isBlocked(userId) {
    const result = await this.d1.prepare(
      'SELECT user_id FROM blocked_users WHERE user_id = ?'
    ).bind(userId.toString()).first();
    
    return !!result;
  }

  async blockUser(userId) {
    await this.d1.prepare(
      'INSERT OR IGNORE INTO blocked_users (user_id, blocked_at) VALUES (?, ?)'
    ).bind(userId.toString(), Date.now()).run();
  }

  async unblockUser(userId) {
    await this.d1.prepare(
      'DELETE FROM blocked_users WHERE user_id = ?'
    ).bind(userId.toString()).run();
  }

  // 验证冷却（答错次数超标后的临时屏蔽）操作
  async setCooldown(userId, untilMs) {
    await this.d1.prepare(
      'INSERT OR REPLACE INTO verification_cooldowns (user_id, cooldown_until) VALUES (?, ?)'
    ).bind(userId.toString(), untilMs).run();
  }

  async deleteCooldown(userId) {
    await this.d1.prepare(
      'DELETE FROM verification_cooldowns WHERE user_id = ?'
    ).bind(userId.toString()).run();
  }

  async getCooldownRemaining(userId) {
    const result = await this.d1.prepare(
      'SELECT cooldown_until FROM verification_cooldowns WHERE user_id = ?'
    ).bind(userId.toString()).first();

    if (!result) return 0;

    const remaining = result.cooldown_until - Date.now();
    if (remaining <= 0) {
      // 冷却已结束，自动清除记录
      await this.d1.prepare(
        'DELETE FROM verification_cooldowns WHERE user_id = ?'
      ).bind(userId.toString()).run();
      return 0;
    }
    return remaining;
  }

  // 消息映射操作
  async getMessageMap(key) {
    const result = await this.d1.prepare(
      'SELECT mapped_value FROM message_mappings WHERE mapping_key = ?'
    ).bind(key).first();
    
    return result?.mapped_value || null;
  }

  async setMessageMap(key, value) {
    await this.d1.prepare(
      'INSERT OR REPLACE INTO message_mappings (mapping_key, mapped_value, created_at) VALUES (?, ?, ?)'
    ).bind(key, value, Date.now()).run();
  }

  // 自定义广告屏蔽词操作（复用 message_mappings 表，无需额外建表即可兼容已部署环境）
  async getCustomSpamKeywords() {
    const raw = await this.getMessageMap(SPAM_KEYWORDS_MAP_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async setCustomSpamKeywords(keywords) {
    await this.setMessageMap(SPAM_KEYWORDS_MAP_KEY, JSON.stringify(keywords));
  }

  // 消息时间戳操作
  async getLastMessageTime(userId) {
    const result = await this.d1.prepare(
      'SELECT last_message_time FROM message_rates WHERE user_id = ?'
    ).bind(userId.toString()).first();
    
    return result?.last_message_time || 0;
  }

  async setLastMessageTime(userId, timestamp) {
    await this.d1.prepare(
      'INSERT OR REPLACE INTO message_rates (user_id, last_message_time) VALUES (?, ?)'
    ).bind(userId.toString(), timestamp).run();
  }
}

/**
 * 构建 Telegram API URL
 */
function apiUrl(methodName, params = null) {
  let query = '';
  if (params) {
    query = '?' + new URLSearchParams(params).toString();
  }
  return `https://api.telegram.org/bot${TOKEN}/${methodName}${query}`;
}

/**
 * 发送 Telegram 请求
 */
async function requestTelegram(methodName, body, params = null) {
  const res = await fetch(apiUrl(methodName, params), body);
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: false, error_code: res.status, description: text };
  }
}

/**
 * HTML 特殊字符转义，避免动态内容含 <&> 时导致 parse_mode: 'HTML' 发送失败
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * 构建请求体
 */
function makeReqBody(body) {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  };
}

/**
 * 发送消息
 */
function sendMessage(msg = {}) {
  return requestTelegram('sendMessage', makeReqBody(msg));
}

/**
 * 复制消息
 */
function copyMessage(msg = {}) {
  return requestTelegram('copyMessage', makeReqBody(msg));
}

/**
 * 转发消息
 */
function forwardMessage(msg) {
  return requestTelegram('forwardMessage', makeReqBody(msg));
}

/**
 * Webhook 监听 (Cloudflare Workers)
 */
export default {
  async fetch(request, env, ctx) {
    // 初始化配置
    initConfig(env);
    
    // 初始化数据库
    if (!db && env.lan) {
      db = new Database(env.lan);
    }
    
    const url = new URL(request.url);
    
    if (url.pathname === WEBHOOK) {
      return handleWebhook(request, ctx);
    } else if (url.pathname === '/registerWebhook') {
      return isAdminRequest(request) ? registerWebhook(url) : new Response('Unauthorized', { status: 403 });
    } else if (url.pathname === '/unRegisterWebhook') {
      return isAdminRequest(request) ? unRegisterWebhook() : new Response('Unauthorized', { status: 403 });
    } else if (url.pathname === '/initDatabase') {
      return isAdminRequest(request) ? initDatabase(env.lan) : new Response('Unauthorized', { status: 403 });
    } else {
      return new Response('No handler for this request', { status: 404 });
    }
  }
};

/**
 * 处理 Webhook
 */
let commandsPromise = null;

/**
 * 注册 bot 命令菜单（输入框左侧点 "/" 可见）。
 * 这样用户点击即可发送 /start，无需手动输入。
 */
function ensureBotCommands() {
  if (commandsPromise) return commandsPromise;

  // 普通用户命令菜单：输入框左侧点 "/" 只显示 start
  const setUserCommands = requestTelegram('setMyCommands', makeReqBody({
    commands: [
      { command: 'start', description: '开始使用 / 重新验证' }
    ]
  }));

  // 管理员专属命令菜单：scope 限定为管理员（ADMIN_UID）单独生效
  const setAdminCommands = requestTelegram('setMyCommands', makeReqBody({
    commands: [
      { command: 'start', description: '开始使用 / 状态检查' },
      { command: 'info', description: '查询访客状态与 UID (可带 UID)' },
      { command: 'unverify', description: '重置访客验证状态 (可带 UID)' },
      { command: 'addspam', description: '添加广告屏蔽词' },
      { command: 'delspam', description: '删除自定义广告屏蔽词' },
      { command: 'listspam', description: '查看所有广告屏蔽词' },
      { command: 'block', description: '屏蔽用户 (可带 UID)' },
      { command: 'unblock', description: '解除屏蔽 (可带 UID)' },
      { command: 'checkblock', description: '查询屏蔽状态 (可带 UID)' },
      { command: 'addwhite', description: '添加白名单 (可带 UID)' },
      { command: 'removewhite', description: '移除白名单 (可带 UID)' },
      { command: 'checkwhite', description: '查询白名单 (可带 UID)' },
      { command: 'listwhite', description: '列出所有白名单' }
    ],
    scope: { type: 'chat', chat_id: parseInt(ADMIN_UID) }
  }));

  commandsPromise = Promise.all([setUserCommands, setAdminCommands]).catch(err => {
    console.error('注册 bot 命令菜单失败:', err);
    commandsPromise = null; // 失败后允许下次重试
  });
  return commandsPromise;
}

async function handleWebhook(request, ctx) {
  if (request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== SECRET) {
    return new Response('Unauthorized', { status: 403 });
  }
  
  try {
    const update = await request.json();
    ctx.waitUntil(onUpdate(update));
    return new Response('Ok');
  } catch (err) {
    console.error('❌ 处理 Webhook 错误:', err);
    return new Response('Error: ' + err.message, { status: 500 });
  }
}

/**
 * 处理消息
 */
async function onMessage(message) {
  // 仅响应私聊消息，忽略群组或频道消息
  if (!message?.chat || message.chat.type !== 'private') {
    return;
  }

  const chatId = message.chat.id.toString();
  const text = message.text || '';

  // /start 命令（兼容带参数启动链接及 @bot 后缀）
  if (/^\/start(?:@[a-zA-Z0-9_]+)?(?:\s|$)/.test(text)) {
    ensureBotCommands();

    if (chatId === ADMIN_UID) {
      return sendMessage({
        chat_id: chatId,
        text: '<b>👑 管理员你好！</b>机器人运行正常。\n\n你可以直接<b>回复</b>转发来的访客消息进行对话，或使用输入框左侧 <code>/</code> 菜单管理白名单、屏蔽列表与广告屏蔽词。',
        parse_mode: 'HTML'
      });
    }

    const [whitelisted, blocked, verified] = await Promise.all([
      db.isWhitelisted(chatId),
      db.isBlocked(chatId),
      db.isVerified(chatId)
    ]);

    // 被永久屏蔽的非白名单用户，发 /start 同样静默忽略
    if (!whitelisted && blocked) {
      return;
    }

    if (whitelisted || verified) {
      // ✅ 白名单或已验证用户：不再展示验证引导
      return sendMessage({
        chat_id: chatId,
        text: '<b>👋 欢迎回来！</b>你已通过验证，直接发送消息即可和我对话～',
        parse_mode: 'HTML'
      });
    }

    // 未验证用户：展示验证引导
    return sendMessage({
      chat_id: chatId,
      text: '<b>👋 你好，欢迎来访！</b>\n\n为过滤广告机器人，请先完成一道简单的验证题，通过后你的消息就会直接转达给我。\n\n<i>请发送你的问题或来意以开始验证～</i>',
      parse_mode: 'HTML'
    });
  }

  // 管理员命令与回复
  if (chatId === ADMIN_UID) {
    ensureBotCommands();

    const cmdMatch = text.match(/^\/([a-zA-Z0-9_]+)(?:@[a-zA-Z0-9_]+)?(?:\s+([\s\S]*))?$/);
    if (cmdMatch) {
      const cmd = cmdMatch[1].toLowerCase();
      const arg = (cmdMatch[2] || '').trim();
      const hasValidUidArg = !arg || /^\d+$/.test(arg);

      switch (cmd) {
        case 'info':
          return hasValidUidArg
            ? handleUserInfo(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /info <数字UID> 或回复一条转发的消息' });
        case 'unverify':
          return hasValidUidArg
            ? handleUnverify(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /unverify <数字UID> 或回复一条转发的消息' });
        case 'addwhite':
          return hasValidUidArg
            ? handleAddWhitelist(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /addwhite <数字UID> 或回复一条转发的消息' });
        case 'removewhite':
          return hasValidUidArg
            ? handleRemoveWhitelist(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /removewhite <数字UID> 或回复一条转发的消息' });
        case 'checkwhite':
          return hasValidUidArg
            ? handleCheckWhitelist(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /checkwhite <数字UID> 或回复一条转发的消息' });
        case 'listwhite':
          return !arg
            ? handleListWhitelist(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /listwhite（无需参数）' });
        case 'unblock':
          return hasValidUidArg
            ? handleUnBlock(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /unblock <数字UID> 或回复一条转发的消息' });
        case 'block':
          return hasValidUidArg
            ? handleBlock(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /block <数字UID> 或回复一条转发的消息' });
        case 'checkblock':
          return hasValidUidArg
            ? checkBlock(message)
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /checkblock <数字UID> 或回复一条转发的消息' });
        case 'addspam':
          return handleAddSpamKeyword(message);
        case 'delspam':
          return handleRemoveSpamKeyword(message);
        case 'listspam':
          return !arg
            ? handleListSpamKeywords()
            : sendMessage({ chat_id: ADMIN_UID, text: '❌ 用法: /listspam（无需参数）' });
        default:
          // 防止管理员输错斜杠命令后被当成普通回复转发给访客
          return sendMessage({
            chat_id: ADMIN_UID,
            text: `⚠️ 未识别的指令 /${cmd}（已拦截，未转发给访客）。\n发送 /start 或点击输入框左侧 "/" 查看可用指令。`
          });
      }
    }

    if (!message?.reply_to_message?.chat) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '使用方法，回复转发的消息，并发送回复消息，或指令:\n' +
              '/info [UID] - 查询访客状态与 UID\n' +
              '/unverify [UID] - 重置访客验证状态\n' +
              '/addspam <关键词> - 添加广告屏蔽词\n' +
              '/delspam <关键词> - 删除自定义屏蔽词\n' +
              '/listspam - 查看所有广告屏蔽词\n' +
              '/block [UID] - 屏蔽用户\n' +
              '/unblock [UID] - 解除屏蔽\n' +
              '/checkblock [UID] - 检查屏蔽状态\n' +
              '/addwhite [UID] - 添加到白名单\n' +
              '/removewhite [UID] - 从白名单移除\n' +
              '/checkwhite [UID] - 检查白名单状态\n' +
              '/listwhite - 列出所有白名单用户'
      });
    }

    const guestChatId = await db.getMessageMap('msg-map-' + message.reply_to_message.message_id);
    if (!guestChatId) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '⚠️ 未找到该消息对应的访客（请确保回复的是访客转发过来的消息）'
      });
    }

    const copyRes = await copyMessage({
      chat_id: guestChatId,
      from_chat_id: message.chat.id,
      message_id: message.message_id
    });
    if (!copyRes || !copyRes.ok) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: `❌ 回复发送失败（UID: ${guestChatId}）：对方可能已停用或屏蔽机器人`
      });
    }
    return copyRes;
  }

  return handleGuestMessage(message);
}

/**
 * 从消息或命令参数中提取目标 UID
 */
async function getTargetUserId(message) {
  // 优先从命令参数中获取（兼容 /cmd@bot 123456 格式）
  const text = message.text || '';
  const match = text.match(/^\/[a-zA-Z0-9_]+(?:@[a-zA-Z0-9_]+)?\s+(\d+)$/);
  if (match) {
    return match[1];
  }
  
  // 其次从回复消息中获取
  if (message.reply_to_message) {
    return await db.getMessageMap('msg-map-' + message.reply_to_message.message_id);
  }
  
  return null;
}

/**
 * 查询访客综合信息与状态
 */
async function handleUserInfo(message) {
  const guestChatId = await getTargetUserId(message);

  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /info <UID> 或回复一条转发的消息'
    });
  }

  const [whitelisted, verified, blocked, cooldownMs, fraud] = await Promise.all([
    db.isWhitelisted(guestChatId),
    db.isVerified(guestChatId),
    db.isBlocked(guestChatId),
    db.getCooldownRemaining(guestChatId),
    isFraud(guestChatId)
  ]);

  const infoText = [
    '👤 <b>访客状态信息</b>',
    `• UID: <code>${guestChatId}</code>`,
    `• 白名单: ${whitelisted ? '✅ 是' : '❌ 否'}`,
    `• 验证状态: ${whitelisted ? '✅ 免验证 (白名单)' : (verified ? '✅ 已通过验证' : '⏳ 未验证 / 已过期')}`,
    `• 屏蔽状态: ${blocked ? '⛔ 已永久屏蔽' : (cooldownMs > 0 ? `⏳ 验证冷却中 (剩余 ${Math.ceil(cooldownMs / 1000)} 秒)` : '✅ 正常')}`,
    `• 诈骗名单: ${fraud ? '⚠️ 命中诈骗数据库' : '✅ 未命中'}`
  ].join('\n');

  return sendMessage({
    chat_id: ADMIN_UID,
    text: infoText,
    parse_mode: 'HTML'
  });
}

/**
 * 重置访客验证状态（清除已验证记录、进行中题目及冷却期）
 */
async function handleUnverify(message) {
  const guestChatId = await getTargetUserId(message);

  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /unverify <UID> 或回复一条转发的消息'
    });
  }

  if (guestChatId === ADMIN_UID) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '管理员无需验证'
    });
  }

  await Promise.all([
    db.deleteVerified(guestChatId),
    db.deleteVerification(guestChatId),
    db.deleteCooldown(guestChatId)
  ]);

  const [whitelisted, blocked] = await Promise.all([
    db.isWhitelisted(guestChatId),
    db.isBlocked(guestChatId)
  ]);

  let reply = `✅ UID: ${guestChatId} 已重置验证状态，下次发消息将重新触发验证`;
  if (whitelisted) {
    reply += '\n⚠️ 注意：该用户当前在白名单中，仍会跳过验证（如需测试验证请先 /removewhite）';
  }
  if (blocked) {
    reply += '\n⚠️ 注意：该用户当前已被永久屏蔽（如需恢复使用请先 /unblock）';
  }

  return sendMessage({
    chat_id: ADMIN_UID,
    text: reply
  });
}

/**
 * 添加自定义广告屏蔽词
 */
async function handleAddSpamKeyword(message) {
  const match = (message.text || '').match(/^\/addspam(?:@[a-zA-Z0-9_]+)?\s+(.+)$/s);
  const keyword = match ? match[1].trim() : '';

  if (!keyword) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /addspam <关键词>\n例如: /addspam 优惠券'
    });
  }

  const normalized = keyword.toLowerCase();
  const isBuiltIn = DEFAULT_SPAM_KEYWORDS.some(k => k.toLowerCase() === normalized);
  if (isBuiltIn) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: `ℹ️ "${keyword}" 已在内置默认规则中`
    });
  }

  const customKeywords = await db.getCustomSpamKeywords();
  if (customKeywords.some(k => k.toLowerCase() === normalized)) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: `ℹ️ 自定义屏蔽词 "${keyword}" 已存在`
    });
  }

  customKeywords.push(keyword);
  await db.setCustomSpamKeywords(customKeywords);

  return sendMessage({
    chat_id: ADMIN_UID,
    text: `✅ 已添加广告屏蔽词: ${keyword}\n之后含该词或隐藏链接的消息将被静默拦截并自动拉黑发送者`
  });
}

/**
 * 删除自定义广告屏蔽词
 */
async function handleRemoveSpamKeyword(message) {
  const match = (message.text || '').match(/^\/delspam(?:@[a-zA-Z0-9_]+)?\s+(.+)$/s);
  const keyword = match ? match[1].trim() : '';

  if (!keyword) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /delspam <关键词>'
    });
  }

  const normalized = keyword.toLowerCase();
  const customKeywords = await db.getCustomSpamKeywords();
  const nextKeywords = customKeywords.filter(k => k.toLowerCase() !== normalized);

  if (nextKeywords.length === customKeywords.length) {
    const isBuiltIn = DEFAULT_SPAM_KEYWORDS.some(k => k.toLowerCase() === normalized);
    return sendMessage({
      chat_id: ADMIN_UID,
      text: isBuiltIn
        ? `ℹ️ "${keyword}" 属于代码内置默认规则，无法通过命令删除`
        : `❌ 未找到自定义屏蔽词: ${keyword}`
    });
  }

  await db.setCustomSpamKeywords(nextKeywords);
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `✅ 已移除自定义广告屏蔽词: ${keyword}`
  });
}

/**
 * 列出所有广告屏蔽词
 */
async function handleListSpamKeywords() {
  const customKeywords = await db.getCustomSpamKeywords();
  const builtInText = DEFAULT_SPAM_KEYWORDS.map(escapeHtml).join('、');
  const customText = customKeywords.length > 0
    ? customKeywords.map(escapeHtml).join('\n')
    : '（暂无自定义词，可用 /addspam 添加）';

  return sendMessage({
    chat_id: ADMIN_UID,
    text: `🛡️ <b>广告屏蔽词列表</b>\n\n<b>内置默认规则：</b>\n${builtInText}\n\n<b>自定义屏蔽词 (${customKeywords.length} 个)：</b>\n${customText}`,
    parse_mode: 'HTML'
  });
}

/**
 * 提取消息中的可见文本、配文、隐藏链接及转发来源信息，用于广告特征检测
 */
function extractMessageSearchText(message) {
  const parts = [];
  if (message.text) parts.push(message.text);
  if (message.caption) parts.push(message.caption);

  const allEntities = [
    ...(message.entities || []),
    ...(message.caption_entities || [])
  ];
  for (const entity of allEntities) {
    if (entity.url) parts.push(entity.url);
    if (entity.user?.username) parts.push(`@${entity.user.username}`);
  }

  if (message.link_preview_options?.url) {
    parts.push(message.link_preview_options.url);
  }

  if (message.forward_from_chat?.title) parts.push(message.forward_from_chat.title);
  if (message.forward_from_chat?.username) parts.push(`@${message.forward_from_chat.username}`);
  if (message.forward_from?.username) parts.push(`@${message.forward_from.username}`);

  if (message.forward_origin?.chat?.title) parts.push(message.forward_origin.chat.title);
  if (message.forward_origin?.chat?.username) parts.push(`@${message.forward_origin.chat.username}`);
  if (message.forward_origin?.sender_user?.username) parts.push(`@${message.forward_origin.sender_user.username}`);
  if (message.forward_origin?.sender_user_name) parts.push(message.forward_origin.sender_user_name);

  const rows = message.reply_markup?.inline_keyboard || [];
  for (const row of rows) {
    for (const btn of row) {
      if (btn.text) parts.push(btn.text);
      if (btn.url) parts.push(btn.url);
    }
  }

  // 剔除零宽字符与不可见分隔符，防止插隐形字符绕过
  return parts.join('\n').replace(/[\u200B-\u200D\uFEFF\u00AD\u2060]/g, '').toLowerCase();
}

/**
 * 检查消息是否命中广告屏蔽词（支持防插空格拆字匹配）
 */
function matchSpamKeywordFromList(message, customKeywords) {
  const content = extractMessageSearchText(message);
  if (!content) return null;

  const compactContent = content.replace(/\s+/g, '');
  const allKeywords = [...DEFAULT_SPAM_KEYWORDS, ...customKeywords];
  for (const kw of allKeywords) {
    const normKw = String(kw).replace(/[\u200B-\u200D\uFEFF\u00AD\u2060]/g, '').trim().toLowerCase();
    if (!normKw) continue;
    if (content.includes(normKw)) {
      return kw;
    }
    const compactKw = normKw.replace(/\s+/g, '');
    const hasCjk = /[\u4e00-\u9fff]/.test(compactKw);
    if ((hasCjk ? compactKw.length >= 2 : compactKw.length >= 5) && compactContent.includes(compactKw)) {
      return kw;
    }
  }
  return null;
}

/**
 * 解析/编码验证载荷（兼容旧版纯数字与 "answer|msgId" 格式）
 */
function parseVerificationPayload(raw) {
  if (!raw) {
    return { answer: '', pendingMsgId: null, challengeMsgId: null, remindedAt: 0 };
  }
  const str = String(raw);
  if (str.startsWith('{')) {
    try {
      const obj = JSON.parse(str);
      return {
        answer: obj.answer ? String(obj.answer) : '',
        pendingMsgId: obj.pendingMsgId || null,
        challengeMsgId: obj.challengeMsgId || null,
        remindedAt: Number(obj.remindedAt) || 0
      };
    } catch {}
  }
  const [answer, pendingMsgId] = str.split('|');
  return {
    answer: answer || '',
    pendingMsgId: pendingMsgId || null,
    challengeMsgId: null,
    remindedAt: 0
  };
}

function serializeVerificationPayload(payload) {
  return JSON.stringify({
    answer: String(payload.answer || ''),
    pendingMsgId: payload.pendingMsgId || null,
    challengeMsgId: payload.challengeMsgId || null,
    remindedAt: Number(payload.remindedAt) || 0
  });
}

/**
 * 添加用户到白名单
 */
async function handleAddWhitelist(message) {
  const guestChatId = await getTargetUserId(message);
  
  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /addwhite <UID> 或回复一条转发的消息'
    });
  }

  await db.addWhitelist(guestChatId);
  
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `✅ UID: ${guestChatId} 已添加到白名单`
  });
}

/**
 * 从白名单移除用户
 */
async function handleRemoveWhitelist(message) {
  const guestChatId = await getTargetUserId(message);
  
  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /removewhite <UID> 或回复一条转发的消息'
    });
  }

  await db.removeWhitelist(guestChatId);
  
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `✅ UID: ${guestChatId} 已从白名单移除`
  });
}

/**
 * 检查白名单状态
 */
async function handleCheckWhitelist(message) {
  const guestChatId = await getTargetUserId(message);
  
  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '❌ 用法: /checkwhite <UID> 或回复一条转发的消息'
    });
  }

  const isWhite = await db.isWhitelisted(guestChatId);
  
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `UID: ${guestChatId} ${isWhite ? '✅ 在白名单中' : '❌ 不在白名单中'}`
  });
}

/**
 * 列出所有白名单用户
 */
async function handleListWhitelist(message) {
  const whitelistArray = await db.getWhitelist();
  
  if (whitelistArray.length === 0) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '📋 白名单为空'
    });
  }
  
  const list = whitelistArray.map(u => u.user_id).join('\n');
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `📋 白名单用户列表 (共 ${whitelistArray.length} 个):\n${list}`
  });
}

/**
 * 处理回调查询（按钮点击）
 */
async function onCallbackQuery(callbackQuery) {
  try {
    // 统一使用 chatId 作为键维度，与 onMessage / sendVerification 保持一致
    const chatId = callbackQuery.message.chat.id.toString();
    const data = callbackQuery.data;
    const messageId = callbackQuery.message.message_id;

    // 格式: verify_{用户选择的选项值}
    if (!data.startsWith('verify_')) {
      return;
    }

    const userAnswer = data.replace(/^verify_/, '');

    // 先并行检查白名单、永久屏蔽与当前验证状态，阻止被拉黑用户通过旧按钮重新激活
    const [whitelisted, blocked, verState] = await Promise.all([
      db.isWhitelisted(chatId),
      db.isBlocked(chatId),
      db.getVerificationState(chatId)
    ]);

    if (!whitelisted && blocked) {
      await requestTelegram('answerCallbackQuery', makeReqBody({
        callback_query_id: callbackQuery.id
      }));
      return;
    }

    if (!verState) {
      const alreadyVerified = whitelisted || await db.isVerified(chatId);
      await requestTelegram('answerCallbackQuery', makeReqBody({
        callback_query_id: callbackQuery.id,
        text: alreadyVerified
          ? '✅ 你已通过验证，直接发送消息即可～'
          : '⏳ 验证题已过期，请重新发一条消息获取新题',
        show_alert: !alreadyVerified
      }));
      return;
    }

    const verPayload = parseVerificationPayload(verState.answer);

    // 校验点击的是不是当前最新一条验证消息，防止翻历史旧题串题
    if (verPayload.challengeMsgId && Number(verPayload.challengeMsgId) !== Number(messageId)) {
      await requestTelegram('answerCallbackQuery', makeReqBody({
        callback_query_id: callbackQuery.id,
        text: '⏳ 这道验证题已失效，请前往最新一条验证消息作答',
        show_alert: true
      }));
      return;
    }

    const expectedAnswer = verPayload.answer;
    const pendingMsgId = verPayload.pendingMsgId;

    if (userAnswer === expectedAnswer) {
      await Promise.all([
        db.setVerified(chatId, VERIFIED_TTL),
        db.deleteVerification(chatId),
        requestTelegram('answerCallbackQuery', makeReqBody({
          callback_query_id: callbackQuery.id,
          text: '✅ 验证成功'
        }))
      ]);

      // 如果有触发验证时的首条待转发消息，验证通过后自动补发给管理员
      let forwardedFirstMsg = false;
      if (pendingMsgId) {
        if (await isFraud(chatId)) {
          await Promise.all([
            db.blockUser(chatId),
            db.deleteVerified(chatId),
            sendMessage({
              chat_id: ADMIN_UID,
              text: `⚠️ 检测到诈骗人员，已自动屏蔽\nUID: ${chatId}`
            })
          ]);
        } else {
          const forwardReq = await forwardMessage({
            chat_id: ADMIN_UID,
            from_chat_id: chatId,
            message_id: parseInt(pendingMsgId)
          });
          if (forwardReq && forwardReq.ok) {
            forwardedFirstMsg = true;
            await db.setMessageMap('msg-map-' + forwardReq.result.message_id, chatId);
            await handleNotify({ chat: { id: chatId } }, chatId);
          }
        }
      }

      await requestTelegram('editMessageText', makeReqBody({
        chat_id: chatId,
        message_id: messageId,
        text: forwardedFirstMsg
          ? '🎉🎊✨ 验证成功！你刚才发送的消息已自动为你转达，现在可以继续和我对话啦～'
          : '🎉🎊✨ 验证成功！你现在可以正常和我对话啦～',
        reply_markup: undefined
      }));

      // 仅按小概率清理已过期的临时验证记录，不影响黑名单/白名单/历史消息映射
      if (Math.random() < 0.1) {
        await db.cleanupExpiredVerificationData().catch(err => console.error('清理过期验证记录失败:', err));
      }
    } else {
      // 记录尝试次数
      const attempts = (verState.attempts || 0) + 1;
      
      if (attempts >= MAX_VERIFY_ATTEMPTS) {
        // ✅ 答错次数超标：进入 2 分钟冷却，而非永久屏蔽；冷却结束后可重新验证
        await Promise.all([
          db.setCooldown(chatId, Date.now() + BLOCK_COOLDOWN_MS),
          db.deleteVerification(chatId),
          requestTelegram('answerCallbackQuery', makeReqBody({
            callback_query_id: callbackQuery.id,
            text: '🚫 验证失败次数过多，请 2 分钟后再试',
            show_alert: true
          })),
          requestTelegram('editMessageText', makeReqBody({
            chat_id: chatId,
            message_id: messageId,
            text: '🚫🔥 验证失败次数过多，请 2 分钟后再试～',
            reply_markup: undefined
          }))
        ]);
      } else {
        // ✅ 答错后不保留旧题，原地换一道新题（只保留最新）；尝试次数、待转发首条消息与原题目有效期继续保留
        await sendVerification(chatId, attempts, messageId, pendingMsgId, verPayload.remindedAt, verState.created_at);
        await requestTelegram('answerCallbackQuery', makeReqBody({
          callback_query_id: callbackQuery.id,
          text: `❌ 回答错误 (${attempts}/${MAX_VERIFY_ATTEMPTS})，请重新作答`,
          show_alert: true
        }));
      }
    }
  } catch (err) {
    console.error('处理回调查询错误:', err);
  }
}

/**
 * 处理更新
 */
async function onUpdate(update) {
  try {
    if ('message' in update) {
      await onMessage(update.message);
    }
    if ('callback_query' in update) {
      await onCallbackQuery(update.callback_query);
    }
  } catch (err) {
    console.error('处理更新错误:', err);
  }
}

/**
 * 处理客户消息
 */
async function handleGuestMessage(message) {
  try {
    const chatId = message.chat.id.toString();

    // 并行查询白名单、屏蔽状态及自定义广告屏蔽词，减少串行等待延迟
    const [whitelisted, isblocked, customSpamKeywords] = await Promise.all([
      db.isWhitelisted(chatId),
      db.isBlocked(chatId),
      db.getCustomSpamKeywords()
    ]);

    // ✅ 白名单用户直接跳过验证和屏蔽检查
    if (whitelisted) {
      const forwardReq = await forwardMessage({
        chat_id: ADMIN_UID,
        from_chat_id: message.chat.id,
        message_id: message.message_id
      });
      
      if (forwardReq && forwardReq.ok) {
        await db.setMessageMap('msg-map-' + forwardReq.result.message_id, chatId);
        return handleNotify(message, chatId);
      }
      return;
    }

    // 检查是否被屏蔽（永久）：静默忽略，防止被屏蔽者刷屏消耗机器人额度
    if (isblocked) {
      return;
    }

    // 广告关键词/隐藏链接拦截：命中后直接静默丢弃并自动永久拉黑该账号，不打扰管理员
    const hitSpamKeyword = matchSpamKeywordFromList(message, customSpamKeywords);
    if (hitSpamKeyword) {
      console.log(`已自动拦截并屏蔽广告账号 ${chatId}, 命中关键词: ${hitSpamKeyword}`);
      await Promise.all([
        db.blockUser(chatId),
        db.deleteVerification(chatId),
        db.deleteVerified(chatId),
        db.deleteCooldown(chatId)
      ]);
      return;
    }

    // 并行检查冷却期与已验证状态
    const [cooldownRemaining, verified] = await Promise.all([
      db.getCooldownRemaining(chatId),
      db.isVerified(chatId)
    ]);

    if (cooldownRemaining > 0) {
      const secLeft = Math.ceil(cooldownRemaining / 1000);
      return sendMessage({
        chat_id: chatId,
        text: `⏳ 你验证失败次数过多，请在 ${secLeft} 秒后再试～`
      });
    }

    if (!verified) {
      const verState = await db.getVerificationState(chatId);

      if (!verState) {
        // 拦截机械照抄旧引导语的脚本：不直接放行出题
        if ((message.text || '').trim() === '任意消息') {
          return sendMessage({
            chat_id: chatId,
            text: '⚠️ 请发送你想联系我的具体问题或来意，不要直接回复“任意消息”～'
          });
        }
        return sendVerification(chatId, 0, null, message.message_id);
      } else {
        // 节流提示：15 秒内连发多图（相册）或连发消息时只提示一次，避免刷屏
        const verPayload = parseVerificationPayload(verState.answer);
        if (Date.now() - verPayload.remindedAt < VERIFY_REMIND_COOLDOWN_MS) {
          return;
        }
        verPayload.remindedAt = Date.now();
        await db.setVerification(
          chatId,
          serializeVerificationPayload(verPayload),
          verState.attempts || 0,
          verState.created_at
        );
        return sendMessage({
          chat_id: chatId,
          text: '⏳ 你已有一道未完成的验证题，请在最近的验证消息里选择答案作答～'
        });
      }
    }

    // 诈骗检查：检测到诈骗人员后自动加入永久屏蔽并通知管理员一次，避免重复报警刷屏
    if (await isFraud(chatId)) {
      await Promise.all([
        db.blockUser(chatId),
        db.deleteVerified(chatId),
        db.deleteVerification(chatId)
      ]);
      return sendMessage({
        chat_id: ADMIN_UID,
        text: `⚠️ 检测到诈骗人员，已自动屏蔽\nUID: ${chatId}`
      });
    }

    // 已验证用户 → 转发消息
    const forwardReq = await forwardMessage({
      chat_id: ADMIN_UID,
      from_chat_id: message.chat.id,
      message_id: message.message_id
    });

    if (forwardReq && forwardReq.ok) {
      await db.setMessageMap('msg-map-' + forwardReq.result.message_id, chatId);
      return handleNotify(message, chatId);
    } else {
      console.error('转发访客消息失败:', forwardReq);
    }
  } catch (err) {
    console.error('处理客户消息错误:', err);
  }
}

/**
 * 生成出一道新验证题并发送（含保存答案、尝试次数、题目消息 ID 及触发验证的首条消息 ID）
 */
async function sendVerification(
  chatId,
  attempts,
  editMessageId = null,
  pendingMessageId = null,
  remindedAt = Date.now(),
  createdAt = Date.now()
) {
  const { question, answer } = generateMathProblem();
  const options = generateOptions(parseInt(answer));
  const formattedOptions = options.map(opt => String(opt).padStart(2, '0'));

  const colors = ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪'];

  const keyboard = {
    inline_keyboard: [
      [
        { text: `${colors[0]} ${formattedOptions[0]}`, callback_data: `verify_${formattedOptions[0]}` },
        { text: `${colors[1]} ${formattedOptions[1]}`, callback_data: `verify_${formattedOptions[1]}` },
        { text: `${colors[2]} ${formattedOptions[2]}`, callback_data: `verify_${formattedOptions[2]}` }
      ],
      [
        { text: `${colors[3]} ${formattedOptions[3]}`, callback_data: `verify_${formattedOptions[3]}` },
        { text: `${colors[4]} ${formattedOptions[4]}`, callback_data: `verify_${formattedOptions[4]}` },
        { text: `${colors[5]} ${formattedOptions[5]}`, callback_data: `verify_${formattedOptions[5]}` }
      ]
    ]
  };

  const text = `🎲✨ <b>真人验证</b> 🎯\n\n算出下面这道题的答案：\n\n<code>${question}</code>\n\n👇 在下面的彩色按钮中选出正确答案：`;

  if (editMessageId) {
    // 答错换题：原地把旧题改写成新题，始终保持只有一条最新题目
    const payload = serializeVerificationPayload({
      answer,
      pendingMsgId: pendingMessageId,
      challengeMsgId: editMessageId,
      remindedAt
    });
    await db.setVerification(chatId, payload, attempts, createdAt);

    return requestTelegram('editMessageText', makeReqBody({
      chat_id: chatId,
      message_id: editMessageId,
      text: text,
      parse_mode: 'HTML',
      reply_markup: keyboard
    }));
  }

  const sentRes = await sendMessage({
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
    reply_markup: keyboard
  });

  if (sentRes && sentRes.ok) {
    const payload = serializeVerificationPayload({
      answer,
      pendingMsgId: pendingMessageId,
      challengeMsgId: sentRes.result?.message_id || null,
      remindedAt
    });
    await db.setVerification(chatId, payload, attempts, createdAt);
  } else {
    console.error('发送验证题失败:', sentRes);
  }
  return sentRes;
}

/**
 * 生成六个选项（包含正确答案）
 */
function generateOptions(correctAnswer) {
  // ✨ 确保输入范围在 0-99
  correctAnswer = Math.max(0, Math.min(99, correctAnswer));
  
  const options = [correctAnswer];
  
  while (options.length < 6) {
    // 生成 0-99 范围内的错误答案
    let wrongAnswer = Math.floor(Math.random() * 100);
    
    if (wrongAnswer !== correctAnswer && !options.includes(wrongAnswer)) {
      options.push(wrongAnswer);
    }
  }
  
  return options.sort(() => Math.random() - 0.5);
}

/**
 * 处理通知
 */
async function handleNotify(message, chatId) {
  try {
    if (enable_notification) {
      const lastMsgTime = await db.getLastMessageTime(chatId);
      if (!lastMsgTime || Date.now() - lastMsgTime > NOTIFY_INTERVAL) {
        await db.setLastMessageTime(chatId, Date.now());
        const res = await fetch(notificationUrl);
        if (!res.ok) {
          throw new Error(`拉取通知模板失败: HTTP ${res.status}`);
        }
        const notification = await res.text();
        return sendMessage({
          chat_id: ADMIN_UID,
          text: notification
        });
      }
    }
  } catch (err) {
    console.error('处理通知错误:', err);
  }
}

/**
 * 处理屏蔽
 */
async function handleBlock(message) {
  try {
    const guestChatId = await getTargetUserId(message);

    if (!guestChatId) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '❌ 用法: /block <UID> 或回复一条转发的消息'
      });
    }

    if (guestChatId === ADMIN_UID) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '不能屏蔽自己'
      });
    }

    await Promise.all([
      db.blockUser(guestChatId),
      db.deleteVerification(guestChatId),
      db.deleteVerified(guestChatId),
      db.deleteCooldown(guestChatId)
    ]);
    return sendMessage({
      chat_id: ADMIN_UID,
      text: `UID: ${guestChatId} 屏蔽成功`
    });
  } catch (err) {
    console.error('处理屏蔽错误:', err);
  }
}

/**
 * 处理解除屏蔽
 */
async function handleUnBlock(message) {
  try {
    const guestChatId = await getTargetUserId(message);

    if (!guestChatId) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '❌ 用法: /unblock <UID> 或回复一条转发的消息'
      });
    }

    await db.unblockUser(guestChatId);
    return sendMessage({
      chat_id: ADMIN_UID,
      text: `UID: ${guestChatId} 解除屏蔽成功`
    });
  } catch (err) {
    console.error('处理解除屏蔽错误:', err);
  }
}

/**
 * 检查屏蔽状态
 */
async function checkBlock(message) {
  try {
    const guestChatId = await getTargetUserId(message);

    if (!guestChatId) {
      return sendMessage({
        chat_id: ADMIN_UID,
        text: '❌ 用法: /checkblock <UID> 或回复一条转发的消息'
      });
    }

    const blocked = await db.isBlocked(guestChatId);

    return sendMessage({
      chat_id: ADMIN_UID,
      text: `UID: ${guestChatId} ${blocked ? '被屏蔽' : '没有被屏蔽'}`
    });
  } catch (err) {
    console.error('检查屏蔽状态错误:', err);
  }
}

/**
 * 检查是否是诈骗人员
 */
let fraudCache = null;
let fraudCacheTime = 0;

async function isFraud(id) {
  try {
    const now = Date.now();
    if (!fraudCache || now - fraudCacheTime > FRAUD_CACHE_TTL) {
      const res = await fetch(fraudDb);
      if (!res.ok) {
        throw new Error(`拉取诈骗名单失败: HTTP ${res.status}`);
      }
      const db_list = await res.text();
      fraudCache = db_list.split('\n').filter(v => v.trim());
      fraudCacheTime = now;
    }
    return fraudCache.some(v => v.trim() === id.toString());
  } catch (err) {
    console.error('检查诈骗列表错误:', err);
    return fraudCache ? fraudCache.some(v => v.trim() === id.toString()) : false;
  }
}

/**
 * 注册 Webhook
 */
async function registerWebhook(requestUrl) {
  try {
    const webhookUrl = `${requestUrl.protocol}//${requestUrl.hostname}${WEBHOOK}`;
    const [r] = await Promise.all([
      fetch(apiUrl('setWebhook'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          url: webhookUrl,
          secret_token: SECRET,
          allowed_updates: ['message', 'callback_query']
        })
      }).then(r => r.json()),
      ensureBotCommands()
    ]);
    
    return new Response('ok' in r && r.ok ? 'Ok' : JSON.stringify(r, null, 2));
  } catch (err) {
    console.error('注册 Webhook 错误:', err);
    return new Response(JSON.stringify({ error: err.message }, null, 2), { status: 500 });
  }
}

/**
 * 注销 Webhook
 */
async function unRegisterWebhook() {
  try {
    const r = await fetch(apiUrl('setWebhook'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: '' })
    }).then(r => r.json());
    
    return new Response('ok' in r && r.ok ? 'Ok' : JSON.stringify(r, null, 2));
  } catch (err) {
    console.error('注销 Webhook 错误:', err);
    return new Response(JSON.stringify({ error: err.message }, null, 2), { status: 500 });
  }
}

/**
 * 初始化数据库表
 */
async function initDatabase(d1) {
  const statements = [
    // 创建表
    `CREATE TABLE IF NOT EXISTS whitelist (
      user_id TEXT PRIMARY KEY,
      created_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS verification (
      user_id TEXT PRIMARY KEY,
      answer TEXT,
      attempts INTEGER DEFAULT 0,
      created_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS verified_users (
      user_id TEXT PRIMARY KEY,
      expiry_time INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS blocked_users (
      user_id TEXT PRIMARY KEY,
      blocked_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS verification_cooldowns (
      user_id TEXT PRIMARY KEY,
      cooldown_until INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS message_mappings (
      mapping_key TEXT PRIMARY KEY,
      mapped_value TEXT,
      created_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS message_rates (
      user_id TEXT PRIMARY KEY,
      last_message_time INTEGER
    )`,
    // 创建索引
    'CREATE INDEX IF NOT EXISTS idx_verification_created ON verification(created_at)',
    'CREATE INDEX IF NOT EXISTS idx_verified_expiry ON verified_users(expiry_time)',
    'CREATE INDEX IF NOT EXISTS idx_mappings_created ON message_mappings(created_at)'
  ];

  try {
    // ✨ 改进：逐个执行 SQL 语句，而不是用 batch
    for (const sql of statements) {
      await d1.prepare(sql).run();
    }
    
    console.log('✅ 数据库表初始化成功');
    return new Response('✅ 数据库初始化成功', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  } catch (error) {
    console.error('❌ 数据库初始化错误:', error);
    return new Response(`❌ 数据库初始化失败: ${error.message}`, {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}
