(function () {
  'use strict';
  const { $, digits } = HarunApp;
  let data; try { data = JSON.parse(sessionStorage.getItem('harunLastResult')); } catch (_) { data = null; }
  if (!data) { location.replace('practice.html'); return; }
  const accuracy = data.total ? Math.round(data.correct / data.total * 100) : 0;
  $('#resultCorrect').textContent = digits(data.correct);
  $('#resultWrong').textContent = digits(data.wrong);
  $('#resultPoints').textContent = digits(data.points);
  $('#resultAccuracy').textContent = `${digits(accuracy)}٪`;
  const timeoutNote = data.timedOut ? ' · ⏱ زمان آزمون به پایان رسید و نتیجه به‌صورت خودکار ثبت شد.' : '';
  $('#resultSubtitle').textContent = `${digits(data.total)} سؤال · ${data.mode === 'daily' ? 'چالش روزانه' : 'تمرین هدفمند'} · ${accuracy >= 80 ? 'عملکرد عالی؛ همین مسیر را ادامه بده.' : accuracy >= 50 ? 'خوب پیش رفتی؛ پاسخ‌های دشوار را مرور کن.' : 'این شروع مسیر است؛ توضیح‌ها را بررسی کن و دوباره تلاش کن.'}${timeoutNote}`;

  if (accuracy >= 80) {
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti-canvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const colors = ['#14b8a6', '#38bdf8', '#f59e0b', '#a855f7', '#22c55e'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.6,
      w: 6 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vy: 2.2 + Math.random() * 3.4,
      vx: -1.4 + Math.random() * 2.8,
      rot: Math.random() * Math.PI * 2,
      vr: -0.12 + Math.random() * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    function draw() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frame < 210) requestAnimationFrame(draw);
      else canvas.remove();
    }
    requestAnimationFrame(draw);
  }

  const list = $('#reviewList');
  data.review.forEach((item, index) => {
    const row = document.createElement('article'); row.className = 'review-item';
    const head = document.createElement('div'); head.className = 'review-head';
    const title = document.createElement('b'); title.textContent = `سؤال ${digits(index + 1)} · ${item.q.difficultyName}`;
    const status = document.createElement('span'); status.className = item.a.correct ? 'review-good' : 'review-bad'; status.textContent = item.a.correct ? 'درست' : item.a.skipped ? 'پاسخ داده نشد' : 'نیاز به مرور';
    head.append(title, status);
    const prompt = document.createElement('p'); prompt.textContent = item.q.prompt;
    const ans = document.createElement('small'); ans.textContent = `پاسخ صحیح: ${item.q.answer}${item.a.chosen ? ` · پاسخ تو: ${item.a.chosen}` : ''}`;
    const exp = document.createElement('p'); exp.className = 'review-explain'; exp.textContent = item.q.explanation;
    row.append(head, prompt, ans, exp); list.appendChild(row);
  });
})();
