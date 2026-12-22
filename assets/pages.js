'use strict';

function intro(kicker, heading, text, crumbs = '') {
  return `${crumbs}<header class="page-intro">
    <span class="eyebrow">${kicker}</span><h1>${heading}</h1><p>${text}</p>
  </header>`;
}

function stat(value, label) {
  return `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`;
}

function tabs(items, active, name) {
  return `<nav class="tabs" aria-label="${name}">${items.map(([href, id, label]) =>
    `<a href="${href}"${id === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
}

function studyCards() {
  return `<div class="grid three">${sections.map(id => {
    const mode = modes[id];
    return `<section class="surface tile">
      <span class="badge ${id}">${mode.label}</span>
      <h3>${mode.name}</h3><p>${mode.description}</p>
      <div class="button-row">
        <a class="button solid" href="#materi/${id}">Materi ${mode.label}</a>
        <a class="button text" href="${pathFor(id)}">Latihan ↗</a>
      </div>
    </section>`;
  }).join('')}</div>`;
}

function renderHome() {
  setContent(`<section class="hero">
    <div>
      <span class="eyebrow">Persiapan CPNS 2026</span>
      <h1>Belajar dan latihan <span>SKD.</span></h1>
      <p>Pelajari kisi-kisi dan cara mengerjakan tiap subtes. Saat siap, pilih paket simulasi dan cek pembahasan setelah selesai.</p>
      <div class="button-row">
        <a class="button lime" href="${pathFor('skd')}">Pilih paket simulasi ↗</a>
        <a class="button ghost" href="#kisi-kisi">Lihat kisi-kisi</a>
      </div>
    </div>
    <div class="hero-board">
      <div class="board-top"><strong>SKD Lengkap</strong><span>110 soal · 100 menit</span></div>
      ${sections.map(id => `<a class="board-row" href="${pathFor(id)}"><span><i class="dot ${id}" aria-hidden="true"></i>${modes[id].name}</span><strong>${modes[id].count}</strong></a>`).join('')}
    </div>
  </section>
  <section class="section" aria-labelledby="study-head">
    <div class="section-head"><h2 id="study-head">Belajar per subtes</h2><a href="#materi">Semua materi ↗</a></div>
    ${studyCards()}
  </section>`);
}

function renderSyllabus() {
  setContent(intro('CPNS 2026', 'Kisi-kisi SKD', 'Komposisi tes, cakupan belajar, dan ambang batas berdasarkan KepmenPANRB Nomor 674 Tahun 2026.') +
    `<section class="surface"><h2>Format dan penilaian</h2>
      <div class="table-scroll"><table class="kisi-table">
        <thead><tr><th scope="col">Subtes</th><th scope="col">Jumlah soal</th><th scope="col">Skor maksimal</th><th scope="col">Ambang umum</th></tr></thead>
        <tbody>${sections.map(id => `<tr><th scope="row">${modes[id].label}</th><td>${modes[id].count}</td><td>${5 * modes[id].count}</td><td>${modes[id].threshold}</td></tr>`).join('')}
        <tr><th scope="row">Total</th><td>110</td><td>550</td><td>Per subtes</td></tr></tbody>
      </table></div>
      <div class="rule"><span><strong>TWK/TIU</strong> · Benar 5 poin. Salah atau kosong 0.</span><span><strong>TKP</strong> · Setiap pilihan berbobot 1–5. Kosong 0.</span></div>
      <p class="note">Durasi SKD 100 menit, atau 130 menit untuk pelamar disabilitas sensorik netra pada kebutuhan khusus penyandang disabilitas.</p>
    </section>
    <section class="section"><div class="section-head"><h2>Cakupan materi</h2><p class="subtle">Klik topik untuk membaca panduan dan contoh.</p></div>
      <div class="grid three">${sections.map(id => `<div class="surface">
        <span class="badge ${id}">${modes[id].label}</span>
        ${material[id].map(topic => `<div class="kisi-card"><strong><a href="#materi/${id}/${topic.id}">${topic.family ? topic.family + ' · ' : ''}${topic.title}</a></strong><p class="small">${topic.scope}</p></div>`).join('')}
      </div>`).join('')}</div>
    </section>
    <section class="section surface"><h2>Kebutuhan khusus dan tahap berikutnya</h2>
      <ul class="check-list">
        <li><strong>Cum laude dan diaspora</strong> · Total SKD minimal 311 dan nilai TIU minimal 85.</li>
        <li><strong>Penyandang disabilitas dan putra/putri Papua</strong> · Total SKD minimal 286 dan nilai TIU minimal 60.</li>
        <li><strong>Olahragawan berprestasi</strong> · Ambang mengikuti nilai terendah pada kategori kebutuhan khusus tersebut.</li>
      </ul>
      <p>Peserta yang memenuhi ambang batas dapat mengikuti SKB berdasarkan peringkat terbaik, paling banyak tiga kali jumlah kebutuhan jabatan.</p>
      <a href="https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf" target="_blank" rel="noopener">Buka KepmenPANRB Nomor 674 Tahun 2026 ↗</a>
    </section>`);
}

function renderMaterial(id, topicId) {
  if (!sections.includes(id)) {
    setContent(intro('Materi', 'Materi SKD', 'Pelajari konsep, langkah menjawab, pengecoh, dan contoh pembahasan untuk setiap topik dalam kisi-kisi.') + studyCards());
    return;
  }
  const topics = material[id];
  const mode = modes[id];
  setContent(intro(mode.label + ' · Materi', mode.name, mode.description,
    '<p class="crumbs"><a href="#materi">Materi</a> <span>›</span> ' + mode.label + '</p>') +
    tabs(sections.map(s => ['#materi/' + s, s, modes[s].label]), id, 'Materi per subtes') +
    `<div class="layout study-layout">
      <nav class="surface study-sidebar" aria-label="Daftar topik">
        <h2 class="small">Daftar topik</h2>
        ${topics.map(topic => `<a href="#materi/${id}/${topic.id}">${topic.title}</a>`).join('')}
        <a class="button outline" href="${pathFor(id)}">Pilih paket ${mode.label} ↗</a>
      </nav>
      <div>${topics.map(topic => `<article class="surface study-article" id="topik-${topic.id}" tabindex="-1">
        <span class="badge ${id}">${topic.family ?? mode.label}</span>
        <h2>${topic.title}</h2>
        <div class="body">${topic.concept.map(para => `<p>${escapeText(para)}</p>`).join('')}</div>
        <h3>Cara mengerjakan</h3>
        <ol>${topic.steps.map(step => `<li>${escapeText(step)}</li>`).join('')}</ol>
        <p class="note"><strong>Perhatikan.</strong> ${escapeText(topic.trap)}</p>
        ${topic.examples.map(([prompt, answer], i) => `<div class="example">
          <h4>Contoh${topic.examples.length > 1 ? ' ' + (i + 1) : ''}</h4><p>${escapeText(prompt)}</p>
          <details><summary>Lihat pembahasan contoh</summary><p>${escapeText(answer)}</p></details>
        </div>`).join('')}
      </article>`).join('')}</div>
    </div>`);
  const topic = topics.find(entry => entry.id === topicId);
  if (topic) {
    const article = document.querySelector('#topik-' + topic.id);
    article.focus({ preventScroll: true });
    article.scrollIntoView();
  }
}

function renderPacks(mode, catalog) {
  const rule = modes[mode];
  const duration = mode === 'skd' ? '100 menit' : 'Waktu latihan ' + rule.minutes + ' menit';
  const modeTabs = Object.entries(modes).map(([id, entry]) => [pathFor(id), id, entry.label]);
  setContent(intro('Simulasi SKD', rule.label, rule.description) + tabs(modeTabs, mode, 'Jenis simulasi') +
    `<section aria-labelledby="packs-heading"><div class="section-head">
      <h2 id="packs-heading">Pilih paket</h2><p class="subtle">${catalog.length} paket · ${rule.count} soal per paket · ${duration}</p>
    </div>
    <div class="grid pack-grid">${catalog.map(({ id }) => {
      const active = loadSaved(storageKey(mode, id, 'active'));
      const result = loadSaved(storageKey(mode, id, 'result'));
      const status = active ? 'Sesi tersimpan' : result ? 'Percobaan terakhir tersedia' : 'Siap dikerjakan';
      return `<article class="surface tile pack-card">
        <span class="badge ${mode}">${id}</span><h3>Paket ${id}</h3>
        <p class="pack-meta">${status}</p>
        <a class="button outline" href="${pathFor(mode, id)}" aria-label="Buka Paket ${id} ${rule.label}">Buka paket <span aria-hidden="true">↗</span></a>
      </article>`;
    }).join('')}</div>
    <p class="note">Latihan per subtes memakai bagian TWK, TIU, atau TKP dari paket SKD dengan huruf yang sama. Waktu per subtes adalah alokasi latihan.</p></section>`);
}

function renderReady() {
  stopTimer();
  const { mode, pack, questions, state, result } = exam;
  const rule = modes[mode];
  const isFull = mode === 'skd';
  const current = state ? state.answers.filter(a => a !== null).length : 0;
  const title = rule.label + ' · Paket ' + pack.id;
  setContent(intro('Simulasi SKD', title, state
    ? 'Sesi ini sudah dimulai. Lanjutkan dari soal terakhir untuk melihat sisa waktunya.'
    : 'Baca petunjuk, lalu tekan Mulai simulasi saat siap.',
  `<p class="crumbs"><a href="${pathFor(mode)}">Paket ${rule.label}</a><span>›</span>Paket ${pack.id}</p>`) +
    `<div class="layout"><section class="surface overview-card">
      <h2>${state ? 'Lanjutkan simulasi' : 'Petunjuk pengerjaan'}</h2>
      <div class="stats">${stat(questions.length, 'soal')}${stat(state ? state.minutes : rule.minutes, 'menit')}${stat(questions.length * 5, 'skor maksimal')}</div>
      <ul class="check-list">
        <li>${state ? current + ' soal sudah dijawab. Waktu tetap berjalan selama sesi aktif.' : 'Waktu mulai saat tombol Mulai simulasi ditekan.'}</li>
        <li>Lewati soal, tandai yang masih ragu, atau kembali melalui panel nomor.</li>
        <li>Setelah sesi diakhiri atau waktu habis, lihat skor dan pembahasan setiap soal.</li>
      </ul>
      ${isFull && !state ? `<label for="duration" class="select-label">Durasi</label>
        <select id="duration"><option value="100">100 menit · standar</option><option value="130">130 menit · disabilitas sensorik netra</option></select>` : ''}
      <div class="button-row start-actions">
        <button type="button" class="button solid" data-action="${state ? 'resume' : 'start'}">${state ? 'Lanjutkan simulasi' : 'Mulai simulasi'} <span aria-hidden="true">→</span></button>
        ${result && !state ? '<button type="button" class="button outline" data-action="result">Hasil terakhir</button>' : ''}
      </div>
    </section><aside class="surface"><h2 class="small">Penilaian</h2>
      ${isFull || mode !== 'tkp' ? '<p><strong>TWK/TIU</strong><br>Benar 5 poin. Salah atau kosong 0.</p>' : ''}
      ${isFull || mode === 'tkp' ? '<p><strong>TKP</strong><br>Setiap pilihan berbobot 1–5. Kosong 0.</p>' : ''}
      ${!isFull ? `<a href="#materi/${mode}">Baca materi ${rule.label} ↗</a>` : '<a href="#kisi-kisi">Lihat ambang batas ↗</a>'}
    </aside></div>`);
  document.querySelector('#duration')?.addEventListener('change', event => {
    main.querySelector('.stats .stat:nth-child(2) strong').textContent = event.target.value;
  });
}
