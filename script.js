'use strict';

const $ = selector => document.querySelector(selector);
const baht = n => '฿' + n.toLocaleString('th-TH');

// ข้อมูลที่ใช้สรุปในแดชบอร์ด
const stats = { sales: 0, balls: 0, maxMult: 0, surveys: 0 };

// ============================================================
// ฟังก์ชันที่ 1: ยินดีต้อนรับ และสลับธีม
// ============================================================
function login() {
  const name = $('#userName').value.trim();
  if (name === '') {
    $('#nameError').textContent = 'กรุณากรอกชื่อก่อนเข้าสู่ระบบ';
    $('#userName').style.borderColor = 'red';
    alert('กรุณากรอกชื่อก่อนเข้าสู่ระบบ');
    return;
  }
  $('#welcomeText').textContent = `ยินดีต้อนรับ คุณ${name} เข้าสู่ระบบ`;
  $('#welcomeModal').hidden = true;
}
$('#loginBtn').addEventListener('click', login);
$('#userName').addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
$('#userName').focus();

$('#themeBtn').addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark-theme');
  $('#themeBtn').textContent = dark ? 'โหมดสว่าง' : 'โหมดมืด';
});

// เมนูสลับหน้า
$('#menu').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  document.querySelectorAll('#menu button').forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.page').forEach(p => p.hidden = p.id !== btn.dataset.page);
  updateDashboard();
});

// ============================================================
// ฟังก์ชันที่ 2: ร้านค้าและตะกร้าสินค้า
// ============================================================
const products = [
  { id: 1, name: 'เมาส์ไร้สาย RGB',     price: 490,  icon: '🖱️', category: 'อุปกรณ์เสริม' },
  { id: 2, name: 'คีย์บอร์ดกลไก',        price: 1290, icon: '⌨️', category: 'อุปกรณ์เสริม' },
  { id: 3, name: 'หูฟังตัดเสียงรบกวน',   price: 890,  icon: '🎧', category: 'เสียง' },
  { id: 4, name: 'ลำโพงบลูทูธ',          price: 750,  icon: '🔊', category: 'เสียง' },
  { id: 5, name: 'เว็บแคม Full HD',      price: 990,  icon: '📷', category: 'อุปกรณ์เสริม' },
  { id: 6, name: 'แฟลชไดรฟ์ 128GB',      price: 259,  icon: '💾', category: 'จัดเก็บข้อมูล' },
  { id: 7, name: 'SSD พกพา 1TB',         price: 2490, icon: '🗄️', category: 'จัดเก็บข้อมูล' },
  { id: 8, name: 'จอมอนิเตอร์ 24 นิ้ว',  price: 3990, icon: '🖥️', category: 'จอภาพ' },
];

let discount = 0; // 0.1 = ลด 10%

['ทุกหมวดหมู่', ...new Set(products.map(p => p.category))].forEach(c => {
  const option = document.createElement('option');
  option.textContent = c;
  $('#category').appendChild(option);
});

// วนลูปสร้างการ์ดสินค้า
function renderProducts() {
  const word = $('#search').value.trim().toLowerCase();
  const cat = $('#category').value;
  const list = $('#productList');
  list.innerHTML = '';
  products
    .filter(p => p.name.toLowerCase().includes(word) && (cat === 'ทุกหมวดหมู่' || p.category === cat))
    .forEach(p => {
      const card = document.createElement('div');
      card.className = 'card product';
      card.innerHTML = `
        <div class="icon">${p.icon}</div>
        <h3>${p.name}</h3>
        <span class="muted">${p.category}</span>
        <span class="price">${baht(p.price)}</span>
        <button class="btn add" data-id="${p.id}">เพิ่มลงตะกร้า</button>`;
      list.appendChild(card);
    });
  if (!list.children.length) list.innerHTML = '<p class="muted">ไม่พบสินค้าที่ค้นหา</p>';
}

// คำนวณราคารวมจากรายการที่อยู่ในตะกร้าจริง
function cartTotal() {
  let sum = 0;
  document.querySelectorAll('#cart li').forEach(li => sum += Number(li.dataset.price));
  return Math.round(sum * (1 - discount));
}

function updateCart() {
  const count = document.querySelectorAll('#cart li').length;
  $('#cartCount').textContent = count;
  $('#totalPrice').textContent = baht(cartTotal());
  $('#cartEmpty').hidden = count > 0;
  $('#checkout').disabled = count === 0;
  updateDashboard();
}

// Event Delegation: ดักคลิกที่กล่องแม่ครั้งเดียว
$('#productList').addEventListener('click', e => {
  if (!e.target.classList.contains('add')) return;
  const product = products.find(p => p.id === Number(e.target.dataset.id));
  const li = document.createElement('li');
  li.dataset.price = product.price;
  li.innerHTML = `<span>${product.name} · ${baht(product.price)}</span><button class="del">ลบ</button>`;
  $('#cart').appendChild(li);
  $('#orderMsg').textContent = '';
  updateCart();
});

$('#cart').addEventListener('click', e => {
  if (!e.target.classList.contains('del')) return;
  e.target.closest('li').remove();
  updateCart();
});

$('#couponBtn').addEventListener('click', () => {
  const code = $('#coupon').value.trim().toUpperCase();
  discount = code === 'IT10' ? 0.1 : 0;
  $('#couponMsg').textContent = discount ? 'ใช้โค้ดแล้ว ลด 10%' : 'โค้ดไม่ถูกต้อง';
  updateCart();
});

$('#clearCart').addEventListener('click', () => {
  $('#cart').innerHTML = '';
  updateCart();
});

$('#checkout').addEventListener('click', () => {
  const total = cartTotal();
  stats.sales += total;
  $('#cart').innerHTML = '';
  $('#orderMsg').textContent = `สั่งซื้อจำลองสำเร็จ ยอดชำระ ${baht(total)}`;
  updateCart();
});

$('#search').addEventListener('input', renderProducts);
$('#category').addEventListener('change', renderProducts);

// ============================================================
// ฟังก์ชันที่ 3: เกม Plinko (คะแนนจำลอง)
// ============================================================
const MULTIPLIERS = { // ครึ่งซ้าย + ตรงกลาง แล้วสะท้อนเป็นครึ่งขวา
  8:  { low: [5.6, 2.1, 1.1, 1, 0.5],          mid: [13, 3, 1.3, 0.7, 0.4],          high: [29, 4, 1.5, 0.3, 0.2] },
  12: { low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5],   mid: [33, 11, 4, 2, 1.1, 0.6, 0.3],   high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2] },
};

const BADGES = [
  { text: 'ปล่อยลูกบอลครบ 10 ลูก (+100)',  reward: 100, test: () => stats.balls >= 10 },
  { text: 'ปล่อยลูกบอลครบ 100 ลูก (+500)', reward: 500, test: () => stats.balls >= 100 },
  { text: 'ได้ตัวคูณ ×10 ขึ้นไป (+300)',    reward: 300, test: () => stats.maxMult >= 10 },
  { text: 'ได้ลูกบอลสีทอง (+200)',          reward: 200, test: () => game.golds >= 1 },
  { text: 'มีแต้มครบ 3,000 (+500)',         reward: 500, test: () => game.points >= 3000 },
  { text: 'ท้าเวลาได้ 200 คะแนน (+300)',    reward: 300, test: () => game.best >= 200 },
];

const game = { points: 1000, active: 0, golds: 0, done: new Set(), best: 0,
               challenge: false, timeLeft: 0, score: 0, auto: null };
try { game.best = Number(localStorage.getItem('plinkoBest')) || 0; } catch (e) {}

const board = $('#board');
const rowCount = () => Number($('#rows').value);
const slotWidth = () => 100 / (rowCount() + 2);              // หน่วยเป็น %
const rowY = r => 8 + r * (78 / rowCount());
const multList = () => {
  const half = MULTIPLIERS[rowCount()][$('#risk').value];
  return [...half, ...half.slice(0, -1).reverse()];
};
const colorOf = m => m >= 10 ? '#ff4d6d' : m >= 3 ? '#ff8c42' : m >= 1 ? '#ffd166' : '#9ad1d4';

function place(el, x, y) {
  el.style.left = x + '%';
  el.style.top = y + '%';
}

function buildBoard() {
  board.innerHTML = '';
  const w = slotWidth();
  for (let r = 0; r < rowCount(); r++) {
    for (let j = 0; j < r + 3; j++) {
      const peg = document.createElement('div');
      peg.className = 'peg';
      peg.id = `peg-${r}-${j}`;
      place(peg, 50 + (j - (r + 2) / 2) * w, rowY(r));
      board.appendChild(peg);
    }
  }
  multList().forEach((m, k) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.id = 'slot-' + k;
    slot.textContent = m;
    slot.style.left = 50 + (k - rowCount() / 2) * w + '%';
    slot.style.width = w * 0.9 + '%';
    slot.style.background = colorOf(m);
    board.appendChild(slot);
  });
}

function dropBall() {
  const free = game.challenge;
  const bet = free ? 10 : Number($('#bet').value);
  if (!free) {
    if (game.points < bet) { $('#gameMsg').textContent = 'แต้มไม่พอ'; stopAuto(); return; }
    game.points -= bet;
  }
  game.active++;
  stats.balls++;

  const gold = Math.random() < 0.05;
  const ball = document.createElement('div');
  ball.className = 'ball' + (gold ? ' gold' : '');
  board.appendChild(ball);

  const w = slotWidth(), rows = rowCount();
  let row = 0, rights = 0, step = 0;
  let from = { x: 50 + (Math.random() - 0.5) * 2, y: 0 };
  let to = { x: 50, y: rowY(0) - 3 };
  place(ball, from.x, from.y);
  updateGame();

  const timer = setInterval(() => {
    step++;
    const t = step / 9;
    const bounce = row > 0 ? Math.sin(t * Math.PI) * 3 : 0;
    place(ball, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t * t - bounce);
    if (step < 9) return;

    step = 0;
    from = to;
    if (row < rows) { // ชนหมุด แล้วสุ่มไปซ้ายหรือขวา
      const peg = $(`#peg-${row}-${rights + 1}`);
      peg.classList.add('hit');
      setTimeout(() => peg.classList.remove('hit'), 150);
      if (Math.random() < 0.5) rights++;
      row++;
      to = { x: 50 + (rights - row / 2) * w, y: row < rows ? rowY(row) - 3 : 93 };
    } else {
      clearInterval(timer);
      ball.remove();
      land(rights, bet, gold, free);
    }
  }, 20);
}

function land(k, bet, gold, free) {
  const mult = multList()[k] * (gold ? 3 : 1);
  const win = Math.round(bet * mult);
  game.active--;
  if (gold) game.golds++;
  stats.maxMult = Math.max(stats.maxMult, mult);

  if (free) game.score += win;
  else game.points += win;

  const slot = $('#slot-' + k);
  slot.classList.remove('pop');
  void slot.offsetWidth; // เริ่มแอนิเมชันใหม่
  slot.classList.add('pop');

  const label = +mult.toFixed(1);
  $('#gameMsg').textContent = `${gold ? 'ลูกทอง! ' : ''}ได้ ×${label} = ${win} ${free ? 'คะแนน' : 'แต้ม'}`;
  const chip = document.createElement('span');
  chip.textContent = '×' + label;
  chip.style.background = colorOf(mult);
  $('#history').prepend(chip);
  if ($('#history').children.length > 12) $('#history').lastElementChild.remove();

  if (game.challenge && game.timeLeft === 0 && game.active === 0) endChallenge();
  updateGame();
}

function updateGame() {
  BADGES.forEach((b, i) => {
    if (!game.done.has(i) && b.test()) {
      game.done.add(i);
      game.points += b.reward;
      $('#gameMsg').textContent = `ภารกิจสำเร็จ! +${b.reward} แต้ม`;
    }
  });
  [...$('#badges').children].forEach((li, i) => {
    li.classList.toggle('done', game.done.has(i));
    li.textContent = (game.done.has(i) ? '✓ ' : '○ ') + BADGES[i].text;
  });

  $('#points').textContent = game.points.toLocaleString('th-TH');
  $('#best').textContent = game.best;
  $('#challengeScore').textContent = game.score;

  const busy = game.active > 0 || game.auto !== null || game.challenge;
  $('#rows').disabled = busy;   // ห้ามเปลี่ยนกระดานขณะมีลูกบอลตก
  $('#risk').disabled = busy;
  $('#bet').disabled = game.challenge;
  $('#autoBtn').disabled = busy;
  $('#challengeBtn').disabled = busy;
  $('#dropBtn').disabled = game.auto !== null || (game.challenge && game.timeLeft === 0);
  $('#refillBtn').hidden = !(game.points < 10 && game.active === 0);
  updateDashboard();
}

function stopAuto() {
  clearInterval(game.auto);
  game.auto = null;
}

$('#dropBtn').addEventListener('click', dropBall);

$('#autoBtn').addEventListener('click', () => {
  let left = 10;
  game.auto = setInterval(() => {
    dropBall();
    if (--left <= 0) stopAuto();
    updateGame();
  }, 300);
  updateGame();
});

// โหมดท้าเวลา: กดปล่อยลูกให้ได้มากที่สุดใน 10 วินาที (ไม่เสียแต้ม)
$('#challengeBtn').addEventListener('click', () => {
  game.challenge = true;
  game.timeLeft = 10;
  game.score = 0;
  $('#timer').textContent = '10 วิ';
  $('#gameMsg').textContent = 'กด "ปล่อยลูกบอล" ให้เร็วที่สุด!';
  const countdown = setInterval(() => {
    game.timeLeft--;
    $('#timer').textContent = game.timeLeft + ' วิ';
    if (game.timeLeft === 0) {
      clearInterval(countdown);
      if (game.active === 0) endChallenge();
      updateGame();
    }
  }, 1000);
  updateGame();
});

function endChallenge() {
  game.challenge = false;
  const record = game.score > game.best;
  if (record) {
    game.best = game.score;
    try { localStorage.setItem('plinkoBest', game.best); } catch (e) {}
  }
  $('#timer').textContent = 'หมดเวลา';
  $('#gameMsg').textContent = `สรุปผล: ${game.score} คะแนน${record ? ' (สถิติใหม่!)' : ''}`;
}

$('#refillBtn').addEventListener('click', () => { game.points += 500; updateGame(); });
$('#rows').addEventListener('change', buildBoard);
$('#risk').addEventListener('change', buildBoard);
BADGES.forEach(() => $('#badges').appendChild(document.createElement('li')));

// ============================================================
// ฟังก์ชันที่ 4: ตรวจสอบแบบฟอร์ม
// ============================================================
const form = $('#surveyForm');

form.addEventListener('submit', function (e) {
  e.preventDefault(); // ไม่ให้หน้าเว็บรีเฟรช

  const fullName = $('#fullName');
  const email = $('#email');
  const rating = $('input[name="rating"]:checked');
  const errors = [];

  [fullName, email, $('#ratingBox')].forEach(el => el.style.borderColor = '');

  if (fullName.value.trim() === '') {
    errors.push('กรุณากรอกชื่อ-นามสกุล');
    fullName.style.borderColor = 'red';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    errors.push(email.value.trim() ? 'รูปแบบอีเมลไม่ถูกต้อง' : 'กรุณากรอกอีเมล');
    email.style.borderColor = 'red';
  }
  if (!rating) {
    errors.push('กรุณาเลือกระดับความพึงพอใจ');
    $('#ratingBox').style.borderColor = 'red';
  }

  $('#formError').textContent = errors.join(' · ');
  if (errors.length) return;

  // สรุปข้อมูล (ใช้ textContent เพื่อไม่ให้ข้อความที่พิมพ์ถูกอ่านเป็นโค้ด HTML)
  const summary = $('#summary');
  summary.innerHTML = '';
  [['ชื่อ-นามสกุล', fullName.value.trim()],
   ['อีเมล', email.value.trim()],
   ['ความพึงพอใจ', rating.value],
   ['ข้อเสนอแนะ', $('#comment').value.trim() || '-']].forEach(([title, value]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = title;
    dd.textContent = value;
    summary.appendChild(dt);
    summary.appendChild(dd);
  });

  form.hidden = true;
  $('#thankYou').hidden = false;
  form.reset();
  stats.surveys++;
  updateDashboard();
});

$('#againBtn').addEventListener('click', () => {
  $('#thankYou').hidden = true;
  form.hidden = false;
});

// ============================================================
// ฟังก์ชันที่ 5: นาฬิกา สมุดบันทึกสด และแดชบอร์ด
// ============================================================
function updateClock() {
  const now = new Date();
  const two = n => String(n).padStart(2, '0');
  $('#clock').textContent = `${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`;
}
updateClock();
setInterval(updateClock, 1000);

function countChars() {
  const length = $('#liveNote').value.length;
  $('#charCount').textContent = `พิมพ์ไปแล้ว: ${length} / 200 ตัวอักษร`;
  $('#charCount').classList.toggle('over', length > 200);
  $('#liveNote').style.borderColor = length > 200 ? 'red' : '';
  $('#saveNote').disabled = length > 200 || $('#liveNote').value.trim() === '';
}
$('#liveNote').addEventListener('input', countChars);

$('#saveNote').addEventListener('click', () => {
  const li = document.createElement('li');
  const text = document.createElement('span');
  const del = document.createElement('button');
  text.textContent = `${$('#clock').textContent} · ${$('#liveNote').value.trim()}`;
  del.textContent = 'ลบ';
  del.className = 'del';
  del.addEventListener('click', () => li.remove());
  li.appendChild(text);
  li.appendChild(del);
  $('#noteList').prepend(li);
  $('#liveNote').value = '';
  countChars();
});

function updateDashboard() {
  $('#dCart').textContent = document.querySelectorAll('#cart li').length + ' ชิ้น';
  $('#dTotal').textContent = baht(cartTotal());
  $('#dSales').textContent = baht(stats.sales);
  $('#dBalls').textContent = stats.balls + ' ลูก';
  $('#dMax').textContent = '×' + +stats.maxMult.toFixed(1);
  $('#dSurvey').textContent = stats.surveys + ' ครั้ง';
}

// ===== เริ่มต้น =====
renderProducts();
buildBoard();
updateCart();
updateGame();
countChars();
