// 大学一覧の検索と絞り込み
{
  const box = document.getElementById('finder');
  if (box) {
    const q = document.getElementById('q'), pref = document.getElementById('area'), out = document.getElementById('hits'), none = document.getElementById('none');
    const pressed = n => box.querySelector(`[data-${n}][aria-pressed=true]`).dataset[n];
    const norm = s => s.normalize('NFKC').toLowerCase().replace(/芸/g, '藝').replace(/\s/g, '');
    const run = () => {
      const w = norm(q.value), kind = pressed('kind'), step = pressed('step'); let n = 0;
      document.querySelectorAll('.area').forEach(a => {
        let c = 0;
        a.querySelectorAll('li').forEach(li => {
          const ok = norm(li.dataset.t).includes(w) && (!kind || li.dataset.k === kind) && (!step || li.dataset.s === step) && (!pref.value || a.dataset.a === pref.value);
          li.hidden = !ok; c += ok;
        });
        a.hidden = !c; n += c;
      });
      out.textContent = `${n}校`; none.hidden = n > 0;
      none.textContent = kind && kind !== '国立' && !w ? `${kind}大学は、国立大学のあとに順番に追加します。` : '条件に合う大学がありません。言葉を短くするか、絞り込みを「すべて」に戻してください。';
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
    q.addEventListener('input', run); pref.addEventListener('change', run); run();
  }
}
