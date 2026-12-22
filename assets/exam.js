'use strict';

function enterExam() {
  if (!exam?.state) return;
  stopTimer();
  if (exam.state.endsAt <= Date.now()) return finishExam('time');
  setContent(`<div class="exam-top">
    <h1>${modes[exam.mode].label} · Paket ${exam.pack.id}</h1>
    <div class="timer" role="timer" aria-label="Sisa waktu"><span>Sisa waktu</span><strong id="seconds-left"></strong></div>
  </div>
  <progress class="progress" id="progress" max="${exam.questions.length}" aria-label="Progres jawaban"></progress>
  <div class="exam-jump"><button class="button outline" data-action="jump-panel">Lihat nomor soal ↓</button></div>
  <div class="layout"><section id="question-card" class="surface question-card"></section>
  <aside class="surface question-nav" id="question-nav" tabindex="-1" aria-label="Navigasi soal"></aside></div>`);
  renderQuestion(true);
  refreshClock();
  if (exam.state) ticker = window.setInterval(refreshClock, 250);
}

function questionText(value) {
  return `<div class="question-copy">${value.split('\n').map(line =>
    `<span class="question-line${/\S {3,}\S/.test(line) ? ' table-row' : ''}">${escapeText(line)}</span>`).join('')}</div>`;
}

function figureMarkup(q) {
  if (!q.figure) return '';
  const image = escapeText(q.figure);
  return `<figure class="question-figure"><a href="${image}" target="_blank" rel="noopener">
    <img src="${image}" alt="Diagram figural soal ${q.id} beserta pilihan jawaban">
  </a><figcaption>Ketuk atau klik gambar untuk memperbesar.</figcaption></figure>`;
}

function optionsMarkup(q, chosen, review = false) {
  const choices = q.options.map((option, i) => {
    const text = escapeText(option);
    const letter = letters[i];
    const figureShortcut = q.figure && option === 'Gambar ' + letter;
    if (!review) return `<label class="option">
      <input type="radio" class="sr-only" name="answer" value="${i}"${figureShortcut ? ` aria-label="Gambar ${letter}"` : ''}${chosen === i ? ' checked' : ''}>
      <span class="option-label">${letter}</span>${figureShortcut ? '' : `<span class="option-text">${text}</span>`}
    </label>`;
    const best = i === q.answer;
    const picked = i === chosen;
    const score = q.section === 'tkp' ? q.scores[i] : best ? 5 : 0;
    return `<div class="option${best ? ' best' : ''}${picked ? ' picked' : ''}">
      <span class="option-label">${letter}</span><span class="option-text">${text}${picked ? ' <strong>(Pilihan Anda)</strong>' : ''}${best ? ' <strong>(Kunci)</strong>' : ''}</span>
      <span class="option-score">${score} poin</span>
    </div>`;
  }).join('');
  if (review) return `<div class="options">${choices}</div>`;
  return `<fieldset class="options${q.figure ? ' fig-options' : ''}"><legend class="sr-only">Pilihan jawaban</legend>${choices}</fieldset>`;
}

function renderQuestion(focusHeading = false) {
  const { state, questions } = exam;
  const i = state.current;
  const q = questions[i];
  document.querySelector('#question-card').innerHTML = `<div class="question-meta">
    <span class="badge ${q.section}">${modes[q.section].label}</span>
    ${state.marked[i] ? '<span class="badge marked">Ditandai</span>' : ''}
  </div><h2 id="question-title" tabindex="-1">Soal ${i + 1} dari ${questions.length}</h2>
  ${questionText(q.question)}${figureMarkup(q)}${optionsMarkup(q, state.answers[i])}
  <div class="exam-actions">
    <div class="button-row"><button class="button outline" data-action="prev"${i === 0 ? ' disabled' : ''}>← Sebelumnya</button>
      <button class="button outline" data-action="mark" aria-pressed="${state.marked[i]}">${state.marked[i] ? 'Hapus tanda' : 'Tandai soal'}</button>
      <button class="button text" data-action="clear"${state.answers[i] === null ? ' disabled' : ''}>Kosongkan</button>
    </div>
    ${i + 1 === questions.length ? '<button class="button solid" data-action="confirm">Selesai</button>' :
    '<button class="button solid" data-action="next">Berikutnya →</button>'}
  </div>`;
  renderQuestionNav();
  if (focusHeading) document.querySelector('#question-title').focus({ preventScroll: true });
}

function renderQuestionNav() {
  const { state, questions } = exam;
  const answered = state.answers.filter(a => a !== null).length;
  const marked = state.marked.filter(Boolean).length;
  document.querySelector('#progress').value = answered;
  document.querySelector('#question-nav').innerHTML = `<h2>Nomor soal</h2><p class="small">${answered}/${questions.length} terjawab · ${marked} ditandai</p>
    ${sections.map(id => {
      const numbers = questions.map((q, i) => q.section === id ? i : -1).filter(i => i >= 0);
      if (!numbers.length) return '';
      return `<div class="nav-group"><h3>${modes[id].label}</h3><div class="number-grid">${numbers.map(i => {
        const status = state.answers[i] === null ? 'kosong' : 'terjawab';
        return `<button type="button" data-jump="${i}" class="${status === 'terjawab' ? 'answered' : ''} ${state.marked[i] ? 'marked' : ''}"
          ${i === state.current ? 'aria-current="step"' : ''} aria-label="Soal ${i + 1}, ${status}${state.marked[i] ? ', ditandai' : ''}">${i + 1}</button>`;
      }).join('')}</div></div>`;
    }).join('')}
    <div class="legend"><span class="badge">Terjawab</span><span class="badge blank">Kosong</span><span class="badge marked">Ditandai</span></div>
    <button type="button" class="button danger" data-action="confirm">Akhiri simulasi</button>`;
}

function renderResult() {
  stopTimer();
  const { mode, pack, questions, result } = exam;
  const earned = questions.map((q, i) => points(q, result.answers[i]));
  const total = earned.reduce((sum, score) => sum + score, 0);
  const completed = result.answers.filter(a => a !== null).length;
  const summaries = sections.filter(id => mode === 'skd' || mode === id).map(id => {
    const indices = questions.map((q,i) => q.section === id ? i : -1).filter(i => i >= 0);
    const score = indices.reduce((sum, i) => sum + earned[i], 0);
    return { id, score, max: indices.length * 5, target: modes[id].threshold };
  });
  const allMet = summaries.every(section => section.score >= section.target);
  setContent(intro('Hasil simulasi', modes[mode].label + ' · Paket ' + pack.id,
    result.reason === 'time' ? 'Waktu habis. Jawaban terakhir Anda sudah dihitung.' : 'Sesi selesai. Lihat penilaian dan pembahasan tiap soal di bawah.') +
    `<div class="surface score-panel">
      <div><span class="eyebrow">Skor latihan</span><div class="score">${total}<small>/ ${questions.length * 5}</small></div></div>
      <div class="stats">${stat(completed, 'terjawab')}${stat(questions.length - completed, 'kosong')}${stat(fmtTime(result.duration), 'waktu terpakai')}</div>
      <div class="button-row"><button class="button outline" data-action="ready">Ulangi paket</button>
      <a class="button solid" href="${pathFor(mode)}">Pilih paket lain</a></div>
    </div>
    <section class="section"><div class="section-head"><h2>Rincian skor</h2>
      <span class="badge ${allMet ? 'twk' : 'wrong'}">${allMet ? 'Memenuhi ambang umum latihan' : 'Di bawah ambang umum latihan'}</span></div>
      <div class="grid three">${summaries.map(({ id, score, max, target }) => `<article class="surface score-card">
        <h3>${modes[id].label}</h3><p><strong>${score}</strong> / ${max}</p><p class="subtle">Ambang umum ${target}</p>
        <a href="#materi/${id}">Tinjau materi ↗</a></article>`).join('')}</div>
    </section>
    <section class="section" id="review"><div class="section-head"><h2>Pembahasan soal</h2></div>
      <div class="tabs" aria-label="Filter pembahasan">
        <button type="button" data-filter="all" aria-pressed="true">Semua</button>
        <button type="button" data-filter="low" aria-pressed="false">Perlu ditinjau</button>
        <button type="button" data-filter="blank" aria-pressed="false">Kosong</button>
      </div>
      ${mode === 'skd' ? `<div class="button-row"><label for="review-section">Subtes</label>
        <select id="review-section"><option value="all">Semua subtes</option>${sections.map(id => `<option value="${id}">${modes[id].label}</option>`).join('')}</select></div>` : ''}
      <div id="review-list"></div>
    </section>`);
  renderReview();
}

function renderReview() {
  const filter = main.querySelector('[data-filter][aria-pressed="true"]').dataset.filter;
  const subtest = main.querySelector('#review-section')?.value ?? 'all';
  const { questions, result } = exam;
  const shown = questions.map((q, i) => {
    const choice = result.answers[i];
    return { q, i, choice, score: points(q, choice) };
  }).filter(item => (subtest === 'all' || subtest === item.q.section) &&
    (filter === 'all' || (filter === 'blank' ? item.choice === null : item.choice !== null && item.score < 5)));
  document.querySelector('#review-list').innerHTML = `<p class="review-summary small">${shown.length} soal</p>${shown.length ?
    shown.map(({ q, i, choice, score }, visibleIndex) => {
      const status = choice === null ? ['blank', 'Kosong'] :
        score === 5 ? ['twk', q.section === 'tkp' ? 'Skor maksimal' : 'Benar'] :
        ['wrong', q.section === 'tkp' ? 'Skor ' + score + ' / 5' : 'Salah'];
      return `<details class="review-item"${visibleIndex === 0 ? ' open' : ''}><summary>
        <strong>Soal ${i + 1}</strong><span class="badge ${q.section}">${modes[q.section].label}</span>
        <span class="badge ${status[0]}">${status[1]}</span>
      </summary><div class="review-inside">
        ${q.topic ? `<p class="subtle small">${escapeText(q.topic)}</p>` : ''}
        ${questionText(q.question)}${figureMarkup(q)}${optionsMarkup(q, choice, true)}
        <p class="small"><strong>Jawaban Anda</strong> · ${choice === null ? 'Kosong' : letters[choice]} &nbsp; <strong>${q.section === 'tkp' ? 'Opsi terbaik' : 'Kunci'}</strong> · ${letters[q.answer]}</p>
        <h3>Pembahasan</h3><p class="explanation">${escapeText(q.explanation)}</p>
        ${q.tip ? `<p class="note"><strong>Trik cepat.</strong> ${escapeText(q.tip)}</p>` : ''}
      </div></details>`;
    }).join('') : '<p class="surface">Belum ada soal pada filter ini.</p>'}`;
}
