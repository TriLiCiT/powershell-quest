/* PowerShell Quest — app logic: RPG layer, academy, codex, grimoire, trophies, shop, alchemy, arena, lore */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const fmt = n => Math.round(n).toLocaleString('en-US');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dayStr = d => d.toLocaleDateString('en-CA');
const today = () => dayStr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
const seeded = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };

/* ---------- syntax highlighter ---------- */
const TOK = /(#.*$)|('(?:[^']|'')*'?)|("(?:[^"`]|`.)*"?)|(\$\{[^}]*\}|\$[\w:?]+|\$_)|(\b[A-Za-z]+-[A-Za-z][\w]*\b)|((?<![\w$])-[A-Za-z][\w:]*)|(\b\d+(?:\.\d+)?(?:KB|MB|GB|TB|PB)?\b)/gm;
function hl(code) {
  let out = '', last = 0;
  code.replace(TOK, (m, cm, s1, s2, v, cmd, p, n, idx) => {
    out += esc(code.slice(last, idx));
    out += `<span class="${cm ? 'k-m' : (s1 || s2) ? 'k-s' : v ? 'k-v' : cmd ? 'k-c' : p ? 'k-p' : 'k-n'}">${esc(m)}</span>`;
    last = idx + m.length; return m;
  });
  return out + esc(code.slice(last));
}
const codeBlock = (c, out) => `<div class="code"><button class="copy" data-copy="${esc(c)}">Copy</button>${hl(c)}</div>${out ? `<div class="out">${esc(out)}</div>` : ''}`;

/* ---------- state ---------- */
const KEY = 'ps7quest.v2';
const fresh = () => ({ xp: 0, gold: 0, seen: [], done: {}, cur: 'l1', quiz: {}, boss: {}, cards: {}, chests: { std: 1, epic: 0, boss: 0 }, ach: {}, streak: 0, lastClaim: '', hist: [], day: { d: '', c: {}, cl: [] }, skin: 'moon', skins: ['moon'], titles: [], title: '', cls: 'wizard', hero: '', sound: false, stats: { copies: 0, alias: 0, win: 0, arenaRounds: 0, arenaBest: 0, arenaStreak: 0, stages: [], lab3: false, perfect: false, flawless: false, bought: 0 }, studiedDeep: 0, lvl: 1 });
let S = fresh();
try {
  const v2 = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (v2) S = Object.assign(fresh(), v2, { stats: Object.assign(fresh().stats, v2.stats || {}), chests: Object.assign(fresh().chests, v2.chests || {}) });
  else { const v1 = JSON.parse(localStorage.getItem('ps7quest.v1') || 'null'); if (v1) Object.assign(S, { xp: v1.xp || 0, seen: v1.seen || [], done: v1.done || {}, quiz: v1.quiz || {}, cur: v1.cur || 'l1' }); }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const seen = new Set(S.seen);

/* ---------- sound (WebAudio, synthesized; only after a click) ---------- */
let AC = null;
function sfx(kind) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    const tone = (f, s, d, type = 'triangle', v = .12) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t + s); g.gain.exponentialRampToValueAtTime(.0001, t + s + d); o.connect(g).connect(AC.destination); o.start(t + s); o.stop(t + s + d + .02); };
    ({ coin: () => { tone(988, 0, .08); tone(1319, .07, .18); },
       level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .3, 'square', .07)),
       hit: () => { tone(180, 0, .12, 'sawtooth', .15); tone(90, .03, .2, 'square', .1); },
       miss: () => { tone(220, 0, .15, 'square', .08); tone(165, .12, .25, 'square', .08); },
       chest: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * .07, .25, 'triangle', .09)),
       ach: () => [784, 988, 1175].forEach((f, i) => tone(f, i * .1, .35, 'sine', .12)),
       legend: () => [523, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .08, .5, 'sine', .1)) }[kind] || (() => {}))();
  } catch (e) {}
}

/* ---------- toasts, confetti, banners ---------- */
function toast(msg, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = msg;
  const box = $('toasts'); box.appendChild(t); while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => t.remove(), kind === 'ach' ? 4200 : 2600);
}
function confetti(cols) {
  if (reduce) return;
  const cv = $('fx'), cx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  cols = cols || ['#f5c451', '#ff7a3d', '#57d98f', '#62b0ff', '#fff6d8'];
  const ps = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .4, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, s: Math.random() * 7 + 3, c: pick(cols), r: Math.random() * 6 }));
  let f = 0;
  (function step() { cx.clearRect(0, 0, cv.width, cv.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.r += .2; cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); cx.restore(); }); if (++f < 120) requestAnimationFrame(step); else cx.clearRect(0, 0, cv.width, cv.height); })();
}
function banner(big, small) { const el = $('lvup'); el.innerHTML = `<div>${esc(big)}<small>${esc(small)}</small></div>`; setTimeout(() => { if (el.firstChild) el.innerHTML = ''; }, 1900); }

/* ---------- command data ---------- */
const DUMP = {}, TYPES = { C: 'Cmdlet', F: 'Function', A: 'Alias' };
Object.entries(IDX).forEach(([k, names]) => { const [m, t, v] = k.split('|'); names.split(' ').forEach(n => { if (!DUMP[n]) DUMP[n] = [TYPES[t], m, v]; }); });
const CORE = new Set(Object.values(MODFULL));
const ALL = [], BY = {};
CMD.forEach(c => { const d = DUMP[c.name], mod = d && d[1] !== 'Built-in' ? d[1] : (MODFULL[c.mod] || c.mod); const o = Object.assign({}, c, { mod, deep: true, type: d ? d[0] : (c.mod === 'Built-in' ? 'Function' : 'Cmdlet'), ver: d ? d[2] : '' }); ALL.push(o); BY[c.name.toLowerCase()] = o; });
Object.entries(DUMP).forEach(([n, [t, m, v]]) => { if (BY[n.toLowerCase()] || /^[A-Z]:$/.test(n)) return; const o = { name: n, mod: m, type: t, ver: v, deep: false, lvl: 0 }; ALL.push(o); BY[n.toLowerCase()] = o; });
ALL.sort((a, b) => a.name.localeCompare(b.name));
const verbOf = n => n.includes('-') ? n.split('-')[0] : '';
const nounOf = n => n.includes('-') ? n.split('-').slice(1).join('-') : n;
const human = s => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
function synOf(c) {
  if (c.syn) return c.syn;
  if (c.type === 'Alias') return `Alias shipped by the ${c.mod} module. Run Get-Alias ${c.name} to see the command it points to.`;
  const v = VERBS[verbOf(c.name)];
  return `${v ? v[1].replace(/ Read-only.*| Destructive.*| Returns results.*/, '') : 'Performs an action.'} Target: ${human(nounOf(c.name))}.`;
}
function risk(c) {
  const v = verbOf(c.name);
  if (/^(Clear-Host|Clear-History|Clear-DnsClientCache)$/.test(c.name)) return ['chg', 'Changes state'];
  if (c.name === 'Format-Volume' || c.name === 'Clear-RecycleBin' || /^(Remove|Clear|Uninstall|Unregister|Revoke)$/.test(v)) return ['dng', 'Destructive'];
  if (/^(Get|Test|Find|Measure|Compare|Select|Format|Resolve|Show|Read|ConvertTo|ConvertFrom|Convert|Join|Split|Search|Trace|Wait|Watch|Confirm|Out|Write|Where|Sort|Group|Tee)$/.test(v) || c.type === 'Alias' || !v) return ['safe', 'Read-only / safe'];
  return ['chg', 'Changes state'];
}
const LVL = ['', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

/* ---------- cards & rarity ---------- */
const RN = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
const RC = ['var(--r0)', 'var(--r1)', 'var(--r2)', 'var(--r3)', 'var(--r4)'];
const LEG = new Set(LEGENDARY);
const CARDS = ALL.filter(c => c.deep && c.name !== 'A: … Z:');
const rarity = c => LEG.has(c.name) ? 4 : Math.max(0, Math.min(3, (c.lvl || 1) - 1));
const POOL = [0, 1, 2, 3, 4].map(r => CARDS.filter(c => rarity(c) === r));
const owned = () => Object.keys(S.cards).filter(n => S.cards[n] > 0);
const DUST = [5, 10, 25, 60, 150];
function cardHTML(c, opt = {}) {
  const r = rarity(c), have = S.cards[c.name] || 0, lock = opt.lock ?? !have;
  const v = verbOf(c.name) || c.name.slice(0, 4), n = nounOf(c.name);
  return `<button class="tc r${r} ${lock ? 'lock' : ''}" ${lock ? 'tabindex="-1"' : `data-cmd="${esc(c.name)}"`} aria-label="${lock ? 'Undiscovered card' : esc(c.name) + ' card, ' + RN[r]}">${have > 1 && !opt.nocount ? `<span class="ct2">×${have}</span>` : ''}<span class="in"><span class="rn">${RN[r].toUpperCase()}</span><span class="cn">${lock ? '? ? ?' : esc(c.name)}</span><span class="art"><svg viewBox="0 0 100 70" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="35" r="27" fill="none" stroke="${RC[r]}" stroke-width="1.5" opacity=".6"/><circle cx="50" cy="35" r="21" fill="none" stroke="${RC[r]}" stroke-width="1" stroke-dasharray="3 4" opacity=".5"/><text x="50" y="${lock ? 43 : 40}" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="${lock ? 24 : v.length > 6 ? 11 : 15}" fill="${RC[r]}" ${lock ? 'opacity=".55"' : ''}>${lock ? '?' : esc(v)}</text></svg></span><span class="st"><span>${lock ? esc(c.mod.replace('Microsoft.PowerShell.', 'PS.')) : (c.p || []).length + ' params'}</span><span>${lock ? '' : (c.e || []).length + ' ex'}</span></span></span></button>`;
}
function rollCard(minR = 0, weights = [55, 25, 12, 6, 2]) {
  const w = weights.map((x, i) => i < minR ? 0 : x), tot = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot, k = 0; while (k < 4 && (w[k] === 0 || r >= w[k])) { r -= w[k]; k++; }
  return pick(POOL[k].length ? POOL[k] : POOL[0]);
}

/* ---------- hero progression ---------- */
const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
const xpAt = L => 40 * (L - 1) ** 2;
const RANKS = [[1, 'Novice'], [3, 'Initiate'], [5, 'Apprentice'], [7, 'Adept'], [9, 'Journeyman'], [11, 'Expert'], [13, 'Master'], [16, 'Grandmaster'], [20, 'Archmage of the Shell']];
const rankOf = L => RANKS.filter(r => L >= r[0]).pop()[1];
function gain(xp, gold, why) {
  const before = lvlOf(S.xp);
  S.xp += xp; S.gold += gold;
  const after = lvlOf(S.xp);
  if (after > before) { const bonus = after * 10; S.gold += bonus; S.lvl = after; banner(`Level ${after}!`, `${rankOf(after)} · +${bonus} gold`); confetti(); sfx('level'); }
  else if (gold) sfx('coin');
  save(); drawHud();
  if (why) toast(`${xp ? `<span class="tw" style="color:var(--xp)">+${xp} XP</span>` : ''}${gold ? `<span class="tw"><span class="coin"></span> +${gold}</span>` : ''}<span class="why">${why}</span>`);
  checkAch();
}
function addChest(kind, why) { S.chests[kind] = (S.chests[kind] || 0) + 1; save(); drawHud(); toast(`<svg width="18" height="16" viewBox="0 0 18 16"><rect x="1" y="6" width="16" height="9" rx="2" fill="#8a5a2b"/><rect x="1" y="6" width="16" height="2" fill="#f5c451"/></svg> ${kind === 'boss' ? 'Boss chest' : kind === 'epic' ? 'Epic chest' : 'Treasure chest'} earned · ${why}`); }
const chestCount = () => (S.chests.std || 0) + (S.chests.epic || 0) + (S.chests.boss || 0);

/* ---------- daily ---------- */
function ensureDay() { if (S.day.d !== today()) { S.day = { d: today(), c: {}, cl: [] }; save(); } }
function todaysQuests() { const r = seeded('q' + today()), rest = DAILY_POOL.filter(q => q.id !== 'cotd'); const a = [], pool = [...rest]; while (a.length < 2) a.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return [DAILY_POOL[0], ...a]; }
const cotd = () => { const r = seeded('c' + today()); const pool = CARDS.filter(c => c.e && c.e.length); return pool[Math.floor(r() * pool.length)]; };
const streakNow = () => (S.lastClaim === today() || S.lastClaim === yesterday()) ? S.streak : 0;
function track(key, n = 1) {
  ensureDay(); S.day.c[key] = (S.day.c[key] || 0) + n; save(); drawDaily(); checkAch();
}
function claim(id) {
  const q = todaysQuests().find(x => x.id === id); if (!q || S.day.cl.includes(id) || (S.day.c[q.key] || 0) < q.n) return;
  S.day.cl.push(id);
  if (S.lastClaim !== today()) { S.streak = S.lastClaim === yesterday() ? S.streak + 1 : 1; S.lastClaim = today(); S.hist = [...S.hist.filter(d => d !== today()), today()].slice(-14); if (S.streak > 1) toast(`Streak ${S.streak} days — keep the flame alive!`, 'ach'); }
  gain(40, 25, `Daily quest: ${q.label}`);
  if (S.day.cl.length === 3) addChest('std', 'all daily quests done');
  drawDaily();
}
function drawDaily() {
  ensureDay();
  const c = cotd(); $('cotdName').textContent = c.name; $('cotdSyn').textContent = c.syn;
  $('dq').innerHTML = todaysQuests().map(q => { const p = Math.min(q.n, S.day.c[q.key] || 0), done = p >= q.n, cl = S.day.cl.includes(q.id); return `<div class="dqi ${cl ? 'claimed' : ''}"><div><b style="font-size:15px">${esc(q.label)}</b><div class="rw">${p}/${q.n} · +40 XP · <span class="coin"></span> 25</div></div>${cl ? '<span class="note">Claimed ✓</span>' : `<button class="btn sm ${done ? 'pri' : ''}" data-claim="${q.id}" ${done ? '' : 'disabled'}>Claim</button>`}<div class="bar"><i style="width:${p / q.n * 100}%"></i></div></div>`; }).join('');
  const st = streakNow(); $('streakN').textContent = st; $('nStreak').textContent = st;
  $('streakTxt').textContent = S.lastClaim === today() ? 'days in a row — safe for today' : st ? 'days — claim a quest today to keep it' : 'days in a row — claim a quest to start';
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return dayStr(d); });
  $('week').innerHTML = days.map(d => `<span class="${S.hist.includes(d) ? 'on' : ''}" title="${d}"></span>`).join('');
}
$('dq').addEventListener('click', e => { const b = e.target.closest('[data-claim]'); if (b) claim(b.dataset.claim); });
$('cotdBtn').addEventListener('click', () => openCmd(cotd().name));

/* ---------- achievements ---------- */
const nUnique = () => owned().length;
const hasR = r => owned().some(n => BY[n.toLowerCase()] && rarity(BY[n.toLowerCase()]) === r);
const setDone = () => { const g = {}; CARDS.forEach(c => (g[c.mod] = g[c.mod] || []).push(c)); return Object.values(g).some(a => a.length >= 4 && a.every(c => S.cards[c.name])); };
const bossesWon = () => Object.values(S.boss).filter(b => b.won).length;
const ACH = [
  ['study1', 'First Steps', 'Study your first command', '1', 20, 0, () => seen.size >= 1],
  ['study25', 'Apprentice Scholar', 'Study 25 commands', '25', 50, 0, () => seen.size >= 25],
  ['study100', 'Sage of the Codex', 'Study 100 commands', '100', 150, 1, () => seen.size >= 100],
  ['study300', 'Living Grimoire', 'Study 300 commands', '300', 400, 1, () => seen.size >= 300],
  ['lvl1', 'Village Graduate', 'Clear Promptwood Village (level 1)', 'I', 30, 0, () => S.done.l1],
  ['lvlall', 'Academy Graduate', 'Clear all eight regions', 'VIII', 300, 1, () => LESSONS.every(l => S.done[l.id])],
  ['perfect', 'Flawless Scholar', 'Score 4/4 on a level quiz', '★', 40, 0, () => S.stats.perfect],
  ['boss1', 'Monster Hunter', 'Defeat your first boss', 'B', 60, 0, () => bossesWon() >= 1],
  ['boss4', 'Halfway Hero', 'Defeat four bosses', '4', 150, 1, () => bossesWon() >= 4],
  ['bossall', 'Legend of the Shell', 'Defeat all eight bosses', 'L', 500, 1, () => bossesWon() >= 8],
  ['flawless', 'Untouchable', 'Win a boss battle without losing a heart', '◆', 100, 0, () => S.stats.flawless],
  ['arena1', 'Gladiator', 'Finish an Arena round', 'A', 20, 0, () => S.stats.arenaRounds >= 1],
  ['arena100', 'Champion', 'Score 100+ in one Arena round', 'C', 80, 1, () => S.stats.arenaBest >= 100],
  ['combo5', 'Combo Master', 'Answer 5 Arena questions in a row correctly', '5×', 40, 0, () => S.stats.arenaStreak >= 5],
  ['lab3', 'Alchemist', 'Brew a 3-stage pipeline', 'Δ', 30, 0, () => S.stats.lab3],
  ['laball', 'Grand Alchemist', 'Use all five stage types at the Alchemy table', '5', 60, 0, () => S.stats.stages.length >= 5],
  ['copy1', 'Blacksmith', 'Forge a command in the builder', 'F', 20, 0, () => S.stats.copies >= 1],
  ['copy10', 'Master Smith', 'Forge 10 commands in the builder', '10', 60, 0, () => S.stats.copies >= 10],
  ['card10', 'Collector', 'Find 10 different cards', '10', 40, 0, () => nUnique() >= 10],
  ['card50', 'Curator', 'Find 50 different cards', '50', 120, 1, () => nUnique() >= 50],
  ['card150', 'Archivist', 'Find 150 different cards', '150', 300, 1, () => nUnique() >= 150],
  ['epic1', 'Epic Find', 'Find an Epic card', 'E', 50, 0, () => hasR(3)],
  ['leg1', 'Legendary!', 'Find a Legendary card', 'L', 100, 0, () => hasR(4)],
  ['set1', 'Set Complete', 'Own every card of a module (4+ cards)', 'S', 150, 1, setDone],
  ['day3', 'Kindled', 'Reach a 3-day streak', '3', 50, 0, () => S.streak >= 3],
  ['day7', 'Blazing', 'Reach a 7-day streak', '7', 150, 1, () => S.streak >= 7],
  ['day30', 'Eternal Flame', 'Reach a 30-day streak', '30', 500, 1, () => S.streak >= 30],
  ['win10', 'Far Explorer', 'Scout 10 Windows-module commands', 'W', 40, 0, () => S.stats.win >= 10],
  ['alias20', 'Alias Hunter', 'Open 20 commands from the Alias wall', '@', 40, 0, () => S.stats.alias >= 20],
  ['owl', 'Night Owl', 'Study a command between midnight and 5 AM', '☾', 30, 0, () => S.stats.owl],
  ['shop1', 'Patron', 'Buy something in the shop', 'P', 20, 0, () => S.stats.bought >= 1],
  ['skins', 'Fashionista', 'Own every skin', '✦', 200, 1, () => Object.keys(SKINS).every(k => S.skins.includes(k))],
  ['rich', "Dragon's Hoard", 'Hold 1,000 gold at once', 'G', 100, 0, () => S.gold >= 1000],
  ['lv10', 'Double Digits', 'Reach hero level 10', '10', 200, 1, () => lvlOf(S.xp) >= 10]
];
function medal(g, on) { return `<svg width="48" height="56" viewBox="0 0 48 56" aria-hidden="true"><path d="M14 0h8l4 14-8 2zM34 0h-8l-4 14 8 2z" fill="${on ? '#d9471b' : '#555'}"/><circle cx="24" cy="34" r="20" fill="${on ? 'url(#mg)' : '#3a4356'}" stroke="${on ? '#8a5d0c' : '#2a3142'}" stroke-width="2"/><circle cx="24" cy="34" r="15" fill="none" stroke="${on ? '#fff3b8' : '#4a5568'}" stroke-width="1.2" opacity=".7"/><text x="24" y="${g.length > 2 ? 39 : 40}" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="${g.length > 2 ? 11 : g.length > 1 ? 14 : 17}" fill="${on ? '#5a3a06' : '#6b7486'}">${esc(g)}</text><defs><radialGradient id="mg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#f5c451"/><stop offset="1" stop-color="#b07a12"/></radialGradient></defs></svg>`; }
let achBusy = false;
function checkAch() {
  if (achBusy) return; achBusy = true;
  for (const [id, name, , g, gold, chest, test] of ACH) {
    if (S.ach[id]) continue;
    let ok = false; try { ok = !!test(); } catch (e) {}
    if (ok) { S.ach[id] = today(); S.gold += gold; if (chest) S.chests.std++; save(); sfx('ach'); toast(`${medal(g, true).replace('width="48" height="56"', 'width="30" height="36"')}<span>Trophy unlocked: <b>${esc(name)}</b><br><span style="font-weight:500"><span class="coin"></span> +${gold}${chest ? ' · treasure chest' : ''}</span></span>`, 'ach'); }
  }
  achBusy = false; drawHud(); drawAch();
}
function drawAch() {
  const n = Object.keys(S.ach).length;
  $('achLede').textContent = `${n} of ${ACH.length} trophies unlocked. Each one pays out gold, and the bigger ones drop a treasure chest.`;
  $('agrid2').innerHTML = ACH.map(([id, name, desc, g, gold, chest]) => `<div class="ach ${S.ach[id] ? '' : 'lock'}">${medal(g, !!S.ach[id])}<div><b>${esc(name)}</b><span>${esc(desc)}</span><br><span class="gold" style="font-size:12px"><span class="coin"></span> ${gold}${chest ? ' + chest' : ''}${S.ach[id] ? ' · ' + esc(S.ach[id]) : ''}</span></div></div>`).join('');
}

/* ---------- HUD & character ---------- */
const EMB = {
  wizard: '<path d="M20 4 L31 30 H9Z" fill="var(--acc)"/><path d="M6 30h28v4H6z" fill="var(--acc)"/><circle cx="20" cy="18" r="2.5" fill="#fff6d8"/><path d="M25 10l1 2 2 .5-2 .5-1 2-.5-2-2-.5 2-.5z" fill="#fff6d8"/>',
  paladin: '<path d="M20 4l12 4v9c0 8-5 13-12 16C13 30 8 25 8 17V8z" fill="var(--acc)"/><path d="M18 10h4v6h6v4h-6v8h-4v-8h-6v-4h6z" fill="#3a2706"/>',
  ranger: '<path d="M10 6 C30 10 30 30 10 34" fill="none" stroke="var(--acc)" stroke-width="3"/><path d="M10 6V34" stroke="#fff6d8" stroke-width="1"/><path d="M8 20h24M28 16l5 4-5 4" fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round"/>',
  rogue: '<path d="M20 3l4 20h-8z" fill="#e8eefc"/><path d="M12 23h16v3H12z" fill="var(--acc)"/><path d="M18 26h4v8h-4z" fill="#8a5a2b"/><circle cx="20" cy="36" r="2.2" fill="var(--acc)"/>'
};
const emblem = (cls, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">${EMB[cls] || EMB.wizard}</svg>`;
function drawHud() {
  const L = lvlOf(S.xp), lo = xpAt(L), hi = xpAt(L + 1);
  $('hLv').textContent = L; $('hEmb').innerHTML = emblem(S.cls);
  $('hTitle').textContent = (S.hero ? S.hero + ', ' : '') + (S.title || rankOf(L));
  $('hBar').style.width = ((S.xp - lo) / (hi - lo) * 100) + '%';
  $('hXp').textContent = `${fmt(S.xp)} / ${fmt(hi)} XP`;
  $('nGold').textContent = fmt(S.gold); $('nChest').textContent = chestCount();
  $('pChest').classList.toggle('hot', chestCount() > 0);
  $('sLv').textContent = L; $('sCards').textContent = `${nUnique()}/${CARDS.length}`; $('sBoss').textContent = `${bossesWon()}/8`; $('sAch').textContent = `${Object.keys(S.ach).length}/${ACH.length}`;
  $('gChest').textContent = chestCount(); $('openChest').disabled = !chestCount();
  const toNext = 10 - (S.studiedDeep % 10); $('nextChest').textContent = `Study ${toNext} more deep command${toNext === 1 ? '' : 's'} in the Codex for a scholar's chest.`;
  document.documentElement.dataset.skin = S.skin;
  if ($('tiles')) drawTiles();
}
$('pChest').addEventListener('click', () => chestCount() ? openChest() : (location.hash = '#grimoire'));
$('pStreak').addEventListener('click', () => go('daily'));
$('hAv').addEventListener('click', () => go('shop'));

/* ---------- quest map ---------- */
(function buildMap() {
  const r = seeded('stars');
  $('stars').innerHTML = Array.from({ length: 80 }, (_, i) => `<circle cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 260).toFixed(0)}" r="${(r() * 1.6 + .4).toFixed(1)}" fill="#fff6dc" ${i % 5 === 0 ? `class="twinkle" style="animation-delay:${(r() * 3).toFixed(1)}s"` : `opacity="${(r() * .6 + .3).toFixed(2)}"`}/>`).join('');
  const t = seeded('trees'); let trees = '';
  for (let i = 0; i < 46; i++) { const x = t() * 1200, y = 455 + t() * 70, h = 18 + t() * 22; trees += `<path d="M${x.toFixed(0)} ${(y - h).toFixed(0)} L${(x + h * .38).toFixed(0)} ${y.toFixed(0)} H${(x - h * .38).toFixed(0)}Z"/>`; }
  $('trees').innerHTML = trees;
  const P = REGIONS; let d = `M${P[0].x} ${P[0].y}`;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; d += ` Q${(a.x + b.x) / 2} ${Math.max(a.y, b.y) + 40} ${b.x} ${b.y}`; }
  $('route').setAttribute('d', d);
})();
function drawMap() {
  $('nodes').innerHTML = REGIONS.map((g, i) => {
    const L = LESSONS[i], done = S.done[L.id], won = S.boss[L.id]?.won, cur = S.cur === L.id;
    const up = g.y > 400;
    return `<g class="node" data-l="${L.id}" tabindex="0" role="button" aria-label="Level ${i + 1}: ${esc(g.name)}${done ? ', cleared' : ''}${won ? ', boss defeated' : ''}">
      ${cur ? `<circle class="pulse" cx="${g.x}" cy="${g.y}" r="26" fill="none" stroke="${RCOL[i]}" stroke-width="4"/>` : ''}
      <circle cx="${g.x}" cy="${g.y + 4}" r="26" fill="#000" opacity=".35"/>
      <circle class="ring" cx="${g.x}" cy="${g.y}" r="26" fill="${done ? 'url(#nodeG)' : RCOL[i]}" stroke="${done ? '#fff3b8' : '#fff6dc'}" stroke-width="3"/><circle cx="${g.x - 8}" cy="${g.y - 9}" r="7" fill="#fff" opacity=".35"/>
      <text x="${g.x}" y="${g.y + 8}" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="22" fill="${done ? '#4a2f04' : '#14101e'}">${i + 1}</text>
      ${won ? `<path d="M${g.x - 14} ${g.y - 30} l4 -14 6 8 4 -12 4 12 6 -8 4 14z" fill="#ffd877" stroke="#8a5d0c" stroke-width="1.5"/>` : ''}
      <text class="lbl" x="${g.x}" y="${up ? g.y - 40 - (won ? 14 : 0) : g.y + 50}" text-anchor="middle">${esc(g.name)}</text></g>`;
  }).join('') + '<defs><radialGradient id="nodeG" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3b8"/><stop offset=".55" stop-color="#f5c451"/><stop offset="1" stop-color="#b07a12"/></radialGradient></defs>';
}
/* ---------- icons, menus, pages, router ---------- */
const IC = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z', flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-8z',
  castle: 'M4 21V9h3V6h2v3h2V4h2v5h2V6h2v3h3v12zM10 21v-5h4v5', book: 'M5 4a2 2 0 0 1 2-2h12v17H7a2 2 0 0 0-2 2zM5 21V4M9 7h6M9 11h6',
  cards: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 8l2.5 4-2.5 4-2.5-4z', trophy: 'M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6',
  bag: 'M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0', flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10',
  swords: 'M3 3l12 12M3 3h4M3 3v4M21 3L9 15M21 3h-4M21 3v4M6 18l-3 3M18 18l3 3M8 16l-2 2M16 16l2 2', sigma: 'M18 5H6l6 7-6 7h12',
  dollar: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  hourglass: 'M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10', flag: 'M5 21V3M5 4h11l-2 4 2 4H5',
  shield: 'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z', caret: 'M6 9l6 6 6-6'
};
const icon = (k, s = 22, w = 2.2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const PI = { // page: [title, icon, group, color1, color2, blurb]
  home: ['Home', 'home', 'home', '#ffcf4a', '#ff4fb3', 'Quest map and your hero'],
  daily: ['Daily quests', 'flame', 'quest', '#ff8a3d', '#ff4d6a', 'Streak, quests, command of the day'],
  academy: ['Academy', 'castle', 'quest', '#4f8cff', '#3ee6ff', '8 regions, quizzes and bosses'],
  codex: ['Codex', 'book', 'learn', '#3ee6ff', '#2fe0b8', 'Every command explained + builder'],
  operators: ['Operators', 'sigma', 'learn', '#2fe0b8', '#4f8cff', 'Every operator family'],
  variables: ['Parameters & variables', 'dollar', 'learn', '#a6f05a', '#3ee6ff', 'Common params, preference & automatic vars'],
  aliases: ['Aliases & shortcuts', 'link', 'learn', '#ff4fb3', '#ff8a3d', 'Alias wall + PSReadLine keys'],
  chronicle: ['Chronicle', 'hourglass', 'learn', '#4f8cff', '#a16bff', 'PowerShell 7 version history'],
  arena: ['Arena', 'swords', 'play', '#ff4d6a', '#ff8a3d', 'Timed name-that-command battles'],
  lab: ['Alchemy table', 'flask', 'play', '#a6f05a', '#2fe0b8', 'Build pipelines, watch objects change'],
  grimoire: ['Grimoire', 'cards', 'hero', '#a16bff', '#ff4fb3', 'Card collection and treasure chests'],
  trophies: ['Trophies', 'trophy', 'hero', '#ffcf4a', '#ff8a3d', 'Achievements and rewards'],
  shop: ['Shop & character', 'bag', 'hero', '#ff4fb3', '#a16bff', 'Skins, titles, class, chests']
};
const GROUPS = [['home', 'Home', 'home'], ['quest', 'Quest', 'flag'], ['learn', 'Learn', 'book'], ['play', 'Play', 'swords'], ['hero', 'Hero', 'shield']];
const PAGES = Object.keys(PI);
const RCOL = ['#a6f05a', '#3ee6ff', '#ffcf4a', '#ff8a3d', '#ff4d6a', '#2fe0b8', '#a16bff', '#ff4fb3'];
let page = 'home';
const mi = p => `<a class="mi" href="#${p}" data-p="${p}" style="--t1:${PI[p][3]};--t2:${PI[p][4]}"><span class="ic">${icon(PI[p][1])}</span><span><b>${esc(PI[p][0])}</b><small>${esc(PI[p][5])}</small></span></a>`;
const regLinks = () => `<div class="regs">${REGIONS.map((r, i) => `<a href="#region-${i + 1}"><i style="background:${RCOL[i]}"></i><span class="k">${i + 1}</span>${esc(r.name)}${S.boss['l' + (i + 1)]?.won ? ' ♛' : S.done['l' + (i + 1)] ? ' ✓' : ''}</a>`).join('')}</div>`;
const groupItems = g => PAGES.filter(p => PI[p][2] === g).map(mi).join('') + (g === 'quest' ? regLinks() : '');
function drawMenu() {
  $('menu').innerHTML = GROUPS.map(([g, label, ic]) => g === 'home' ? `<a href="#home" data-g="home">${icon(ic, 18)}${label}</a>` : `<div class="dd" data-g="${g}"><button class="ddb" aria-expanded="false">${icon(ic, 18)}${label}${icon('caret', 16).replace('<svg', '<svg class="car"')}</button><div class="panel">${groupItems(g)}</div></div>`).join('');
  $('tabbar').innerHTML = GROUPS.map(([g, label, ic]) => g === 'home' ? `<a class="tab" href="#home" data-g="home">${icon(ic)}${label}</a>` : `<button class="tab" data-g="${g}">${icon(ic)}${label}</button>`).join('');
  markNav();
}
function markNav() {
  const g = PI[page][2];
  document.querySelectorAll('#menu [data-g], #tabbar [data-g]').forEach(el => { const on = el.dataset.g === g; (el.classList.contains('dd') ? el.querySelector('.ddb') : el).classList.toggle('act', on); });
  document.querySelectorAll('.mi').forEach(el => el.classList.toggle('act', el.dataset.p === page));
}
const closeMenus = () => { document.querySelectorAll('.dd.open').forEach(d => { d.classList.remove('open'); d.querySelector('.ddb').setAttribute('aria-expanded', 'false'); }); $('sheet').hidden = true; };
$('menu').addEventListener('click', e => {
  const b = e.target.closest('.ddb'); if (b) { const d = b.parentElement, open = !d.classList.contains('open'); closeMenus(); d.classList.toggle('open', open); b.setAttribute('aria-expanded', open); e.stopPropagation(); return; }
  if (e.target.closest('a')) closeMenus();
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) document.querySelectorAll('.dd.open').forEach(d => d.classList.remove('open')); });
$('tabbar').addEventListener('click', e => {
  const t = e.target.closest('button.tab'); if (!t) { closeMenus(); return; }
  const g = t.dataset.g; if (!$('sheet').hidden && $('sheet').dataset.g === g) { closeMenus(); return; }
  $('sheetIn').innerHTML = `<h3>${GROUPS.find(x => x[0] === g)[1]}</h3>${groupItems(g)}`; $('sheet').dataset.g = g; $('sheet').hidden = false;
});
$('sheet').addEventListener('click', e => { if (e.target.id === 'sheet' || e.target.closest('a')) closeMenus(); });
function show(p, anchor) {
  if (!PAGES.includes(p)) p = 'home';
  const changed = p !== page; page = p;
  document.querySelectorAll('.page').forEach(sec => { sec.hidden = sec.dataset.page !== p; });
  document.body.dataset.page = p; markNav(); closeMenus();
  document.title = p === 'home' ? 'PowerShell Quest' : `${PI[p][0]} · PowerShell Quest`;
  if (anchor) setTimeout(() => anchor.scrollIntoView({ behavior: 'auto' }), 0); else if (changed || !anchor) scrollTo(0, 0);
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('cmd-')) { if (page === 'home') show('codex'); openCmd(h.slice(4)); return; }
  const m = h.match(/^region-(\d)$/);
  if (m && LESSONS[+m[1] - 1]) { S.cur = 'l' + m[1]; save(); drawMap(); drawLesson(); show('academy'); return; }
  if (PAGES.includes(h)) { show(h); return; }
  if (h === 'top' || !h) { show('home'); return; }
  const el = document.getElementById(h), pg = el && el.closest('.page');
  if (pg) show(pg.dataset.page, el); else show('home');
}
function go(p) { if (location.hash === '#' + p) route(); else location.hash = p; }
addEventListener('hashchange', route);
document.querySelectorAll('.page').forEach(sec => { const p = sec.dataset.page; if (p === 'home') return; const h2 = sec.querySelector('h2'); if (h2) h2.insertAdjacentHTML('beforebegin', `<div class="crumb">${icon(PI[p][1], 15)}${esc(GROUPS.find(g => g[0] === PI[p][2])[1])} › ${esc(PI[p][0])}</div>`); });
function drawTiles() {
  ensureDay();
  const stat = { daily: `${S.day.cl.length}/3 quests claimed · streak ${streakNow()}`, academy: `${Object.keys(S.done).length}/8 regions cleared · ${bossesWon()}/8 bosses`, codex: `${seen.size} studied of ${fmt(ALL.length)}`, grimoire: `${nUnique()}/${CARDS.length} cards · ${chestCount()} chest${chestCount() === 1 ? '' : 's'} waiting`, trophies: `${Object.keys(S.ach).length}/${ACH.length} unlocked`, shop: `${fmt(S.gold)} gold to spend`, arena: `Best score ${S.stats.arenaBest}`, lab: S.stats.lab3 ? 'Master brewer' : 'Brew your first pipeline', operators: `${OPS.length} operator families`, variables: `${COMMONPARAMS.length + PREFVARS.length + AUTOVARS.length} entries`, aliases: `${ALIASES.length} aliases · ${KEYS.length} key bindings`, chronicle: 'From 7.0 to 7.7' };
  $('tiles').innerHTML = PAGES.filter(p => p !== 'home').map(p => `<a class="tile" href="#${p}" style="--t1:${PI[p][3]};--t2:${PI[p][4]}"><span class="ic">${icon(PI[p][1], 26)}</span><b>${esc(PI[p][0])}</b><span>${esc(PI[p][5])}</span><span class="st">${esc(stat[p] || '')}</span></a>`).join('');
}
/* sparkle sky */
(function sky() {
  const cv = $('sky'); if (reduce) return; const cx = cv.getContext('2d'); let W, H, P = [];
  const cols = ['#ffcf4a', '#ff4fb3', '#3ee6ff', '#a6f05a', '#a16bff', '#ffffff'];
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; P = Array.from({ length: Math.min(70, Math.round(W / 18)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .6, vy: -(Math.random() * .25 + .05), vx: (Math.random() - .5) * .15, t: Math.random() * 6.28, c: pick(cols) })); };
  size(); addEventListener('resize', size);
  (function loop() {
    if (!document.hidden) { cx.clearRect(0, 0, W, H); for (const p of P) { p.x += p.vx; p.y += p.vy; p.t += .03; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } const a = .35 + .35 * Math.sin(p.t); cx.globalAlpha = a; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); if (p.r > 2) { cx.fillRect(p.x - p.r * 2.5, p.y - .4, p.r * 5, .8); cx.fillRect(p.x - .4, p.y - p.r * 2.5, .8, p.r * 5); } } cx.globalAlpha = 1; }
    requestAnimationFrame(loop);
  })();
})();
const goLevel = id => { S.cur = id; save(); drawMap(); drawLesson(); go('region-' + id.slice(1)); };
$('nodes').addEventListener('click', e => { const n = e.target.closest('[data-l]'); if (n) goLevel(n.dataset.l); });
$('nodes').addEventListener('keydown', e => { const n = e.target.closest('[data-l]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goLevel(n.dataset.l); } });

/* ---------- academy ---------- */
function drawLesson() {
  const i = Math.max(0, LESSONS.findIndex(l => l.id === S.cur)), L = LESSONS[i], B = BOSSES[i], R = REGIONS[i];
  const ans = S.quiz[L.id] || {};
  const qs = L.q.map((q, qi) => { const a = ans[qi]; return `<div class="qq"><p>${qi + 1}. ${md(q[0])}</p><div class="opts">${q[1].map((o, oi) => `<button class="opt ${a !== undefined ? (oi === q[2] ? 'right' : (oi === a ? 'wrong' : '')) : ''}" data-q="${qi}" data-o="${oi}" ${a !== undefined ? 'disabled' : ''}>${md(o)}</button>`).join('')}</div>${a !== undefined ? `<div class="why">${a === q[2] ? 'Correct. ' : 'Not quite. '}${md(q[3])}</div>` : ''}</div>`; }).join('');
  const answered = Object.keys(ans).length, right = L.q.filter((q, qi) => ans[qi] === q[2]).length;
  const result = answered === L.q.length ? `<p style="font-weight:700;color:${right >= 3 ? 'var(--xp)' : 'var(--gold)'}">${right}/${L.q.length} correct — ${right >= 3 ? 'region cleared!' : 'you need 3 to clear the region.'}</p><button class="btn sm" id="retry">Retry quiz</button>` : '';
  const bw = S.boss[L.id];
  $('lessonBody').innerHTML = `<div class="lhead"><h2 style="margin:0">${i + 1}. ${esc(R.name)}</h2><span class="rk">${esc(L.title)}</span></div><p class="lede">${esc(L.blurb)}</p>` +
    L.s.map((s, si) => `<div class="sec" id="sec-${L.id}-${si}"><h3>${esc(s.h)}</h3><p>${md(s.t)}</p>${s.code ? codeBlock(s.code, s.out) : ''}</div>`).join('') +
    `<div class="quiz" id="quiz-${L.id}"><h3>Region quiz</h3><p class="note">Clear it for XP, 50 gold and a treasure chest.</p>${qs}${result}</div>` +
    `<div class="bossbar">${bossSVG(B, i, 90)}<div class="bt"><span class="note">Region boss</span><br><b>${esc(B.name)}</b><br><span class="note">${bw?.won ? `Defeated${bw.flawless ? ' flawlessly' : ''} · fight again for practice gold` : `${B.hp} HP · win the title "${esc(B.title)}", a boss chest and 250 XP`}</span></div><button class="btn red" data-boss="${i}">${bw?.won ? 'Rematch' : 'Challenge boss'}</button></div>` +
    `<div class="lnav">${i > 0 ? `<button class="btn" data-l="${LESSONS[i - 1].id}">← ${esc(REGIONS[i - 1].name)}</button>` : '<span></span>'}${i < LESSONS.length - 1 ? `<button class="btn pri" data-l="${LESSONS[i + 1].id}">${esc(REGIONS[i + 1].name)} →</button>` : ''}</div>`;
  $('lessonToc').innerHTML = L.s.map((s, si) => `<a href="#sec-${L.id}-${si}">${esc(s.h)}</a>`).join('') + `<a href="#quiz-${L.id}">Quiz and boss</a>`;
  $('lessonCmds').innerHTML = L.cmds.split(' ').map(n => `<button data-cmd="${esc(n)}">${esc(n)}</button>`).join('');
}
$('academy').addEventListener('click', e => {
  const l = e.target.closest('[data-l]'); if (l) { goLevel(l.dataset.l); return; }
  const b = e.target.closest('[data-boss]'); if (b) { startBoss(+b.dataset.boss); return; }
  const o = e.target.closest('.opt[data-q]');
  if (o) {
    const L = LESSONS.find(x => x.id === S.cur), qi = +o.dataset.q, oi = +o.dataset.o;
    S.quiz[L.id] = S.quiz[L.id] || {}; S.quiz[L.id][qi] = oi; save();
    sfx(oi === L.q[qi][2] ? 'coin' : 'miss');
    const ans = S.quiz[L.id];
    if (Object.keys(ans).length === L.q.length) {
      const right = L.q.filter((q, j) => ans[j] === q[2]).length;
      if (right === L.q.length) S.stats.perfect = true;
      if (right >= 3) { track('quiz'); if (!S.done[L.id]) { S.done[L.id] = true; save(); gain(100 + right * 10, 50, `Region cleared: ${REGIONS[LESSONS.indexOf(L)].name}`); addChest('std', 'region cleared'); drawMap(); } }
    }
    drawLesson(); return;
  }
  if (e.target.id === 'retry') { delete S.quiz[S.cur]; save(); drawLesson(); $('quiz-' + S.cur).scrollIntoView(); }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b && !b.closest('.ov')) openCmd(b.dataset.cmd, b.closest('.al') ? 'alias' : ''); });
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (!b) return; navigator.clipboard?.writeText(b.dataset.copy).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); }).catch(() => { b.textContent = 'Select & copy'; }); });

/* ---------- boss battles ---------- */
function bossSVG(B, i, size) {
  const c = B.hue, horns = i % 2 === 0, crown = i === 7;
  return `<svg ${size ? `width="${size}" height="${size}"` : ''} viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="186" rx="62" ry="10" fill="#000" opacity=".4"/>
  ${horns ? `<path d="M58 70 C40 40 44 20 56 8 C58 32 70 46 80 58Z M142 70 C160 40 156 20 144 8 C142 32 130 46 120 58Z" fill="#e9e0c8"/>` : `<path d="M50 80 L30 50 L62 66Z M150 80 L170 50 L138 66Z M100 40 L88 20 L112 20Z" fill="${c}" opacity=".85"/>`}
  ${crown ? '<path d="M64 52 l10 -26 14 16 12 -24 12 24 14 -16 10 26z" fill="#ffd877" stroke="#8a5d0c" stroke-width="2"/>' : ''}
  <path d="M100 50 C150 50 172 92 168 132 C164 168 136 182 100 182 C64 182 36 168 32 132 C28 92 50 50 100 50Z" fill="${c}"/>
  <path d="M100 50 C150 50 172 92 168 132 C150 100 120 84 100 84 C80 84 50 100 32 132 C28 92 50 50 100 50Z" fill="#fff" opacity=".12"/>
  <path d="M40 150 C60 176 140 176 160 150 C150 172 128 182 100 182 C72 182 50 172 40 150Z" fill="#000" opacity=".25"/>
  <path d="M62 104 l26 8 -4 12 -22 -6z M138 104 l-26 8 4 12 22 -6z" fill="#14060a"/><circle cx="76" cy="114" r="5" fill="#ffe66b"/><circle cx="124" cy="114" r="5" fill="#ffe66b"/>
  <path d="M70 142 Q100 162 130 142 Q100 150 70 142Z" fill="#14060a"/><path d="M80 145 l4 8 4 -7 M96 148 l4 8 4 -8 M112 146 l4 7 4 -8" fill="#f6f0e0"/></svg>`;
}
let BT = null;
function startBoss(i) {
  const L = LESSONS[i], B = BOSSES[i];
  const gen = L.cmds.split(' ').map(n => BY[n.toLowerCase()]).filter(c => c && c.syn).map(c => { const opts = shuffle([c.name, ...shuffle(CARDS.filter(x => x !== c && x.mod !== 'Built-in')).slice(0, 3).map(x => x.name)]); return [`Which command: “${c.syn}”`, opts, opts.indexOf(c.name), `That's ${c.name}.`]; });
  BT = { i, hp: B.hp, max: B.hp, hearts: 3, lost: 0, q: shuffle([...B.q, ...L.q, ...gen]), qi: 0, t0: 0, answered: false };
  $('bossOv').style.setProperty('--bh', B.hue); $('bossOv').classList.add('on'); document.body.style.overflow = 'hidden';
  drawBoss();
}
function bossQ() {
  if (BT.qi >= BT.q.length) { const lv = Math.min(4, BT.i < 3 ? 1 : BT.i < 6 ? 2 : 3); const c = pick(CARDS.filter(x => x.lvl <= lv + 1 && x.mod !== 'Built-in')); const opts = shuffle([c.name, ...shuffle(CARDS.filter(x => x !== c)).slice(0, 3).map(x => x.name)]); BT.q.push([`Which command: “${c.syn}”`, opts, opts.indexOf(c.name), `That's ${c.name}.`]); }
  return BT.q[BT.qi];
}
function drawBoss(fb) {
  const B = BOSSES[BT.i], q = bossQ();
  const hearts = Array.from({ length: 3 }, (_, k) => `<svg width="28" height="26" viewBox="0 0 28 26"><path d="M14 25 C-8 10 4 -6 14 6 C24 -6 36 10 14 25Z" fill="${k < BT.hearts ? '#ff4d5a' : '#3a2a30'}" stroke="#1a0a10" stroke-width="1.5"/></svg>`).join('');
  $('bossIn').innerHTML = `<div class="bport" id="bport">${bossSVG(B, BT.i)}<div class="bn">${esc(B.name)}</div><div class="hp"><i style="width:${BT.hp / BT.max * 100}%"></i></div><span class="note">${BT.hp} / ${BT.max} HP</span><div class="taunt">“${esc(B.taunt)}”</div></div>
  <div class="bq"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div class="hearts">${hearts}</div><span class="note">Answer within 5 s for a critical hit</span></div><p class="clue">${md(q[0])}</p><div class="opts">${q[1].map((o, oi) => `<button class="opt" data-ba="${oi}">${md(o)}</button>`).join('')}</div><div class="why" id="bWhy">${fb || ''}</div></div>`;
  BT.t0 = Date.now(); BT.answered = false;
}
function bossAnswer(oi) {
  if (BT.answered) return; BT.answered = true;
  const q = BT.q[BT.qi], ok = oi === q[2];
  $('bossIn').querySelectorAll('[data-ba]').forEach((b, k) => { b.disabled = true; if (k === q[2]) b.classList.add('right'); else if (k === oi) b.classList.add('wrong'); });
  if (ok) {
    const crit = Date.now() - BT.t0 < 5000, dmg = crit ? 2 : 1; BT.hp = Math.max(0, BT.hp - dmg);
    const p = $('bport'); p.querySelector('svg').classList.add('shake'); p.insertAdjacentHTML('beforeend', `<span class="dmg">${crit ? 'CRIT −2' : '−1'}</span>`);
    p.querySelector('.hp i').style.width = (BT.hp / BT.max * 100) + '%'; p.querySelector('.note').textContent = `${BT.hp} / ${BT.max} HP`; sfx('hit');
  } else { BT.hearts--; BT.lost++; $('bossIn').classList.add('shake'); setTimeout(() => $('bossIn').classList.remove('shake'), 450); sfx('miss'); }
  BT.qi++;
  const end = BT.hp <= 0 ? 'win' : BT.hearts <= 0 ? 'lose' : '';
  $('bWhy').innerHTML = `${ok ? '<b style="color:var(--xp)">Hit!</b> ' : '<b style="color:var(--err)">Ouch!</b> '}${md(q[3])}<br><button class="btn ${end ? 'pri' : 'red'}" id="bNext" style="margin-top:10px">${end === 'win' ? 'Claim victory' : end === 'lose' ? 'See result' : 'Next attack'}</button>`;
  $('bNext').focus();
  BT.end = end;
}
function bossEnd() {
  const B = BOSSES[BT.i], L = LESSONS[BT.i];
  if (BT.end === 'win') {
    const first = !S.boss[L.id]?.won, flawless = BT.lost === 0;
    S.boss[L.id] = { won: true, flawless: flawless || !!S.boss[L.id]?.flawless };
    if (flawless) S.stats.flawless = true;
    if (first && !S.titles.includes(B.title)) S.titles.push(B.title);
    save(); track('quiz');
    $('bossIn').innerHTML = `<div style="grid-column:1/-1;text-align:center"><h2 style="font-size:clamp(34px,6vw,64px);color:var(--gold)">Victory!</h2><p class="lede" style="margin:0 auto 10px">${esc(B.name)} is defeated${flawless ? ' — flawlessly' : ''}.</p><div class="loot">${first ? `<div class="box"><b>+250 XP</b></div><div class="box"><b><span class="coin"></span> +120</b></div><div class="box"><b>Boss chest</b></div><div class="box"><b>Title: ${esc(B.title)}</b></div>` : `<div class="box"><b>+60 XP</b></div><div class="box"><b><span class="coin"></span> +30</b></div>`}</div><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn pri" id="bOpen" ${first ? '' : 'hidden'}>Open boss chest</button><button class="btn" id="bClose">Back to the map</button></div></div>`;
    confetti(); sfx('level');
    if (first) { gain(250, 120, `Defeated ${B.name}`); S.chests.boss++; save(); drawHud(); } else gain(60, 30, `Rematch won vs ${B.name}`);
    drawMap(); drawLesson(); drawShop();
  } else {
    $('bossIn').innerHTML = `<div style="grid-column:1/-1;text-align:center"><h2 style="font-size:clamp(34px,6vw,60px);color:var(--err)">Defeated…</h2><p class="lede" style="margin:0 auto 16px">${esc(B.name)} survives with ${BT.hp} HP. Review the region and try again — every attempt teaches something.</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn red" id="bRetry">Try again</button><button class="btn" id="bClose">Back to studying</button></div></div>`;
  }
}
function closeBoss() { $('bossOv').classList.remove('on'); document.body.style.overflow = ''; BT = null; }
$('bossX').addEventListener('click', closeBoss);
$('bossIn').addEventListener('click', e => {
  const a = e.target.closest('[data-ba]'); if (a) { bossAnswer(+a.dataset.ba); return; }
  if (e.target.id === 'bNext') { if (BT.end) bossEnd(); else drawBoss(); return; }
  if (e.target.id === 'bClose') closeBoss();
  if (e.target.id === 'bRetry') startBoss(BT.i);
  if (e.target.id === 'bOpen') { closeBoss(); openChest('boss'); }
});

/* ---------- chests ---------- */
function openChest(prefer) {
  const kind = prefer && S.chests[prefer] ? prefer : S.chests.boss ? 'boss' : S.chests.epic ? 'epic' : S.chests.std ? 'std' : '';
  if (!kind) { toast('No chests yet — clear regions, finish dailies or buy one in the shop.'); return; }
  S.chests[kind]--;
  const got = kind === 'boss' ? [rollCard(), rollCard(), rollCard(2, [0, 0, 60, 30, 10])] : kind === 'epic' ? [rollCard(), rollCard(), rollCard(3, [0, 0, 0, 80, 20])] : [rollCard(), rollCard(), rollCard()];
  let dust = 0;
  const res = got.map(c => { const isNew = !S.cards[c.name]; S.cards[c.name] = (S.cards[c.name] || 0) + 1; if (!isNew) dust += DUST[rarity(c)]; return { c, isNew }; });
  S.gold += dust; save(); track('chest'); drawHud(); drawGrim();
  $('chestOv').style.setProperty('--bh', '#f5c451'); $('chestOv').classList.add('on'); document.body.style.overflow = 'hidden';
  const best = Math.max(...got.map(rarity));
  $('chestIn').innerHTML = `<h2 style="color:var(--gold)">${kind === 'boss' ? 'Boss chest' : kind === 'epic' ? 'Epic chest' : 'Treasure chest'}</h2><p class="lede" style="margin:0 auto">Tap each card to reveal it.</p>
  <div class="tgrid3">${res.map((r, k) => `<div class="flip" data-flip="${k}" style="position:relative"><div class="fi"><div class="fb"><svg width="60" height="60" viewBox="0 0 30 34"><path d="M15 1l13 5v10c0 8-6 14-13 17C8 30 2 24 2 16V6z" fill="var(--panel)" stroke="var(--acc)" stroke-width="2"/><path d="M9 11l6 5-6 5M16 22h6" fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="ff">${cardHTML(r.c, { lock: false, nocount: true })}</div></div><span class="newb ${r.isNew ? '' : 'dup'}" hidden>${r.isNew ? 'NEW!' : `+${DUST[rarity(r.c)]} gold`}</span></div>`).join('')}</div>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn pri" id="revealAll">Reveal all</button><button class="btn" id="chestAgain" ${chestCount() ? '' : 'hidden'}>Open another (${chestCount()})</button><button class="btn" id="chestDone">Done</button></div>${dust ? `<p class="note">Duplicates melted into <span class="coin"></span> ${dust} gold.</p>` : ''}`;
  $('chestIn').dataset.best = best; sfx('chest');
}
function flip(el) {
  if (el.classList.contains('open')) return; el.classList.add('open'); el.querySelector('.newb').hidden = false;
  const r = +el.querySelector('.tc').className.match(/r(\d)/)[1];
  if (r === 4) { confetti(['#ffb22e', '#fff6d8', '#ffd877']); sfx('legend'); banner('Legendary!', el.querySelector('.cn').textContent); } else if (r === 3) { sfx('ach'); }
  else sfx('coin');
}
const closeChest = () => { $('chestOv').classList.remove('on'); document.body.style.overflow = ''; };
$('chestX').addEventListener('click', closeChest);
$('chestIn').addEventListener('click', e => {
  const f = e.target.closest('[data-flip]'); if (f && !f.classList.contains('open')) { e.preventDefault(); flip(f); return; }
  if (e.target.id === 'revealAll') $('chestIn').querySelectorAll('[data-flip]').forEach((el, k) => setTimeout(() => flip(el), k * 250));
  if (e.target.id === 'chestAgain') openChest();
  if (e.target.id === 'chestDone') closeChest();
  const cb = e.target.closest('.flip.open [data-cmd]'); if (cb) { closeChest(); openCmd(cb.dataset.cmd); }
});
$('openChest').addEventListener('click', () => openChest());

/* ---------- grimoire ---------- */
let gFilter = 'all', gPage = 60;
function drawGrim() {
  const own = new Set(owned());
  $('colBar').style.width = (own.size / CARDS.length * 100) + '%';
  $('rar').innerHTML = [4, 3, 2, 1, 0].map(r => `<div><b style="color:${RC[r]}">${POOL[r].filter(c => own.has(c.name)).length}/${POOL[r].length}</b><span>${RN[r]}</span></div>`).join('');
  const list = CARDS.filter(c => gFilter === 'all' || (gFilter === 'own' ? own.has(c.name) : gFilter === 'miss' ? !own.has(c.name) : rarity(c) === +gFilter)).sort((a, b) => (own.has(b.name) - own.has(a.name)) || rarity(b) - rarity(a) || a.name.localeCompare(b.name));
  $('tgrid').innerHTML = list.slice(0, gPage).map(c => cardHTML(c)).join('') || '<p class="note">Nothing here yet.</p>';
  $('gCount').textContent = `${own.size} of ${CARDS.length} found`;
  $('gMore').style.display = list.length > gPage ? '' : 'none';
}
$('gScope').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; gFilter = b.dataset.g; gPage = 60; $('gScope').querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b)); drawGrim(); });
$('gMore').addEventListener('click', () => { gPage += 120; drawGrim(); });

/* ---------- codex ---------- */
const F = { q: '', mod: '', verb: '', lvl: '', scope: 'deep' };
let cPage = 60, rows = [];
$('fMod').innerHTML += [...new Set(ALL.map(c => c.mod))].sort().map(m => `<option>${esc(m)}</option>`).join('');
$('fVerb').innerHTML += [...new Set(ALL.map(c => verbOf(c.name)).filter(Boolean))].sort().map(v => `<option>${esc(v)}</option>`).join('');
function filter() {
  const q = F.q.trim().toLowerCase();
  const wild = /[*?]/.test(q) ? new RegExp('^' + q.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i') : null;
  rows = [];
  for (const c of ALL) {
    if (F.scope === 'deep' && !c.deep) continue; if (F.scope === 'core' && !CORE.has(c.mod)) continue; if (F.scope === 'win' && CORE.has(c.mod)) continue; if (F.scope === 'seen' && !seen.has(c.name)) continue;
    if (F.mod && c.mod !== F.mod) continue; if (F.verb && verbOf(c.name) !== F.verb) continue; if (F.lvl && String(c.lvl) !== F.lvl) continue;
    let sc = 1;
    if (q) { const n = c.name.toLowerCase();
      sc = wild ? (wild.test(c.name) ? 50 : 0) : n === q ? 100 : n.startsWith(q) ? 80 : n.includes(q) ? 60 : (c.a && c.a.toLowerCase().split(/[\s·,()]+/).includes(q)) ? 90 : ((c.syn || '').toLowerCase().includes(q) || (c.d || '').toLowerCase().includes(q)) ? 30 : (c.p || []).some(p => p[0].toLowerCase() === q.replace(/^-/, '')) ? 25 : c.mod.toLowerCase().includes(q) ? 20 : 0; }
    if (sc) rows.push([sc, c]);
  }
  if (q) rows.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name));
  rows = rows.map(r => r[1]);
}
function card(c) {
  const [rc, rl] = risk(c), have = S.cards[c.name];
  return `<button class="card" data-cmd="${esc(c.name)}"><span class="nm"><span>${esc(c.name)}</span>${have ? `<span class="gem" style="background:${RC[rarity(c)]}" title="${RN[rarity(c)]} card owned"></span>` : ''}</span><span class="sy">${esc(synOf(c))}</span><span class="meta"><span class="tag">${esc(c.mod.replace('Microsoft.PowerShell.', 'PS.'))}</span>${c.deep ? `<span class="tag lv">${LVL[c.lvl] || ''}</span>` : `<span class="tag">${esc(c.type)}</span>`}<span class="tag ${rc}">${rl}</span>${seen.has(c.name) ? '<span class="tag seen">Studied</span>' : ''}</span></button>`;
}
function drawGrid() {
  $('grid').innerHTML = rows.slice(0, cPage).map(card).join('') || '<p class="note">No commands match. Try the Full index scope or a shorter search.</p>';
  $('count').textContent = `${fmt(rows.length)} command${rows.length === 1 ? '' : 's'}`;
  $('moreBtn').style.display = rows.length > cPage ? '' : 'none'; $('moreBtn').textContent = `Show more (${fmt(rows.length - cPage)} left)`;
}
const refresh = () => { cPage = 60; filter(); drawGrid(); };
$('q').addEventListener('input', e => { F.q = e.target.value; refresh(); });
$('fMod').addEventListener('change', e => { F.mod = e.target.value; refresh(); });
$('fVerb').addEventListener('change', e => { F.verb = e.target.value; refresh(); });
$('fLvl').addEventListener('change', e => { F.lvl = e.target.value; refresh(); });
$('scope').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; F.scope = b.dataset.s; $('scope').querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x === b)); refresh(); });
$('moreBtn').addEventListener('click', () => { cPage += 90; drawGrid(); });
$('heroRandom').addEventListener('click', () => openCmd(pick(CARDS).name));
addEventListener('claude:export', e => e.detail.setRows('#grid', rows.map(c => ({ Command: c.name, Module: c.mod, Type: c.type, Level: LVL[c.lvl] || '', Summary: synOf(c), Aliases: c.a || '' }))));

/* ---------- drawer ---------- */
let cur = null, tab = 'ov', B = null;
const usable = c => (c.p || []).filter(p => !p[0].includes('/') && !p[0].includes(' '));
function syntax(c) {
  const ps = usable(c), pos = ps.filter(p => /\d/.test(p[2])).sort((a, b) => a[2].match(/\d/)[0] - b[2].match(/\d/)[0]), rest = ps.filter(p => !/\d/.test(p[2])).sort((a, b) => b[2].includes('M') - a[2].includes('M'));
  const one = p => p[1] === 'sw' ? `[-${p[0]}]` : (p[2].includes('M') ? `${/\d/.test(p[2]) ? `[-${p[0]}]` : `-${p[0]}`} <${p[1]}>` : `[${/\d/.test(p[2]) ? `[-${p[0]}]` : `-${p[0]}`} <${p[1]}>]`);
  return `${c.name} ${[...pos, ...rest].map(one).join(' ')} [<CommonParameters>]`;
}
const docUrl = c => c.mod === 'Built-in' ? '' : `https://learn.microsoft.com/powershell/module/${c.mod.toLowerCase()}/${c.name.toLowerCase()}`;
const flags = f => [f.includes('M') && '<span class="fl m">Mandatory</span>', /\d/.test(f) && `<span class="fl">Position ${f.match(/\d/)[0]}</span>`, f.includes('V') && '<span class="fl v">Pipeline: ByValue</span>', f.includes('N') && '<span class="fl v">Pipeline: ByPropertyName</span>', f.includes('W') && '<span class="fl">Wildcards</span>'].filter(Boolean).join('');
function openCmd(name, via) {
  const c = BY[String(name).toLowerCase()]; if (!c) { toast(`${esc(name)} isn't in the index`); return; }
  cur = c; tab = 'ov'; B = { sel: {}, val: {}, ex: new Set(), pipe: '' };
  if (via === 'alias') { S.stats.alias++; track('alias'); }
  if (c.name === cotd().name) track('cotd');
  if (!seen.has(c.name)) {
    seen.add(c.name); S.seen = [...seen]; const h = new Date().getHours(); if (h < 5) S.stats.owl = true;
    if (!CORE.has(c.mod)) { S.stats.win++; track('win'); }
    track('study');
    if (c.deep) { S.studiedDeep++; gain(5, 3, `Studied ${esc(c.name)}`); if (S.studiedDeep % 10 === 0) addChest('std', `${S.studiedDeep} commands studied`); }
    else gain(2, 1, `Scouted ${esc(c.name)}`);
  }
  $('dName').textContent = c.name; $('dSyn').textContent = synOf(c);
  const [rc, rl] = risk(c), have = S.cards[c.name];
  $('dMeta').innerHTML = `<span class="tag">${esc(c.mod)}</span><span class="tag">${esc(c.type)}${c.ver ? ' ' + esc(c.ver) : ''}</span>${c.deep ? `<span class="tag lv">${LVL[c.lvl]}</span><span class="tag" style="color:${RC[rarity(c)]}">${RN[rarity(c)]} card${have ? ` ×${have}` : ' · not found yet'}</span>` : ''}<span class="tag ${rc}">${rl}</span>${c.v ? `<span class="tag">Since ${esc(c.v)}</span>` : ''}${c.a ? `<span class="tag">Aliases: ${esc(c.a)}</span>` : ''}`;
  $('dTabs').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.t === 'ov'); b.style.display = (c.deep || b.dataset.t === 'ov' || b.dataset.t === 'bu') ? '' : 'none'; });
  drawTab();
  $('drawer').classList.add('on'); $('shade').classList.add('on'); $('drawer').setAttribute('aria-hidden', 'false');
  if (/^[A-Za-z0-9-]+$/.test(c.name)) history.replaceState(null, '', '#cmd-' + c.name);
  $('dClose').focus(); drawGrid();
}
function closeCmd() { $('drawer').classList.remove('on'); $('shade').classList.remove('on'); $('drawer').setAttribute('aria-hidden', 'true'); if (location.hash.startsWith('#cmd-')) history.replaceState(null, '', '#' + page); }
$('dClose').addEventListener('click', closeCmd); $('shade').addEventListener('click', closeCmd);
$('dTabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; $('dTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); drawTab(); });
function drawTab() {
  const c = cur, body = $('dBody'); body.scrollTop = 0;
  if (tab === 'ov') {
    const v = VERBS[verbOf(c.name)], url = docUrl(c); let h = '';
    if (c.deep) {
      if (c.d) h += `<p>${md(c.d)}</p>`;
      if (c.p && c.p.length) h += `<h4>Syntax (simplified)</h4>${codeBlock(syntax(c))}<p class="note">Run <code>Get-Command ${esc(c.name)} -Syntax</code> to see every parameter set.</p>`;
      if (c.e && c.e[0]) h += `<h4>Quick start</h4>${codeBlock(c.e[0][0])}<p class="note">${md(c.e[0][1])}</p>`;
      if (c.t) h += `<h4>Tips and gotchas</h4><ul class="tips">${c.t.map(t => `<li>${md(t)}</li>`).join('')}</ul>`;
    } else {
      if (v) h += `<h4>Verb: ${esc(verbOf(c.name))} (${esc(v[0])} group)</h4><p>${esc(v[1])}</p>`;
      h += `<h4>Explore it on your machine</h4>${codeBlock(c.type === 'Alias' ? `Get-Alias ${c.name} | Select-Object Name, Definition\nGet-Help ${c.name} -Full` : `Get-Help ${c.name} -Full\nGet-Command ${c.name} -Syntax\n(Get-Command ${c.name}).Parameters.Keys\nGet-Help ${c.name} -Examples`)}<p class="note">This entry comes from your machine's command dump. Run <code>Update-Help -Module ${esc(c.mod)} -Scope CurrentUser</code> first if help is missing.</p>`;
    }
    h += `<h4>Module: ${esc(c.mod)}</h4><p>${esc(MODDESC[c.mod] || 'A module available on your system.')}</p>`;
    const sib = ALL.filter(x => x !== c && nounOf(x.name) === nounOf(c.name) && x.name.includes('-')).slice(0, 12).map(x => x.name);
    const rel = [...new Set([...(c.r ? c.r.split(' ').filter(n => BY[n.toLowerCase()]) : []), ...sib])];
    if (rel.length) h += `<h4>Related commands</h4><div class="rel">${rel.map(n => `<button data-cmd="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
    if (url) h += `<h4>Official docs</h4><p><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace('https://', ''))}</a></p>`;
    body.innerHTML = h;
  } else if (tab === 'pa') {
    body.innerHTML = c.p && c.p.length ? `<p class="note">${c.p.length} parameters, plus the common parameters (-Verbose, -ErrorAction, -OutVariable…) listed in the Lore library.</p><div class="scroll"><table class="ptable stack"><thead><tr><th>Parameter</th><th>Type</th><th>Details</th></tr></thead><tbody>${c.p.map(p => `<tr><td>-${esc(p[0])}</td><td class="ty">${p[1] === 'sw' ? 'switch' : esc(p[1])}</td><td>${flags(p[2])}${p[3] ? `<div>${md(p[3])}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p>No parameters besides the common parameters.</p>';
  } else if (tab === 'ex') {
    body.innerHTML = (c.e || []).map((e, i) => `<div class="ex"><h4>Example ${i + 1}</h4>${codeBlock(e[0])}<p>${md(e[1])}</p></div>`).join('') + `<h4>More examples on your machine</h4>${codeBlock(`Get-Help ${c.name} -Examples`)}`;
  } else drawBuilder();
}
const quoteVal = (v, type) => !v ? `<${type}>` : (/^[$@({'"]/.test(v) || /^-?\d+(\.\d+)?(KB|MB|GB|TB)?$/i.test(v) || /^[\w.\\:/*?~+-]+(,\s*[\w.\\:/*?~+-]+)*$/.test(v)) ? v : `'${v.replace(/'/g, "''")}'`;
const bParams = c => usable(c).filter(p => !/^(WhatIf|Confirm)$/.test(p[0]));
function built() { let s = cur.name; bParams(cur).forEach(p => { if (B.sel[p[0]]) s += p[1] === 'sw' ? ` -${p[0]}` : ` -${p[0]} ${quoteVal((B.val[p[0]] || '').trim(), p[1])}`; }); B.ex.forEach(x => s += ' ' + x); if (B.pipe) s += ' | ' + B.pipe; return s; }
function drawBuilder() {
  const c = cur, ps = bParams(c), sp = (c.p || []).some(p => p[0] === 'WhatIf');
  const extras = [...(sp ? ['-WhatIf', '-Confirm:$false'] : []), '-Verbose', '-ErrorAction Stop'];
  const pipes = ['Select-Object *', 'Format-Table -AutoSize', 'Format-List *', 'Where-Object { $_ }', 'Sort-Object', 'Measure-Object', "Export-Csv .\\out.csv", 'ConvertTo-Json -Depth 5', 'Out-GridView'];
  $('dBody').innerHTML = `<div class="built"><div class="code" id="bOut"></div></div><p class="note">Tick parameters and type values. Mandatory ones are marked <span class="fl m">M</span>; values with spaces are quoted for you. Copying a forged command earns XP.</p>
  ${ps.length ? ps.map(p => `<div class="bp"><label><input type="checkbox" data-bs="${esc(p[0])}" ${B.sel[p[0]] ? 'checked' : ''}>-${esc(p[0])}${p[2].includes('M') ? ' <span class="fl m">M</span>' : ''}</label>${p[1] === 'sw' ? '<span class="note">switch</span>' : `<input type="text" data-bv="${esc(p[0])}" placeholder="${esc(p[1])}" value="${esc(B.val[p[0]] || '')}" aria-label="${esc(p[0])} value">`}</div>`).join('') : `<p>Parameter details for this command aren't curated here. Add your own arguments, or run <code>Get-Command ${esc(c.name)} -Syntax</code>.</p><input type="text" id="bFree" placeholder="-Name value" style="width:100%" aria-label="Free-form arguments">`}
  <h4>Common parameters</h4><div class="bopts">${extras.map(x => `<button class="chip ${B.ex.has(x) ? 'on' : ''}" data-bx="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <h4>Pipe the output to…</h4><div class="bopts"><button class="chip ${!B.pipe ? 'on' : ''}" data-bp="">Nothing</button>${pipes.map(x => `<button class="chip ${B.pipe === x ? 'on' : ''}" data-bp="${esc(x)}">${esc(x.split(' ')[0])}</button>`).join('')}</div>
  <button class="btn pri" id="bCopy">Forge and copy</button>`;
  upd();
}
function upd() { let s = built(); const free = $('bFree'); if (free && free.value.trim()) s = s.replace(cur.name, cur.name + ' ' + free.value.trim()); $('bOut').innerHTML = hl(s); $('bOut').dataset.cmd = s; }
$('dBody').addEventListener('input', e => { const t = e.target; if (t.dataset.bv !== undefined) { B.val[t.dataset.bv] = t.value; if (t.value && !B.sel[t.dataset.bv]) { B.sel[t.dataset.bv] = true; const cb = $('dBody').querySelector(`[data-bs="${CSS.escape(t.dataset.bv)}"]`); if (cb) cb.checked = true; } upd(); } if (t.id === 'bFree') upd(); });
$('dBody').addEventListener('change', e => { const t = e.target; if (t.dataset.bs !== undefined) { B.sel[t.dataset.bs] = t.checked; upd(); } });
$('dBody').addEventListener('click', e => {
  const x = e.target.closest('[data-bx]'); if (x) { const v = x.dataset.bx; B.ex.has(v) ? B.ex.delete(v) : B.ex.add(v); x.classList.toggle('on'); upd(); return; }
  const p = e.target.closest('[data-bp]'); if (p) { B.pipe = p.dataset.bp; $('dBody').querySelectorAll('[data-bp]').forEach(b => b.classList.toggle('on', b === p)); upd(); return; }
  if (e.target.id === 'bCopy') navigator.clipboard?.writeText($('bOut').dataset.cmd).then(() => { S.stats.copies++; track('copy'); if (S.stats.copies <= 30) gain(4, 1, 'Forged a command'); else toast('Copied'); }).catch(() => toast('Copy blocked — select the text instead'));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('chestOv').classList.contains('on')) closeChest(); else if ($('bossOv').classList.contains('on')) closeBoss(); else if ($('drawer').classList.contains('on')) closeCmd(); }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); go('codex'); setTimeout(() => $('q').focus(), 50); }
});


/* ---------- shop & character ---------- */
const SW = { moon: ['#0b1424', '#1d3b6b', '#f5c451'], ember: ['#170d0b', '#5a2412', '#ff7a3d'], frost: ['#081621', '#1b4a6e', '#8fe6ff'], grove: ['#09160f', '#1d4a33', '#7ee69a'], royal: ['#100d1f', '#2d2560', '#ffcf5a'] };
function drawShop() {
  $('heroName').value = S.hero;
  $('classes').innerHTML = CLASSES.map(k => `<button class="cls ${S.cls === k.id ? 'on' : ''}" data-cls="${k.id}" title="${esc(k.blurb)}">${emblem(k.id, 34)}${esc(k.name)}<small>${esc(k.role)}</small></button>`).join('');
  const L = lvlOf(S.xp);
  $('titleSel').innerHTML = `<option value="">${esc(rankOf(L))} (rank)</option>` + S.titles.map(t => `<option ${S.title === t ? 'selected' : ''}>${esc(t)}</option>`).join('');
  $('skinSel').innerHTML = S.skins.map(k => `<option value="${k}" ${S.skin === k ? 'selected' : ''}>${esc(SKINS[k])}</option>`).join('');
  $('sndTog').checked = S.sound;
  const cl = CLASSES.find(k => k.id === S.cls);
  $('heroLine').textContent = `${S.hero || 'Adventurer'} the ${cl.name} (${cl.role}) — level ${L}, ${fmt(S.xp)} XP, ${S.titles.length} title${S.titles.length === 1 ? '' : 's'} earned. ${cl.blurb}`;
  $('sgrid').innerHTML = SHOP.map(it => {
    const sk = it.kind === 'skin' ? it.id.slice(5) : '', title = it.kind === 'title' ? it.name.replace('Title: ', '') : '';
    const own = (sk && S.skins.includes(sk)) || (title && S.titles.includes(title));
    return `<div class="item">${sk ? `<div class="swatch" style="background:linear-gradient(120deg,${SW[sk][0]},${SW[sk][1]} 60%,${SW[sk][2]})"></div>` : ''}<b>${esc(it.name)}</b><p>${esc(it.desc)}</p><button class="btn sm ${own ? '' : 'pri'}" data-buy="${it.id}" ${own || S.gold < it.cost ? 'disabled' : ''}>${own ? 'Owned' : `<span class="coin"></span> ${it.cost}`}</button></div>`;
  }).join('');
}
$('sgrid').addEventListener('click', e => {
  const b = e.target.closest('[data-buy]'); if (!b) return; const it = SHOP.find(x => x.id === b.dataset.buy); if (!it || S.gold < it.cost) return;
  S.gold -= it.cost; S.stats.bought++;
  if (it.kind === 'skin') { const k = it.id.slice(5); S.skins.push(k); S.skin = k; toast(`New skin: ${esc(SKINS[k])} — equipped`); }
  if (it.kind === 'title') { const t = it.name.replace('Title: ', ''); S.titles.push(t); S.title = t; toast(`Title equipped: ${esc(t)}`); }
  if (it.kind === 'chest') { S.chests[it.id === 'chest-epic' ? 'epic' : 'std']++; toast(`${esc(it.name)} added to your treasure`); }
  sfx('coin'); save(); drawHud(); drawShop(); checkAch();
});
$('classes').addEventListener('click', e => { const b = e.target.closest('[data-cls]'); if (!b) return; S.cls = b.dataset.cls; save(); drawShop(); drawHud(); });
$('heroName').addEventListener('input', e => { S.hero = e.target.value.trim().slice(0, 24); save(); drawHud(); });
$('heroName').addEventListener('change', drawShop);
$('titleSel').addEventListener('change', e => { S.title = e.target.value; save(); drawHud(); drawShop(); });
$('skinSel').addEventListener('change', e => { S.skin = e.target.value; save(); drawHud(); });
$('sndTog').addEventListener('change', e => { S.sound = e.target.checked; save(); if (S.sound) sfx('coin'); });

/* ---------- alchemy (pipeline lab) ---------- */
const DATA = {
  proc: [['chrome',14212,812.44,1210,734003200],['Code',9920,391.02,980,512753664],['pwsh',4410,88.17,640,182452224],['explorer',5124,61.9,2890,201326592],['Teams',7788,233.5,1540,623902720],['svchost',1108,40.2,710,41943040],['svchost',1376,12.8,388,29360128],['OneDrive',8132,19.7,820,98566144],['notepad',11240,0.4,240,15728640],['spotify',6640,140.3,910,309329920],['Discord',3320,77.6,1120,402653184],['node',12890,55.1,350,144703488],['dwm',1460,301.2,1690,167772160],['steam',9016,22.9,1010,262144000]].map(r => ({ Name: r[0], Id: r[1], CPU: r[2], Handles: r[3], WS: r[4] })),
  svc: [['Spooler','Print Spooler','Running','Automatic'],['wuauserv','Windows Update','Stopped','Manual'],['WinRM','Windows Remote Management','Running','Automatic'],['BITS','Background Intelligent Transfer Service','Running','Manual'],['Dnscache','DNS Client','Running','Automatic'],['Fax','Fax','Stopped','Manual'],['W32Time','Windows Time','Stopped','Manual'],['sshd','OpenSSH SSH Server','Running','Automatic'],['MSSQLSERVER','SQL Server (MSSQLSERVER)','Stopped','Automatic'],['WSearch','Windows Search','Running','AutomaticDelayedStart'],['TermService','Remote Desktop Services','Stopped','Manual'],['Audiosrv','Windows Audio','Running','Automatic'],['XblGameSave','Xbox Live Game Save','Stopped','Disabled'],['RemoteRegistry','Remote Registry','Stopped','Disabled']].map(r => ({ Name: r[0], DisplayName: r[1], Status: r[2], StartType: r[3] })),
  file: [['app.log','.log',5242880,'2026-12-17 22:14'],['worker.log','.log',1048576,'2026-12-18 01:02'],['report.xlsx','.xlsx',284672,'2026-12-10 09:30'],['backup.zip','.zip',2147483648,'2026-12-01 03:00'],['notes.txt','.txt',2048,'2026-12-18 00:45'],['deploy.ps1','.ps1',6144,'2026-12-16 18:20'],['profile.ps1','.ps1',3072,'2026-11-28 12:00'],['photo.jpg','.jpg',3407872,'2026-10-04 16:11'],['video.mp4','.mp4',734003200,'2026-09-21 20:05'],['data.csv','.csv',94208,'2026-12-15 14:40'],['config.json','.json',1536,'2026-12-12 08:12'],['old.log','.log',20971520,'2026-06-02 07:00'],['setup.exe','.exe',73400320,'2026-08-19 11:25'],['readme.md','.md',4096,'2026-12-14 10:10']].map(r => ({ Name: r[0], Extension: r[1], Length: r[2], LastWriteTime: r[3] }))
};
const SRC = { proc: 'Get-Process', svc: 'Get-Service', file: 'Get-ChildItem -File' };
let LAB = { src: 'proc', st: [{ t: 'sort', p: 'CPU', desc: true }, { t: 'select', first: '5', props: 'Name, Id, CPU' }] }, labWas = 2;
const OPSL = ['eq', 'ne', 'gt', 'ge', 'lt', 'le', 'like', 'notlike', 'match'];
const toNum = v => { const m = String(v).trim().match(/^(-?\d+(?:\.\d+)?)\s*(KB|MB|GB|TB)?$/i); if (!m) return NaN; return +m[1] * ({ KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 }[(m[2] || '').toUpperCase()] || 1); };
const wildRe = s => new RegExp('^' + s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
function cmp(a, op, v) {
  const na = typeof a === 'number', nv = toNum(v), sa = String(a).toLowerCase(), sv = String(v).toLowerCase();
  switch (op) { case 'eq': return na ? a === nv : sa === sv; case 'ne': return na ? a !== nv : sa !== sv; case 'gt': return na ? a > nv : sa > sv; case 'ge': return na ? a >= nv : sa >= sv; case 'lt': return na ? a < nv : sa < sv; case 'le': return na ? a <= nv : sa <= sv; case 'like': return wildRe(sv).test(String(a)); case 'notlike': return !wildRe(sv).test(String(a)); case 'match': try { return new RegExp(v, 'i').test(String(a)); } catch (e) { return false; } }
}
function applyStage(rows, s) {
  const keys = rows[0] ? Object.keys(rows[0]) : [], p = keys.includes(s.p) ? s.p : keys[0];
  if (s.t === 'where') return s.v === '' || s.v === undefined ? rows : rows.filter(r => cmp(r[p], s.op || 'eq', s.v));
  if (s.t === 'sort') return [...rows].sort((a, b) => (typeof a[p] === 'number' ? a[p] - b[p] : String(a[p]).localeCompare(String(b[p]))) * (s.desc ? -1 : 1));
  if (s.t === 'select') { let r = rows; const n = parseInt(s.first, 10); if (n > 0) r = r.slice(0, n); const props = (s.props || '').split(',').map(x => x.trim()).filter(x => keys.includes(x)); return props.length ? r.map(o => Object.fromEntries(props.map(k => [k, o[k]]))) : r; }
  if (s.t === 'group') { const m = new Map(); rows.forEach(r => { const k = String(r[p]); m.set(k, (m.get(k) || 0) + 1); }); return [...m].map(([k, n]) => ({ Count: n, Name: k })); }
  if (s.t === 'measure') { const v = rows.map(r => r[p]).filter(x => typeof x === 'number'), sum = v.reduce((a, b) => a + b, 0); return [{ Count: rows.length, Sum: +sum.toFixed(2), Average: v.length ? +(sum / v.length).toFixed(2) : '', Maximum: v.length ? Math.max(...v) : '', Minimum: v.length ? Math.min(...v) : '', Property: p }]; }
  return rows;
}
function stageCode(s, keys) {
  const p = keys.includes(s.p) ? s.p : keys[0];
  if (s.t === 'where') { const v = s.v ?? ''; return `Where-Object ${p} -${s.op || 'eq'} ${v === '' ? "''" : isNaN(toNum(v)) ? `'${String(v).replace(/'/g, "''")}'` : v}`; }
  if (s.t === 'sort') return `Sort-Object ${p}${s.desc ? ' -Descending' : ''}`;
  if (s.t === 'select') { const props = (s.props || '').split(',').map(x => x.trim()).filter(x => keys.includes(x)), n = parseInt(s.first, 10); return `Select-Object${n > 0 ? ' -First ' + n : ''}${props.length ? ' ' + props.join(', ') : ''}`; }
  if (s.t === 'group') return `Group-Object ${p} -NoElement`;
  if (s.t === 'measure') return `Measure-Object ${p} -Sum -Average -Maximum -Minimum`;
}
const NAMES = { where: 'Where-Object', sort: 'Sort-Object', select: 'Select-Object', group: 'Group-Object', measure: 'Measure-Object' };
function drawLab() {
  $('labSrc').value = LAB.src; let rows = DATA[LAB.src]; const parts = [SRC[LAB.src]]; let ui = '';
  LAB.st.forEach((s, i) => {
    const keys = rows[0] ? Object.keys(rows[0]) : ['Name'], opt = (list, v) => list.map(k => `<option ${k === v ? 'selected' : ''}>${esc(k)}</option>`).join('');
    let ctl = '';
    if (['where', 'sort', 'group', 'measure'].includes(s.t)) ctl += `<select data-i="${i}" data-k="p" aria-label="Property">${opt(keys, s.p)}</select>`;
    if (s.t === 'where') ctl += `<select data-i="${i}" data-k="op" aria-label="Operator">${OPSL.map(o => `<option value="${o}" ${o === (s.op || 'eq') ? 'selected' : ''}>-${o}</option>`).join('')}</select><input type="text" data-i="${i}" data-k="v" value="${esc(s.v ?? '')}" placeholder="value" aria-label="Value">`;
    if (s.t === 'sort') ctl += `<label style="display:flex;gap:6px;align-items:center;font-size:14px"><input type="checkbox" data-i="${i}" data-k="desc" ${s.desc ? 'checked' : ''}> -Descending</label>`;
    if (s.t === 'select') ctl += `<input type="text" data-i="${i}" data-k="first" value="${esc(s.first || '')}" placeholder="-First" style="width:80px" aria-label="First N"><input type="text" data-i="${i}" data-k="props" value="${esc(s.props || '')}" placeholder="${esc(keys.slice(0, 2).join(', '))}" style="width:180px" aria-label="Properties">`;
    ui += `<div class="stage"><span class="sn">| ${NAMES[s.t]}</span>${ctl}<button class="rm" data-rm="${i}" aria-label="Remove stage">✕</button></div>`;
    parts.push(stageCode(s, keys)); rows = applyStage(rows, s);
  });
  $('stages').innerHTML = ui;
  $('labCode').innerHTML = `<button class="copy" data-copy="${esc(parts.join(' | '))}">Copy</button>` + hl(parts.join(' |\n  '));
  const keys = rows[0] ? Object.keys(rows[0]) : [], show = (k, v) => (k === 'WS' || k === 'Length') && typeof v === 'number' ? fmt(v) : v;
  $('labRes').innerHTML = rows.length ? `<table><thead><tr>${keys.map(k => `<th>${esc(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${keys.map(k => `<td>${esc(show(k, r[k]))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p style="padding:16px" class="note">No objects made it through the pipeline.</p>';
  const types = new Set([...S.stats.stages, ...LAB.st.map(s => s.t)]); if (types.size !== S.stats.stages.length) { S.stats.stages = [...types]; save(); checkAch(); }
  if (LAB.st.length >= 3 && labWas < 3) { S.stats.lab3 = true; track('lab'); if (!S.ach.lab3) gain(25, 10, 'First 3-stage brew'); }
  labWas = LAB.st.length;
}
$('adders').innerHTML = Object.entries(NAMES).map(([k, v]) => `<button class="chip" data-add="${k}">+ ${v}</button>`).join('');
const PRESETS = [['Top 5 CPU hogs', { src: 'proc', st: [{ t: 'sort', p: 'CPU', desc: true }, { t: 'select', first: '5', props: 'Name, CPU' }] }], ['Processes over 300MB', { src: 'proc', st: [{ t: 'where', p: 'WS', op: 'gt', v: '300MB' }, { t: 'sort', p: 'WS', desc: true }] }], ['Stopped auto services', { src: 'svc', st: [{ t: 'where', p: 'Status', op: 'eq', v: 'Stopped' }, { t: 'where', p: 'StartType', op: 'like', v: 'Auto*' }] }], ['Files by extension', { src: 'file', st: [{ t: 'group', p: 'Extension' }, { t: 'sort', p: 'Count', desc: true }] }], ['Total log size', { src: 'file', st: [{ t: 'where', p: 'Extension', op: 'eq', v: '.log' }, { t: 'measure', p: 'Length' }] }]];
$('presets').innerHTML = '<span class="note" style="align-self:center;margin-right:6px">Recipes:</span>' + PRESETS.map((p, i) => `<button class="chip" data-pre="${i}">${esc(p[0])}</button>`).join('');
$('lab').addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { LAB.st.push({ t: a.dataset.add, p: Object.keys(DATA[LAB.src][0])[0], op: 'eq', v: '' }); drawLab(); return; }
  const r = e.target.closest('[data-rm]'); if (r) { LAB.st.splice(+r.dataset.rm, 1); drawLab(); return; }
  const p = e.target.closest('[data-pre]'); if (p) { LAB = JSON.parse(JSON.stringify(PRESETS[+p.dataset.pre][1])); drawLab(); }
});
$('lab').addEventListener('change', e => { const t = e.target; if (t.id === 'labSrc') { LAB = { src: t.value, st: [] }; drawLab(); return; } if ((t.dataset.i !== undefined && t.tagName === 'SELECT') || t.type === 'checkbox') { LAB.st[+t.dataset.i][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; drawLab(); } });
$('lab').addEventListener('input', e => { const t = e.target; if (t.dataset.i !== undefined && t.type === 'text') { LAB.st[+t.dataset.i][t.dataset.k] = t.value; const pos = t.selectionStart, i = t.dataset.i, k = t.dataset.k; drawLab(); const n = $('stages').querySelector(`[data-i="${i}"][data-k="${k}"]`); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } });

/* ---------- arena ---------- */
let Q = null, diff = 1, qTimer = null;
const idle = () => `<h3>Ready, gladiator?</h3><p class="clue">You'll see what a command does. Pick the right name before the bar runs out.</p><button class="btn pri" id="qStart">Enter the Arena</button>`;
function questStart() { Q = { i: 0, score: 0, streak: 0, pool: CMD.filter(c => c.lvl <= diff && c.lvl >= Math.max(1, diff - 1) && c.mod !== 'Built-in'), used: new Set() }; nextQ(); }
function nextQ() {
  clearInterval(qTimer);
  if (Q.i >= 10) {
    S.stats.arenaRounds++; const isBest = Q.score > S.stats.arenaBest; S.stats.arenaBest = Math.max(S.stats.arenaBest, Q.score); save(); $('qsBest').textContent = S.stats.arenaBest; checkAch();
    $('arenaBox').innerHTML = `<h3>Round over</h3><p class="clue">${Q.score} points.${isBest ? ' New personal best!' : ''}</p><button class="btn pri" id="qStart">Fight again</button>`;
    if (isBest && Q.score) { confetti(); sfx('level'); }
    return;
  }
  let a; do { a = pick(Q.pool); } while (Q.used.has(a.name) && Q.used.size < Q.pool.length); Q.used.add(a.name);
  const near = CMD.filter(c => c !== a && c.mod !== 'Built-in' && (verbOf(c.name) === verbOf(a.name) || nounOf(c.name) === nounOf(a.name))), others = CMD.filter(c => c !== a && c.mod !== 'Built-in');
  const opts = new Set([a.name]); while (opts.size < 4) opts.add(pick(near.length > opts.size + 2 && Math.random() < .7 ? near : others).name);
  Q.cur = { a, opts: shuffle([...opts]), t0: Date.now() };
  const clue = a.syn.replace(new RegExp(a.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '▢▢▢');
  $('arenaBox').innerHTML = `<div class="timer"><i id="qBar"></i></div><span class="note">Round ${Q.i + 1} of 10 · ${esc(a.mod.replace('Microsoft.PowerShell.', ''))}</span><p class="clue">${esc(clue)}</p><div class="opts">${Q.cur.opts.map(o => `<button class="opt" data-qa="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="why" id="qWhy"></div>`;
  qTimer = setInterval(() => { const left = 1 - (Date.now() - Q.cur.t0) / 15000, bar = $('qBar'); if (bar) bar.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) answer(null); }, 100);
}
function answer(pickd) {
  clearInterval(qTimer); const { a } = Q.cur, ok = pickd === a.name;
  $('arenaBox').querySelectorAll('[data-qa]').forEach(b => { b.disabled = true; if (b.dataset.qa === a.name) b.classList.add('right'); else if (b.dataset.qa === pickd) b.classList.add('wrong'); });
  if (ok) { Q.streak++; S.stats.arenaStreak = Math.max(S.stats.arenaStreak, Q.streak); const pts = 10 + (Q.streak >= 3 ? 5 : 0); Q.score += pts; track('arena'); gain(pts, 3, Q.streak >= 3 ? `Streak ×${Q.streak}` : ''); } else { Q.streak = 0; sfx('miss'); }
  $('qWhy').innerHTML = `${ok ? '<b style="color:var(--xp)">Correct!</b>' : pickd ? 'Not quite.' : 'Time’s up.'} <code>${esc(a.name)}</code>${a.e && a.e[0] ? ` — e.g. <code>${esc(a.e[0][0])}</code>` : ''} <button class="btn sm" data-cmd="${esc(a.name)}">Open</button> <button class="btn sm pri" id="qNext">Next</button>`;
  $('qsScore').textContent = Q.score; $('qsStreak').textContent = Q.streak; Q.i++;
}
$('arenaBox').addEventListener('click', e => { if (e.target.id === 'qStart') questStart(); else if (e.target.id === 'qNext') nextQ(); else { const b = e.target.closest('[data-qa]'); if (b && !b.disabled) answer(b.dataset.qa); } });
$('qDiff').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; diff = +b.dataset.d; $('qDiff').querySelectorAll('[data-d]').forEach(x => x.classList.toggle('on', x === b)); clearInterval(qTimer); $('arenaBox').innerHTML = idle(); });

/* ---------- lore & chronicle ---------- */
$('opgrid').innerHTML = OPS.map(g => `<div class="opg"><h3>${esc(g.g)}</h3><div class="scroll"><table>${g.items.map(i => `<tr><td>${esc(i[0])}</td><td>${esc(i[1])}</td><td>${esc(i[2])}</td></tr>`).join('')}</table></div></div>`).join('');
$('cpT').tBodies[0].innerHTML = COMMONPARAMS.map(p => `<tr><td>${esc(p[0])}</td><td><code>${esc(p[1])}</code></td><td>${esc(p[3])}</td></tr>`).join('');
$('pvT').tBodies[0].innerHTML = PREFVARS.map(p => `<tr><td>${esc(p[0])}</td><td><code>${esc(p[1])}</code></td><td>${esc(p[2])}</td></tr>`).join('');
$('avT').tBodies[0].innerHTML = AUTOVARS.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td></tr>`).join('');
$('kT').tBodies[0].innerHTML = KEYS.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td></tr>`).join('');
const drawAliases = q => { q = (q || '').toLowerCase(); $('agrid').innerHTML = ALIASES.filter(a => !q || a[0].toLowerCase().includes(q) || a[1].toLowerCase().includes(q)).map(a => `<button class="al" data-cmd="${esc(a[1].replace(/ \(Windows\)$/, ''))}"><b>${esc(a[0])}</b><span>${esc(a[1])}</span></button>`).join(''); };
$('aq').addEventListener('input', e => drawAliases(e.target.value));
$('tl').innerHTML = VERSIONS.map(v => `<div class="tv ${v[0] === '7.6' ? 'now' : ''}"><div><b>${esc(v[0])}</b><br><span class="lts">${esc(v[1])}</span></div><p>${esc(v[2])}</p></div>`).join('');

/* ---------- reset ---------- */
$('resetXp').addEventListener('click', e => { const b = e.target; if (b.dataset.sure) { S = fresh(); seen.clear(); save(); location.hash = '#home'; location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Click again to wipe everything'; setTimeout(() => { b.textContent = 'Reset progress'; delete b.dataset.sure; }, 3000); } });

/* ---------- boot ---------- */
drawMenu(); ensureDay(); drawHud(); drawMap(); drawDaily(); drawLesson(); refresh(); drawGrim(); drawAch(); drawShop(); drawLab(); drawAliases(''); $('arenaBox').innerHTML = idle(); $('qsBest').textContent = S.stats.arenaBest;
checkAch(); route();
if (!S.welcomed) { S.welcomed = true; save(); setTimeout(() => toast('Welcome, adventurer! A welcome chest is waiting — tap the chest in the top bar.', 'ach'), 900); }
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ F, lab: LAB }));
hot?.ready?.(d => { if (d && d.F) { Object.assign(F, d.F); $('q').value = F.q; $('fMod').value = F.mod; $('fVerb').value = F.verb; $('fLvl').value = F.lvl; $('scope').querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x.dataset.s === F.scope)); refresh(); } if (d && d.lab) { LAB = d.lab; labWas = LAB.st.length; drawLab(); } });
}
