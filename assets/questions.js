/* Harun Academy question bank: 60 deterministic, newly parameterized questions per local day. */
(function (root) {
  'use strict';
  const CHAPTERS = {
    1: 'عددهای صحیح و گویا',
    2: 'عددهای اول',
    3: 'چندضلعی‌ها',
    4: 'جبر و معادله'
  };
  const DIFFICULTIES = { easy: 'آسان', medium: 'متوسط', hard: 'پیشرفته' };
  const TYPES = { calculation: 'محاسباتی', logic: 'منطقی و استدلالی', geometry: 'هندسی', word: 'مسئله کاربردی' };

  function hashString(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rngFor(seed) {
    let x = seed >>> 0;
    return function () { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function rand(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; }
  function rat(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
  function add(a, b) { return rat(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return rat(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return rat(a.n * b.n, a.d * b.d); }
  function div(a, b) { return rat(a.n * b.d, a.d * b.n); }
  function fmt(f) { return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; }
  function shuffle(arr, rng) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function parseNumericAnswer(value) {
    const s = String(value).trim();
    if (/^-?\d+\/\d+$/.test(s)) { const [n, d] = s.split('/').map(Number); return { numeric: n / d, fraction: rat(n, d) }; }
    if (/^-?\d+(?:\.\d+)?$/.test(s)) { const n = Number(s); return { numeric: n, fraction: Number.isInteger(n) ? rat(n, 1) : null }; }
    return null;
  }
  function factorValue(value) {
    try {
      return String(value).split(' × ').reduce((total, term) => {
        const parts = term.split('^').map(Number); return total * Math.pow(parts[0], parts[1] || 1);
      }, 1);
    } catch (_) { return NaN; }
  }
  function numberDistractors(value) {
    const parsed = parseNumericAnswer(value);
    if (parsed && parsed.fraction) {
      const f = parsed.fraction;
      if (f.d === 1) return [String(f.n + 1), String(f.n - 1), String(f.n + 2), String(-f.n), String(f.n + 3)];
      return [fmt(rat(f.n + 1, f.d)), fmt(rat(f.n - 1, f.d)), fmt(rat(f.n, f.d + 1)), fmt(rat(f.n + 2, f.d)), fmt(rat(f.n - 2, f.d))];
    }
    const n = parsed ? parsed.numeric : factorValue(value);
    if (Number.isFinite(n)) return [n + 1, n - 1, n + 2, -n, n + 3].map(String);
    return [`(${value}) + 1`, `(${value}) − 1`, `2 × (${value})`, `0`];
  }
  function makeQ(ctx, prompt, answer, wrong, explain, type, skill) {
    const correct = String(answer);
    let choices = [];
    for (const w of [correct, ...(wrong || [])]) if (!choices.includes(String(w))) choices.push(String(w));
    if (choices.length < 4) {
      const extras = numberDistractors(correct);
      for (const e of extras) if (!choices.includes(String(e))) choices.push(String(e));
    }
    while (choices.length < 4) choices.push(`پاسخ جایگزین ${choices.length + 1}`);
    choices = choices.slice(0, 4);
    const options = shuffle(choices, ctx.rng);
    return {
      id: `${ctx.day}-${ctx.chapter}-${ctx.difficulty}-${ctx.index}`,
      chapter: ctx.chapter, chapterName: CHAPTERS[ctx.chapter], difficulty: ctx.difficulty,
      difficultyName: DIFFICULTIES[ctx.difficulty], prompt, answer: correct, options,
      correctIndex: options.indexOf(correct), explanation: explain, type: type || 'calculation',
      typeName: TYPES[type || 'calculation'], skill: skill || 'حل مسئله'
    };
  }

  function ch1(ctx) {
    const r = ctx.rng, d = rand(r, 3, 9);
    const a = rand(r, -12, 12) || 4, b = rand(r, -12, 12) || 5;
    const x = rand(r, 2, 8), y = rand(r, 2, 9), m = rand(r, -5, 6), n = rand(r, -5, 6);
    const f1 = rat(a, d), f2 = rat(b, d);
    const templates = [
      () => { const ans = add(f1, f2); return makeQ(ctx, `حاصل ${fmt(f1)} + ${fmt(f2)} کدام است؟`, fmt(ans), [fmt(rat(a + b + 1, d)), fmt(rat(a - b, d)), fmt(rat(a + b, d + 1))], `مخرج‌ها برابرند؛ صورت‌ها را جمع می‌کنیم: (${a} + ${b})/${d} = ${fmt(ans)}.`, 'calculation', 'جمع عددهای گویا'); },
      () => { const p = rat(x, y), q = rat(m || 2, rand(r, 2, 7)); const ans = mul(p, q); return makeQ(ctx, `حاصل ضرب ${fmt(p)} در ${fmt(q)} چیست؟`, fmt(ans), [fmt(rat(p.n * q.n, p.d)), fmt(rat(p.n * q.d, p.d * q.n + 1)), fmt(rat(p.n + q.n, p.d + q.d))], `صورت‌ها و مخرج‌ها را در هم ضرب می‌کنیم: (${p.n}×${q.n})/(${p.d}×${q.d}) = ${fmt(ans)}.`, 'calculation', 'ضرب عددهای گویا'); },
      () => { const p = rat(rand(r, 1, 8), rand(r, 2, 8)), q = rat(rand(r, 1, 7), rand(r, 2, 8)); const ans = sub(p, q); return makeQ(ctx, `حاصل ${fmt(p)} − ${fmt(q)} را به ساده‌ترین شکل بنویس.`, fmt(ans), [fmt(add(p, q)), fmt(rat(p.n - q.n, p.d)), fmt(rat(p.n * q.d - q.n * p.d, p.d * q.d + 1))], `مخرج مشترک می‌گیریم و صورت‌ها را کم می‌کنیم؛ نتیجه ${fmt(ans)} است.`, 'calculation', 'تفریق عددهای گویا'); },
      () => { const p = rat(rand(r, 1, 9), rand(r, 2, 9)), q = rat(rand(r, 1, 9), rand(r, 2, 9)); const ans = div(p, q); return makeQ(ctx, `${fmt(p)} ÷ ${fmt(q)} برابر کدام گزینه است؟`, fmt(ans), [fmt(mul(p, q)), fmt(rat(p.n * q.n, p.d * q.d + 1)), fmt(rat(p.n * q.d, p.d * q.n + 1))], `تقسیم بر کسر یعنی ضرب در معکوس آن: ${fmt(p)} × ${q.d}/${q.n} = ${fmt(ans)}.`, 'calculation', 'تقسیم عددهای گویا'); },
      () => { const vals = [rat(rand(r, -8, 8), rand(r, 2, 9)), rat(rand(r, -8, 8), rand(r, 2, 9)), rat(rand(r, -8, 8), rand(r, 2, 9))]; const max = vals.reduce((p, q) => p.n * q.d >= q.n * p.d ? p : q); return makeQ(ctx, `بزرگ‌ترین عدد در بین ${vals.map(fmt).join('، ')} کدام است؟`, fmt(max), vals.filter(v => fmt(v) !== fmt(max)).map(fmt), `با مقایسه مقدار کسرها، بزرگ‌ترین عدد ${fmt(max)} است.`, 'logic', 'مقایسه عددهای گویا'); }
    ];
    if (ctx.difficulty === 'medium') {
      templates[0] = () => { const p = rat(rand(r, -7, 9), rand(r, 2, 7)), q = rat(rand(r, 2, 8), rand(r, 2, 9)), z = rat(rand(r, -5, 6), rand(r, 2, 8)); const ans = add(sub(p, q), z); return makeQ(ctx, `مقدار ${fmt(p)} − ${fmt(q)} + ${fmt(z)} را پیدا کن.`, fmt(ans), [fmt(add(p, q)), fmt(sub(p, add(q, z))), fmt(sub(add(p, q), z))], `ابتدا ${fmt(p)} − ${fmt(q)} و سپس ${fmt(z)} را اضافه می‌کنیم؛ حاصل ${fmt(ans)} است.`, 'calculation', 'عبارت چندمرحله‌ای'); };
      templates[1] = () => { const p = rat(rand(r, 2, 8), rand(r, 2, 7)), q = rat(rand(r, -6, 7), rand(r, 2, 8)), z = rat(rand(r, -6, 7), rand(r, 2, 8)); const ans = mul(p, sub(q, z)); return makeQ(ctx, `${fmt(p)} × (${fmt(q)} − ${fmt(z)}) را محاسبه کن.`, fmt(ans), [fmt(sub(mul(p, q), z)), fmt(mul(p, add(q, z))), fmt(add(p, sub(q, z)))], `ابتدا داخل پرانتز را حساب می‌کنیم: ${fmt(q)}−${fmt(z)}=${fmt(sub(q,z))}؛ سپس در ${fmt(p)} ضرب می‌کنیم.`, 'calculation', 'پرانتز و ضرب کسرها'); };
      templates[2] = () => { const p = rat(rand(r, 2, 7), rand(r, 2, 8)), q = rat(rand(r, 1, 6), rand(r, 2, 7)), x0 = rand(r, -5, 8), rhs = add(mul(p, rat(x0, 1)), q); return makeQ(ctx, `جواب معادله ${fmt(p)}x + ${fmt(q)} = ${fmt(rhs)} کدام است؟`, String(x0), [String(x0 + 1), String(x0 - 1), fmt(div(rhs, p))], `ابتدا ${fmt(q)} را از دو طرف کم می‌کنیم و سپس بر ${fmt(p)} تقسیم می‌کنیم؛ x=${x0}.`, 'logic', 'معادله با ضریب گویا'); };
      templates[3] = () => { const p = rat(rand(r, 2, 9), rand(r, 2, 8)), q = rat(rand(r, 1, 8), rand(r, 2, 8)), z = rat(rand(r, -6, 6), rand(r, 2, 7)); const ans = add(div(p, q), z); return makeQ(ctx, `حاصل ${fmt(p)} ÷ ${fmt(q)} + ${fmt(z)} را به دست آور.`, fmt(ans), [fmt(div(p, add(q, z))), fmt(sub(div(p, q), z)), fmt(mul(p, q).n)], `ابتدا تقسیم را انجام می‌دهیم: ${fmt(p)}÷${fmt(q)}=${fmt(div(p,q))}؛ سپس ${fmt(z)} را اضافه می‌کنیم.`, 'logic', 'ترتیب انجام عمل‌ها'); };
      templates[4] = () => { const x0 = rat(rand(r, -6, 8), rand(r, 2, 6)), c = rat(rand(r, 1, 7), rand(r, 2, 6)), rhs = add(x0, c); return makeQ(ctx, `اگر x + ${fmt(c)} = ${fmt(rhs)} باشد، x چند است؟`, fmt(x0), [fmt(rhs), fmt(c), fmt(sub(c, rhs))], `از دو طرف معادله ${fmt(c)} را کم می‌کنیم؛ پس x = ${fmt(rhs)} − ${fmt(c)} = ${fmt(x0)}.`, 'logic', 'یافتن مجهول گویا'); };
    }
    if (ctx.difficulty === 'hard') {
      templates[0] = () => { const p = rat(rand(r, 2, 8), rand(r, 2, 7)), q = rat(rand(r, 1, 7), rand(r, 2, 8)), z = rat(rand(r, 1, 8), rand(r, 2, 7)); const ans = div(add(p, q), z); return makeQ(ctx, `حاصل (${fmt(p)} + ${fmt(q)}) ÷ ${fmt(z)} را حساب کن.`, fmt(ans), [fmt(add(p, div(q, z))), fmt(mul(add(p, q), z)), fmt(div(sub(p, q), z))], `ابتدا داخل پرانتز را جمع می‌کنیم: ${fmt(add(p, q))}؛ سپس در معکوس ${fmt(z)} ضرب می‌کنیم و به ${fmt(ans)} می‌رسیم.`, 'logic', 'ترکیب چهار عمل اصلی'); };
      templates[1] = () => { const p = rat(rand(r, 2, 7), rand(r, 2, 8)), q = rat(rand(r, 1, 6), rand(r, 2, 7)), x0 = rand(r, -5, 8), rhs = sub(rat(x0, 1), p); const ans = add(rhs, p); return makeQ(ctx, `اگر (x − ${fmt(p)}) ÷ ${fmt(q)} = ${fmt(div(rhs, q))} باشد، x چند است؟`, String(x0), [String(x0 + 1), String(x0 - 1), fmt(div(rhs, q))], `دو طرف را در ${fmt(q)} ضرب می‌کنیم؛ سپس ${fmt(p)} را به دو طرف می‌افزاییم. در نتیجه x=${x0}.`, 'logic', 'معادله چندمرحله‌ای گویا'); };
      templates[2] = () => { const p = rat(rand(r, 2, 9), rand(r, 2, 7)), q = rat(rand(r, 1, 8), rand(r, 2, 8)), z = rat(rand(r, 1, 7), rand(r, 2, 7)); const ans = sub(p, div(add(q, z), rat(2, 1))); return makeQ(ctx, `${fmt(p)} − (${fmt(q)} + ${fmt(z)}) ÷ ۲ را حساب کن.`, fmt(ans), [fmt(sub(p, add(q, z))), fmt(add(p, div(add(q, z), rat(2,1)))), fmt(div(sub(p, add(q,z)), rat(2,1)))], `ابتدا ${fmt(q)} و ${fmt(z)} را جمع می‌کنیم، حاصل را بر ۲ تقسیم و از ${fmt(p)} کم می‌کنیم.`, 'logic', 'ترکیب کسر و تقدم عمل‌ها'); };
      templates[3] = () => { const used = rat(rand(r, 2, 5), rand(r, 3, 8)), total = rat(rand(r, 1, 8), rand(r, 2, 9)), ans = sub(total, used); return makeQ(ctx, `مخزن ابتدا ${fmt(total)} لیتر آب دارد و ${fmt(used)} لیتر از آن مصرف می‌شود. چه مقدار آب باقی می‌ماند؟`, fmt(ans), [fmt(add(total, used)), fmt(sub(used, total)), fmt(mul(total, used))], `مقدار باقی‌مانده برابر مقدار اولیه منهای مقدار مصرف‌شده است: ${fmt(total)}−${fmt(used)}=${fmt(ans)} لیتر.`, 'word', 'کاربرد تفریق عددهای گویا'); };
      templates[4] = () => { const p = rat(rand(r, 2, 7), rand(r, 2, 8)), q = rat(rand(r, 1, 7), rand(r, 2, 8)), ans = div(q, p); return makeQ(ctx, `اگر ${fmt(p)} از یک عدد برابر ${fmt(q)} باشد، آن عدد کدام است؟`, fmt(ans), [fmt(mul(p,q)), fmt(sub(q,p)), fmt(div(p,q))], `اگر عدد را x بگیریم، ${fmt(p)}×x=${fmt(q)}؛ پس x=${fmt(q)}÷${fmt(p)}=${fmt(ans)}.`, 'word', 'مدل‌سازی با نسبت گویا'); };
    }
    return templates[ctx.index % templates.length]();
  }

  function isPrime(n) { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function factorize(n) { const out = []; let d = 2; while (d * d <= n) { let c = 0; while (n % d === 0) { n /= d; c++; } if (c) out.push(`${d}${c > 1 ? '^' + c : ''}`); d++; } if (n > 1) out.push(String(n)); return out.join(' × '); }
  function gcdN(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  function primeFactorCount(n) { let count = 0; for (let p = 2; p * p <= n; p++) while (n % p === 0) { count++; n /= p; } if (n > 1) count++; return count; }
  function lcm(a, b) { return a * b / gcdN(a, b); }
  function ch2(ctx) {
    const r = ctx.rng;
    const templates = [
      () => { let n = rand(r, 24, 180); while (isPrime(n) || n % 2 !== 0) n += 1; const ans = factorize(n); const wrong = [factorize(n + 2), factorize(n - 1), `${n} × 1`]; return makeQ(ctx, `تجزیه عدد ${n} به عامل‌های اول کدام است؟`, ans, wrong, `با تقسیم پیاپی بر عددهای اول، به تجزیه ${n} = ${ans} می‌رسیم.`, 'logic', 'تجزیه به عامل‌های اول'); },
      () => { const a = rand(r, 18, 54); let b = rand(r, 20, 72); if (b === a) b += 7; const ans = gcdN(a, b); return makeQ(ctx, `ب.م.م دو عدد ${a} و ${b} کدام است؟`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(a * b)], `ب.م.م بزرگ‌ترین عددی است که هر دو عدد بر آن بخش‌پذیرند؛ با تجزیه یا الگوریتم اقلیدس به ${ans} می‌رسیم.`, 'calculation', 'بزرگ‌ترین مقسوم‌علیه مشترک'); },
      () => { const a = rand(r, 5, 18) * 2; let b = rand(r, 4, 15) * 3; if (b === a) b += 3; const ans = lcm(a, b); return makeQ(ctx, `ک.م.م دو عدد ${a} و ${b} چیست؟`, String(ans), [String(ans + a), String(gcdN(a, b)), String(a * b)], `ک.م.م کوچک‌ترین مضرب مشترک مثبت است؛ ${a} و ${b} را به عامل‌های اول تجزیه و بیشترین توان هر عامل را انتخاب می‌کنیم.`, 'calculation', 'کوچک‌ترین مضرب مشترک'); },
      () => { const n = rand(r, 30, 95); const ans = isPrime(n) ? 'اول' : 'مرکب'; return makeQ(ctx, `عدد ${n} چه نوع عددی است؟`, ans, [ans === 'اول' ? 'مرکب' : 'اول', 'نه اول و نه مرکب', 'زوج و اول'], ans === 'اول' ? `هیچ مقسوم‌علیه طبیعی به‌جز ۱ و خودش ندارد؛ پس اول است.` : `دارای مقسوم‌علیه طبیعی دیگری غیر از ۱ و خودش است؛ پس مرکب است.`, 'logic', 'تشخیص عدد اول و مرکب'); },
      () => { const p = pick(r, [2, 3, 5, 7]), q = pick(r, [2, 3, 5, 7, 11].filter(v => v !== p)), a = rand(r, 1, 3), b = rand(r, 1, 2); const n = p ** a * q ** b; const ans = (a + 1) * (b + 1); return makeQ(ctx, `اگر تجزیه عددی به صورت ${p}^${a} × ${q}^${b} باشد، تعداد مقسوم‌علیه‌های مثبت آن چندتاست؟`, String(ans), [String(a * b), String(a + b), String(ans + 2)], `برای عددی با تجزیه ${p}^${a} × ${q}^${b} تعداد مقسوم‌علیه‌ها برابر (${a}+۱)×(${b}+۱) = ${ans} است.`, 'logic', 'شمارش مقسوم‌علیه‌ها'); }
    ];
    if (ctx.difficulty === 'medium') {
      templates[0] = () => { const n = rand(r, 40, 130); const ans = factorize(n); return makeQ(ctx, `کدام گزینه تجزیه اولِ ${n} را نشان می‌دهد؟`, ans, [factorize(n + 1), factorize(n + 2), factorize(n * 2)], `فقط عامل‌های اول را نگه می‌داریم و حاصل‌ضرب آن‌ها باید دقیقاً ${n} شود.`, 'logic', 'تحلیل تجزیه اول'); };
      templates[3] = () => { const start = rand(r, 20, 55), end = start + rand(r, 8, 15); let count = 0; for (let k = start; k <= end; k++) if (isPrime(k)) count++; return makeQ(ctx, `در بازه ${start} تا ${end} (با احتساب دو سر بازه)، چند عدد اول وجود دارد؟`, String(count), [String(count + 1), String(Math.max(0, count - 1)), String(count + 2)], `عددهای اول این بازه را بررسی می‌کنیم؛ تعداد آن‌ها ${count} است.`, 'logic', 'غربال اعداد اول'); };
      templates[4] = () => { const p = pick(r, [2, 3, 5, 7]), q = pick(r, [3, 5, 7, 11].filter(v => v !== p)), a = rand(r, 1, 3), b = rand(r, 1, 2); const n = p ** a * q ** b; const ans = (a + 1) * (b + 1); return makeQ(ctx, `عدد ${n} چند مقسوم‌علیه مثبت دارد؟`, String(ans), [String(a + b), String(a * b), String(ans + 1)], `تجزیه اول ${n} برابر ${p}^${a} × ${q}^${b} است؛ تعداد مقسوم‌علیه‌ها (${a}+۱)(${b}+۱) = ${ans}.`, 'logic', 'تعداد مقسوم‌علیه‌ها'); };
    }
    if (ctx.difficulty === 'hard') {
      templates[0] = () => { const n = rand(r, 90, 240); const ans = factorize(n); return makeQ(ctx, `بدون حدس‌زدن، تجزیه اول ${n} را تعیین کن.`, ans, [factorize(n + 3), factorize(n - 1), factorize(n * 2)], `با آزمودن بخش‌پذیری بر اعداد اول از ۲ به بعد، تجزیه کامل ${n} برابر ${ans} می‌شود.`, 'logic', 'غربال و تجزیه'); };
      templates[1] = () => { const a = rand(r, 12, 42), b = rand(r, 18, 55), g = gcdN(a, b), ans = a / g * b; return makeQ(ctx, `دو زنگ هر ${a} و ${b} دقیقه یک‌بار به صدا درمی‌آیند. اگر اکنون هم‌زمان زنگ بزنند، چند دقیقه بعد دوباره هم‌زمان می‌شوند؟`, String(ans), [String(a * b), String(g), String(ans + g)], `زمان هم‌زمانی دوباره برابر ک.م.م دو عدد است؛ ک.م.م(${a}، ${b}) = ${ans} دقیقه.`, 'word', 'کاربرد ک.م.م'); };
      templates[2] = () => { const n = rand(r, 50, 140); let ans = n + 1; while (!isPrime(ans)) ans++; return makeQ(ctx, `کوچک‌ترین عدد اول بزرگ‌تر از ${n} کدام است؟`, String(ans), [String(ans + 1), String(ans + 2), String(ans + 4)], `عددهای پس از ${n} را به‌ترتیب بررسی می‌کنیم؛ نخستین عددی که فقط دو مقسوم‌علیه دارد ${ans} است.`, 'logic', 'استدلال درباره اعداد اول'); };
      templates[3] = () => { const p = pick(r, [2, 3, 5, 7]), q = pick(r, [2, 3, 5, 7, 11].filter(v => v !== p)), a = rand(r, 1, 3), b = rand(r, 1, 3), n = p ** a * q ** b, ans = a + b; return makeQ(ctx, `اگر N = ${p}^${a} × ${q}^${b} باشد، تعداد عامل‌های اولِ N با احتساب تکرار چندتاست؟`, String(ans), [String(a * b), String((a + 1) * (b + 1)), String(a + b + 1)], `عامل‌های اول با تکرار شمرده می‌شوند؛ ${p} به تعداد ${a} بار و ${q} به تعداد ${b} بار، در مجموع ${a}+${b}=${ans} عامل.`, 'logic', 'شمارش عامل‌های اول'); };
      templates[4] = () => { const p = pick(r, [2, 3, 5, 7]), q = pick(r, [2, 3, 5, 7, 11].filter(v => v !== p)), a = rand(r, 1, 3), b = rand(r, 1, 2), n = p ** a * q ** b, count = (a + 1) * (b + 1); return makeQ(ctx, `عدد N = ${p}^${a} × ${q}^${b} است. چند جفت مرتبِ (u,v) با شرط u از مقسوم‌علیه‌های ${p}^${a} و v از مقسوم‌علیه‌های ${q}^${b} می‌توان ساخت؟`, String(count), [String(a * b), String(a + b), String(count + 2)], `برای بخش اول ${a + 1} انتخاب و برای بخش دوم ${b + 1} انتخاب داریم؛ طبق اصل ضرب (${a}+۱)×(${b}+۱) = ${count} حالت ساخته می‌شود.`, 'logic', 'اصل ضرب و مقسوم‌علیه‌ها'); };
    }
    return templates[ctx.index % templates.length]();
  }

  function ch3(ctx) {
    const r = ctx.rng;
    const templates = [
      () => { const n = rand(r, 5, 10), ans = 180 * (n - 2); return makeQ(ctx, `مجموع زاویه‌های داخلی یک ${n}ضلعی چند درجه است؟`, String(ans), [String(180 * n), String(360 * n), String(180 * (n - 1))], `مجموع زاویه‌های داخلی nضلعی برابر (n−۲)×۱۸۰ است؛ (${n}−۲)×۱۸۰ = ${ans} درجه.`, 'geometry', 'مجموع زاویه‌های داخلی'); },
      () => { const n = pick(r, [3, 4, 5, 6, 8, 9, 10, 12]), ans = 360 / n; return makeQ(ctx, `هر زاویه خارجی یک چندضلعی منتظم ${n}ضلعی چند درجه است؟`, String(ans), [String(180 - ans), String(360 - 2 * ans), String(180 * (n - 2) / n)], `مجموع زاویه‌های خارجی برابر ۳۶۰ درجه است؛ پس هر زاویه ${n}ضلعی منتظم ۳۶۰÷${n} = ${ans} درجه می‌شود.`, 'geometry', 'زاویه خارجی چندضلعی منتظم'); },
      () => { const n = rand(r, 5, 12), ans = n * (n - 3) / 2; return makeQ(ctx, `تعداد قطرهای یک ${n}ضلعی محدب چندتاست؟`, String(ans), [String(n * (n - 1) / 2), String(n * (n - 2) / 2), String(n * (n - 3))], `از هر رأس به ${n}−۳ رأس دیگر قطر رسم می‌شود؛ هر قطر دوبار شمرده می‌شود. پس n(n−۳)÷۲ = ${ans}.`, 'geometry', 'شمارش قطرها'); },
      () => { const n = rand(r, 4, 9), total = 180 * (n - 2), ans = total; return makeQ(ctx, `مجموع زاویه‌های داخلی یک چندضلعی ${n}ضلعی برابر چند درجه است؟`, String(ans), [String(180 * n), String(360 * (n - 2)), String(180 * (n - 3))], `چندضلعی را می‌توان به n−۲ مثلث تقسیم کرد؛ ${n}−۲ = ${n - 2} و ${n - 2}×۱۸۰ = ${ans}.`, 'logic', 'تقسیم چندضلعی به مثلث'); },
      () => { const a = rand(r, 35, 75), b = rand(r, 30, 80), ans = 180 - a - b; return makeQ(ctx, `دو زاویه یک مثلث ${a}° و ${b}° هستند. زاویه سوم چند درجه است؟`, String(ans), [String(180 - a), String(180 - b), String(a + b)], `مجموع زاویه‌های داخلی مثلث ۱۸۰ درجه است؛ زاویه سوم = ۱۸۰−${a}−${b} = ${ans} درجه.`, 'geometry', 'زاویه‌های مثلث'); }
    ];
    if (ctx.difficulty === 'medium') {
      templates[0] = () => { const n = rand(r, 5, 11), sum = 180 * (n - 2); return makeQ(ctx, `مجموع زاویه‌های داخلی چندضلعی ${sum} درجه است. این چندضلعی چند ضلع دارد؟`, String(n), [String(n + 1), String(n - 1), String(n + 2)], `از رابطه ۱۸۰(n−۲) = ${sum} داریم n−۲ = ${sum / 180} و در نتیجه n = ${n}.`, 'logic', 'یافتن تعداد ضلع‌ها'); };
      templates[1] = () => { const n = pick(r, [5, 6, 8, 9, 10, 12]), ext = 360 / n, ans = 180 - ext; return makeQ(ctx, `اندازه هر زاویه داخلی یک ${n}ضلعی منتظم چند درجه است؟`, String(ans), [String(ext), String(180 + ext), String(360 - ext)], `هر زاویه خارجی ${360}÷${n} = ${ext} درجه است؛ زاویه داخلی و خارجی مجاور مکمل‌اند، پس ${180}−${ext} = ${ans}.`, 'geometry', 'زاویه داخلی منتظم'); };
      templates[2] = () => { const n = rand(r, 6, 12), ans = n - 3, total = n * (n - 3) / 2; return makeQ(ctx, `از یک رأس چندضلعی محدب ${n}ضلعی چند قطر می‌توان رسم کرد؟`, String(ans), [String(n - 2), String(total), String(n - 1)], `از هر رأس به دو رأس مجاور و خود رأس قطر رسم نمی‌شود؛ پس تعداد قطرهای خارج‌شونده از یک رأس ${n}−۳=${ans} است.`, 'geometry', 'قطرهای خارج‌شونده از یک رأس'); };
      templates[3] = () => { const n = pick(r, [5, 6, 8, 9, 10, 12, 15]), ext = 360 / n; return makeQ(ctx, `اگر هر زاویه خارجیِ یک چندضلعی منتظم ${ext} درجه باشد، چند ضلع دارد؟`, String(n), [String(n + 1), String(Math.max(3, n - 1)), String(360 * n)], `مجموع زاویه‌های خارجی ۳۶۰ درجه است؛ تعداد ضلع‌ها برابر ۳۶۰÷${ext}=${n}.`, 'logic', 'یافتن تعداد ضلع از زاویه خارجی'); };
    }
    if (ctx.difficulty === 'hard') {
      templates[0] = () => { const n = rand(r, 7, 13), sum = 180 * (n - 2), ans = n * (n - 3) / 2; return makeQ(ctx, `چندضلعی‌ای مجموع زاویه‌های داخلی‌اش ${sum} درجه است. تعداد قطرهای آن چندتاست؟`, String(ans), [String(n * (n - 1) / 2), String(n * (n - 3)), String(sum / 180)], `ابتدا ۱۸۰(n−۲)=${sum}؛ پس n=${n}. تعداد قطرها n(n−۳)÷۲ = ${ans}.`, 'logic', 'ترکیب دو رابطه هندسی'); };
      templates[1] = () => { const n = pick(r, [5, 7, 8, 9, 10, 12]), ext = 360 / n, sum = 180 * (n - 2), ans = `${sum}° / ${ext}°`; return makeQ(ctx, `برای یک ${n}ضلعی منتظم، «مجموع زاویه‌های داخلی / اندازه هر زاویه خارجی» کدام است؟`, ans, [`${180 * n}° / ${ext}°`, `${sum}° / ${180 - ext}°`, `${sum - 180}° / ${ext}°`], `مجموع داخلی (n−۲)×۱۸۰ = ${sum} درجه و هر خارجی ۳۶۰÷${n} = ${ext} درجه است.`, 'geometry', 'ترکیب زاویه‌های داخلی و خارجی'); };
      templates[2] = () => { const n = rand(r, 6, 12), diag = n * (n - 3) / 2, ans = diag; return makeQ(ctx, `از یک رأس چندضلعی محدب ${n}ضلعی چند قطر می‌توان رسم کرد و در کل چند قطر دارد؟`, `${n - 3} از هر رأس؛ ${ans} در کل`, [`${n - 2} از هر رأس؛ ${n * (n - 2) / 2} در کل`, `${n - 1} از هر رأس؛ ${n * (n - 1) / 2} در کل`, `${n - 3} از هر رأس؛ ${n * (n - 3)} در کل`], `از هر رأس به‌جز خودش و دو رأس مجاور، ${n - 3} قطر می‌رسد؛ در شمارش کل، هر قطر دو بار دیده می‌شود: ${n}×${n - 3}÷۲ = ${ans}.`, 'logic', 'استدلال شمارش قطرها'); };
      templates[3] = () => { const n = pick(r, [5, 6, 8, 9, 10, 12]), each = 180 - 360 / n; return makeQ(ctx, `زاویه داخلی هر رأس یک چندضلعی منتظم ${each} درجه است. چندضلعی چند ضلع دارد؟`, String(n), [String(n + 1), String(n - 1), String(360 / each)], `زاویه خارجی برابر ۱۸۰−${each}=${180-each} درجه است؛ تعداد ضلع‌ها ۳۶۰÷${180-each}=${n}.`, 'logic', 'استنتاج از زاویه داخلی'); };
      templates[4] = () => { const angles = [rand(r, 50, 70), rand(r, 50, 70), rand(r, 50, 70), rand(r, 50, 70)]; const ans = 360 - angles.reduce((s,v)=>s+v,0); return makeQ(ctx, `چهار زاویه خارجی یک چندضلعی محدب به‌ترتیب ${angles.join('°، ')}° هستند. زاویه خارجی پنجم چند درجه است؟`, String(ans), [String(360 - angles[0]), String(180 - angles.reduce((s,v)=>s+v,0)), String(angles.reduce((s,v)=>s+v,0))], `مجموع زاویه‌های خارجی هر چندضلعی محدب ۳۶۰ درجه است؛ بنابراین زاویه باقی‌مانده ۳۶۰−(${angles.join('+')})=${ans} درجه است.`, 'geometry', 'کاربرد مجموع زاویه‌های خارجی'); };
    }
    return templates[ctx.index % templates.length]();
  }

  function signedTerm(c, variable = 'x') { if (c === 1) return variable; if (c === -1) return `−${variable}`; return `${c < 0 ? '−' : ''}${Math.abs(c)}${variable}`; }
  function ch4(ctx) {
    const r = ctx.rng;
    const templates = [
      () => { const a = rand(r, 2, 8), b = rand(r, 2, 9), c = rand(r, -8, 8), d = rand(r, -8, 8), ans = `${signedTerm(a + b)} ${c + d < 0 ? '− ' + Math.abs(c + d) : '+ ' + (c + d)}`; const wrong = [`${signedTerm(a - b)} + ${c + d}`, `${signedTerm(a + b)} + ${Math.abs(c - d)}`, `${signedTerm(a * b)} + ${c + d}`]; return makeQ(ctx, `عبارت ${a}x ${c < 0 ? '− ' + Math.abs(c) : '+ ' + c} + ${b}x ${d < 0 ? '− ' + Math.abs(d) : '+ ' + d} را ساده کن.`, ans, wrong, `جمله‌های هم‌نوع را جمع می‌کنیم: (${a}+${b})x و (${c})+(${d})؛ حاصل ${ans} است.`, 'calculation', 'ساده‌کردن عبارت جبری'); },
      () => { const a = rand(r, 2, 7), b = rand(r, -5, 8), x = rand(r, -4, 6), ans = a * x + b; return makeQ(ctx, `اگر x = ${x} باشد، مقدار ${a}x ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b} چقدر است؟`, String(ans), [String(a * (x + b)), String(a * x - b), String((a + b) * x)], `به جای x عدد ${x} می‌گذاریم: ${a}×${x} ${b < 0 ? '− ' + Math.abs(b) : '+ ' + b} = ${ans}.`, 'calculation', 'مقداردهی عبارت جبری'); },
      () => { const x0 = rand(r, -5, 9), a = rand(r, 2, 8), c = rand(r, 1, a - 1), b = rand(r, 1, 8), d = a * (x0 + b) - c * x0; return makeQ(ctx, `جواب معادله ${a}(x + ${b}) = ${c}x ${d < 0 ? '− ' + Math.abs(d) : '+ ' + d} کدام است؟`, String(x0), [String(x0 + 1), String(x0 - 1), String(-x0)], `پرانتز را باز می‌کنیم: ${a}x + ${a * b} = ${c}x + ${d}. با انتقال جمله‌ها، (${a - c})x = ${d - a * b} و x = ${x0}.`, 'logic', 'حل معادله چندمرحله‌ای'); },
      () => { const a = rand(r, 2, 9), b = rand(r, 2, 9), x = rand(r, -5, 7), ans = a * x + b * x; return makeQ(ctx, `حاصل ${a}x + ${b}x برای x = ${x} چیست؟`, String(ans), [String((a + b) * (x + 1)), String(a * x - b * x), String(a * b * x)], `ابتدا ${a}x + ${b}x = ${a + b}x؛ سپس (${a + b})×${x} = ${ans}.`, 'calculation', 'ترکیب جمله‌های هم‌نوع'); },
      () => { const a = rand(r, 2, 8), x = rand(r, -5, 8), b = rand(r, 2, 9), total = a * x + b; return makeQ(ctx, `عددی را در ${a} ضرب کرده و ${b} واحد به آن اضافه می‌کنیم؛ حاصل ${total} می‌شود. آن عدد چیست؟`, String(x), [String(total - b), String(x + b), String((total + b) / a)], `اگر عدد را x بگیریم، ${a}x + ${b} = ${total}؛ پس ${a}x = ${total - b} و x = ${x}.`, 'word', 'مدل‌سازی مسئله با معادله'); }
    ];
    if (ctx.difficulty === 'medium') {
      templates[0] = () => { const a = rand(r, 2, 8), b = rand(r, 2, 7), c = rand(r, 2, 9), d = rand(r, -6, 6), e = rand(r, -6, 6), coef = a - b + c, cons = d + e, ans = `${signedTerm(coef)} ${cons < 0 ? '− ' + Math.abs(cons) : '+ ' + cons}`; return makeQ(ctx, `عبارت ${a}x ${d < 0 ? '− ' + Math.abs(d) : '+ ' + d} − ${b}x + ${c}x ${e < 0 ? '− ' + Math.abs(e) : '+ ' + e} را ساده کن.`, ans, [`${signedTerm(a + b + c)} + ${cons}`, `${signedTerm(coef)} + ${d - e}`, `${signedTerm(a - b - c)} + ${cons}`], `ضرایب x را با توجه به علامت‌ها جمع می‌کنیم: ${a}−${b}+${c}=${coef}؛ ثابت‌ها ${d}+(${e})=${cons}.`, 'logic', 'ساده‌سازی عبارت چندجمله‌ای'); };
      templates[1] = () => { const a = rand(r, 2, 7), b = rand(r, 2, 7), x = rand(r, -4, 6); return makeQ(ctx, `برای x = ${x} مقدار ${a}(x − ${b}) + ${b} را حساب کن.`, String(a * (x - b) + b), [String(a * x - b), String(a * x), String(a * (x + b) + b)], `ابتدا داخل پرانتز ${x}−${b} را حساب می‌کنیم؛ سپس در ${a} ضرب و در پایان ${b} را اضافه می‌کنیم.`, 'calculation', 'محاسبه عبارت پرانتزدار'); };
      templates[2] = () => { const x = rand(r, -5, 9), a = rand(r, 2, 8), b = rand(r, 1, 7); let c = rand(r, 1, 6); if (c === a) c = c === 6 ? 1 : c + 1; const d = a * x + b - c * x; return makeQ(ctx, `معادله ${a}x + ${b} = ${c}x + ${d} را حل کن.`, String(x), [String(x + 1), String(x - 1), String(d)], `جمله‌های xدار را یک طرف می‌بریم: (${a}−${c})x = ${d}-${b}؛ پس x=${x}.`, 'logic', 'انتقال جمله‌های جبری'); };
      templates[3] = () => { const a = rand(r, 2, 8), b = rand(r, 2, 9); return makeQ(ctx, `کدام گزینه تجزیه درست عبارت ${a}x + ${a*b} است؟`, `${a}(x + ${b})`, [`${a}(x − ${b})`, `${b}(x + ${a})`, `${a*b}(x + 1)`], `عامل مشترک ${a} است؛ بنابراین ${a}x+${a*b}=${a}(x+${b}).`, 'logic', 'تجزیه با عامل مشترک'); };
      templates[4] = () => { const x = rand(r, 2, 12), total = x + (x + 1) + (x + 2); return makeQ(ctx, `مجموع سه عدد صحیح متوالی ${total} است. کوچک‌ترین عدد کدام است؟`, String(x), [String(x + 1), String(x - 1), String(total / 3)], `سه عدد را x، x+۱ و x+۲ می‌گیریم؛ ۳x+۳=${total} و در نتیجه x=${x}.`, 'word', 'مسئله عددهای متوالی'); };
    }
    if (ctx.difficulty === 'hard') {
      templates[0] = () => { const x = rand(r, -5, 8), a = rand(r, 2, 7), b = rand(r, 2, 6), c = rand(r, 1, 6), k = a * b - c * x; return makeQ(ctx, `معادله ${a}(2x + ${b}) = ${2 * a + c}x ${k < 0 ? '− ' + Math.abs(k) : '+ ' + k} را حل کن.`, String(x), [String(x + 1), String(x - 1), String(-x)], `پرانتز را باز می‌کنیم: ${2 * a}x + ${a * b} = ${2 * a + c}x ${k < 0 ? '− ' + Math.abs(k) : '+ ' + k}. با ساده‌سازی، ${c}x = ${c * x} و جواب x = ${x} به دست می‌آید.`, 'logic', 'معادله با پرانتز'); };
      templates[1] = () => { const a = rand(r, 2, 6), b = rand(r, 2, 6), x = rand(r, -4, 7), c = a * x + b * (x + 2); return makeQ(ctx, `معادله ${a}x + ${b}(x + 2) = ${c} را حل کن؛ مقدار x چند است؟`, String(x), [String(x + 2), String(x - 2), String(c - 2)], `معادله ${a}x + ${b}(x+2) = ${c} را باز می‌کنیم: ${a + b}x + ${2 * b} = ${c}؛ پس x = ${x}.`, 'word', 'ساخت و حل معادله'); };
      templates[2] = () => { const a = rand(r, 2, 8), b = rand(r, 2, 8), ans = `${a}(x + ${b})`; return makeQ(ctx, `کدام گزینه تجزیه درست عبارت ${a}x + ${a * b} است؟`, ans, [`${a}(x − ${b})`, `${b}(x + ${a})`, `${a * b}(x + 1)`], `بزرگ‌ترین عامل مشترک دو جمله ${a} است؛ آن را بیرون پرانتز می‌بریم: ${a}(x + ${b}).`, 'logic', 'تجزیه با عامل مشترک'); };
      templates[3] = () => { const x = rand(r, -5, 9), a = rand(r, 2, 7), b = rand(r, 2, 6); let c = rand(r, 1, 7); if (c === a) c = c === 7 ? 1 : c + 1; const d = a * (x + b) - c * (x - 1); return makeQ(ctx, `معادله ${a}(x + ${b}) = ${c}(x − 1) + ${d} را حل کن.`, String(x), [String(x + 1), String(x - 1), String(-x)], `پرانتزها را باز می‌کنیم: ${a}x+${a*b}=${c}x-${c}+${d}؛ پس (${a}-${c})x=${d-c-a*b} و x=${x}.`, 'logic', 'معادله با دو پرانتز'); };
      templates[4] = () => { const x = rand(r, 2, 12), total = (2*x+1) + (2*x+3); return makeQ(ctx, `مجموع دو عدد فرد متوالی ${total} است. عدد کوچک‌تر کدام است؟`, String(2*x+1), [String(2*x-1), String(2*x+3), String(total/2)], `دو عدد فرد متوالی را ۲x+۱ و ۲x+۳ می‌گیریم؛ ۴x+۴=${total} و با حل آن x=${x}، عدد کوچک‌تر ${2*x+1} می‌شود.`, 'word', 'مدل‌سازی عددهای فرد متوالی'); };
    }
    return templates[ctx.index % templates.length]();
  }

  function getLocalDayKey(date = new Date()) {
    const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function generateDailySet(dayKey = getLocalDayKey()) {
    const all = [], usedPrompts = new Set();
    for (let chapter = 1; chapter <= 4; chapter++) {
      for (const difficulty of ['easy', 'medium', 'hard']) {
        for (let index = 0; index < 5; index++) {
          const baseSeed = hashString(`${dayKey}|${chapter}|${difficulty}|${index}|harun-v1}`);
          let question = null;
          for (let attempt = 0; attempt < 80; attempt++) {
            const ctx = { day: dayKey, chapter, difficulty, index, rng: rngFor((baseSeed + Math.imul(attempt, 2654435761)) >>> 0) };
            question = [ch1, ch2, ch3, ch4][chapter - 1](ctx);
            if (!usedPrompts.has(question.prompt)) break;
          }
          if (usedPrompts.has(question.prompt)) question.prompt = `${question.prompt} (تمرین تکمیلی ${index + 1})`;
          usedPrompts.add(question.prompt);
          all.push(question);
        }
      }
    }
    return all;
  }

  root.HarunBank = { CHAPTERS, DIFFICULTIES, TYPES, getLocalDayKey, generateDailySet };
})(typeof window !== 'undefined' ? window : globalThis);
