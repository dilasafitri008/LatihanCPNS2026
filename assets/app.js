'use strict';

const main = document.querySelector('#konten');
const dialog = document.querySelector('#confirm-dialog');
const material = window.SKD_MATERIAL;
const sections = ['twk', 'tiu', 'tkp'];
const modes = {
  skd: { label: 'SKD Lengkap', count: 110, minutes: 100, description: 'Kerjakan TWK, TIU, dan TKP dalam satu sesi.' },
  twk: { label: 'TWK', name: 'Tes Wawasan Kebangsaan', count: 30, minutes: 25, threshold: 65, description: 'Uji pemahaman kebangsaan, konstitusi, integritas, dan Bahasa Indonesia.' },
  tiu: { label: 'TIU', name: 'Tes Intelegensia Umum', count: 35, minutes: 35, threshold: 80, description: 'Latih penalaran verbal, numerik, dan figural.' },
  tkp: { label: 'TKP', name: 'Tes Karakteristik Pribadi', count: 45, minutes: 40, threshold: 166, description: 'Tentukan respons terhadap situasi pelayanan, kolaborasi, dan pekerjaan.' },
};
const letters = 'ABCDE';
const packCache = new Map();
const memory = new Map();
let catalogRequest;
let routeVersion = 0;
let ticker;
let exam;

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function pathFor(mode, id = '') {
  return '#latihan/' + mode + (id ? '/' + id.toLowerCase() : '');
}

function setContent(markup) {
  main.innerHTML = markup;
}

async function jsonAt(file) {
  const response = await fetch(file, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Gagal memuat ' + file);
  return response.json();
}

function getCatalog() {
  catalogRequest ??= jsonAt('data/paket.json').then(catalog => {
    if (!Array.isArray(catalog) || !catalog.length) throw new Error('Katalog kosong');
    const ids = new Set();
    for (const item of catalog) {
      if (typeof item.id !== 'string' || !/^[A-Z]{1,3}$/.test(item.id) || ids.has(item.id)) throw new Error('Kode paket tidak valid');
      ids.add(item.id);
    }
    return catalog;
  }).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

function validatePack(pack, id) {
  if (pack.id !== id || !Number.isInteger(pack.revision) || pack.revision < 1 || !Array.isArray(pack.questions)) {
    throw new Error('Identitas paket tidak valid');
  }
  const counts = { twk: 0, tiu: 0, tkp: 0 };
  for (const [i, q] of pack.questions.entries()) {
    const expectedSection = i < 30 ? 'twk' : i < 65 ? 'tiu' : 'tkp';
    if (q.id !== i + 1 || q.section !== expectedSection || !q.question?.trim() || !q.explanation?.trim() ||
      q.options?.length !== 5 || q.options.some(value => typeof value !== 'string' || !value.trim()) ||
      !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= 5) throw new Error('Soal tidak lengkap');
    if (q.figure && !/^assets\/soal\/[a-z0-9/_-]+\.(?:webp|png|jpg|jpeg)$/i.test(q.figure)) {
      throw new Error('Nama gambar tidak valid');
    }
    if (q.section === 'tkp' && (!Array.isArray(q.scores) || [...q.scores].sort().join() !== '1,2,3,4,5' || q.scores[q.answer] !== 5)) {
      throw new Error('Bobot TKP tidak valid');
    }
    counts[q.section]++;
  }
  if (!sections.every(id => counts[id] === modes[id].count)) throw new Error('Komposisi paket tidak valid');
  return pack;
}

function loadPack(id) {
  if (!packCache.has(id)) {
    packCache.set(id, jsonAt('data/paket/paket-' + id.toLowerCase() + '.json').then(pack => validatePack(pack, id)).catch(error => {
      packCache.delete(id);
      throw error;
    }));
  }
  return packCache.get(id);
}

function storageKey(mode, id, kind) {
  return ['ruang-skd', '2026', mode, id, kind].join(':');
}

function loadSaved(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function save(key, data) {
  memory.set(key, data);
  try {
    if (data === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Sesi tetap berjalan saat penyimpanan browser dinonaktifkan.
  }
}

function updateExam(next) {
  exam.state = next;
  save(storageKey(exam.mode, exam.pack.id, 'active'), next);
}

function savedFor(current, kind) {
  const saved = loadSaved(storageKey(current.mode, current.pack.id, kind));
  if (!saved || saved.revision !== current.pack.revision || !Array.isArray(saved.answers) ||
      saved.answers.length !== current.questions.length) return null;
  return saved;
}

function openPack(pack, mode) {
  const questions = mode === 'skd' ? pack.questions : pack.questions.filter(q => q.section === mode);
  exam = { pack, mode, questions, state: null, result: null };
  exam.state = savedFor(exam, 'active');
  exam.result = savedFor(exam, 'result');
  if (exam.state && exam.state.endsAt <= Date.now()) finishExam('time');
  else renderReady();
}

function beginExam() {
  if (!exam || exam.state) return;
  const minutes = Number(document.querySelector('#duration')?.value ?? modes[exam.mode].minutes);
  const startedAt = Date.now();
  const size = exam.questions.length;
  updateExam({
    revision: exam.pack.revision,
    minutes, startedAt, endsAt: startedAt + minutes * 60_000,
    current: 0, answers: Array(size).fill(null), marked: Array(size).fill(false)
  });
  enterExam();
}

function fmtTime(remaining) {
  const total = Math.max(0, Math.ceil(remaining / 1000));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

function stopTimer() {
  window.clearInterval(ticker);
  ticker = undefined;
}

function refreshClock() {
  if (!exam?.state) return;
  const time = exam.state.endsAt - Date.now();
  if (time <= 0) {
    finishExam('time');
    return;
  }
  const clock = document.querySelector('#seconds-left');
  if (clock) {
    clock.textContent = fmtTime(time);
    clock.parentElement.classList.toggle('urgent', time <= 300_000);
  }
}

function goToQuestion(i) {
  if (i < 0 || i >= exam.questions.length) return;
  if (exam.state.endsAt <= Date.now()) return finishExam('time');
  updateExam({ ...exam.state, current: i });
  renderQuestion(true);
  if (window.matchMedia('(max-width: 680px)').matches) window.scrollTo(0, 0);
}

function setAnswer(value) {
  if (!exam?.state) return;
  if (exam.state.endsAt <= Date.now()) return finishExam('time');
  const answers = [...exam.state.answers];
  answers[exam.state.current] = value;
  updateExam({ ...exam.state, answers });
  renderQuestionNav();
  const clear = main.querySelector('[data-action="clear"]');
  if (clear) clear.disabled = value === null;
}

function points(q, choice) {
  if (choice === null) return 0;
  return q.section === 'tkp' ? q.scores[choice] : q.answer === choice ? 5 : 0;
}

function finishExam(reason) {
  if (!exam?.state) return;
  stopTimer();
  if (dialog.open) dialog.close();
  const { revision, answers, startedAt, endsAt } = exam.state;
  exam.result = { revision, answers, reason, duration: Math.max(0, Math.min(endsAt, Date.now()) - startedAt) };
  save(storageKey(exam.mode, exam.pack.id, 'result'), exam.result);
  updateExam(null);
  renderResult();
  main.focus();
  window.scrollTo(0, 0);
}

function prepareFinish() {
  if (!exam?.state || exam.state.endsAt <= Date.now()) {
    refreshClock();
    return;
  }
  const blank = exam.state.answers.filter(a => a === null).length;
  document.querySelector('#confirm-text').textContent = blank
    ? `Masih ada ${blank} soal kosong. Setelah diakhiri, jawaban dikunci dan pembahasan dibuka.`
    : 'Semua soal sudah terjawab. Akhiri sesi untuk melihat skor dan pembahasan.';
  dialog.returnValue = 'continue';
  dialog.showModal();
}

async function renderRoute() {
  const version = ++routeVersion;
  const [page = 'beranda', arg, sub] = location.hash.slice(1).toLowerCase().split('/').filter(Boolean);
  stopTimer();
  exam = null;
  if (dialog.open) dialog.close();
  window.scrollTo(0, 0);
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const title = { beranda: 'Beranda', 'kisi-kisi': 'Kisi-kisi SKD', materi: 'Materi SKD', latihan: 'Simulasi SKD' }[page] ?? 'Ruang SKD';
  document.title = title + ' | Ruang SKD';
  if (page === 'beranda') renderHome();
  else if (page === 'kisi-kisi') renderSyllabus();
  else if (page === 'materi') renderMaterial(arg, sub);
  else if (page === 'latihan') {
    const mode = Object.hasOwn(modes, arg) ? arg : 'skd';
    const id = sub?.toUpperCase();
    setContent('<p class="surface" role="status">Memuat paket simulasi…</p>');
    try {
      const catalog = await getCatalog();
      if (version !== routeVersion) return;
      if (!id) {
        renderPacks(mode, catalog);
        return;
      }
      if (!catalog.some(pack => pack.id === id)) throw new Error('Paket tidak terdaftar');
      const pack = await loadPack(id);
      if (version === routeVersion) openPack(pack, mode);
    } catch (error) {
      if (version !== routeVersion) return;
      console.error(error);
      setContent(`<div class="surface"><h1>Paket belum bisa dibuka</h1>
        <p>Periksa alamat paket atau muat ulang halaman. Untuk membuka dari komputer, jalankan server lokal sesuai panduan.</p>
        <a class="button solid" href="${pathFor(mode)}">Kembali ke daftar paket</a></div>`);
    }
  } else {
    setContent('<div class="surface"><h1>Halaman tidak ditemukan</h1><a class="button solid" href="#beranda">Kembali ke beranda</a></div>');
  }
}

main.addEventListener('click', event => {
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    main.querySelectorAll('[data-filter]').forEach(btn => btn.setAttribute('aria-pressed', btn === filter));
    renderReview();
    return;
  }
  const jump = event.target.closest('[data-jump]');
  if (jump && exam?.state) return goToQuestion(Number(jump.dataset.jump));
  const button = event.target.closest('[data-action]');
  if (!button || !exam) return;
  const action = button.dataset.action;
  const index = exam.state?.current;
  if (action === 'start') beginExam();
  else if (action === 'resume') enterExam();
  else if (action === 'result') renderResult();
  else if (action === 'ready') renderReady();
  else if (action === 'prev') goToQuestion(index - 1);
  else if (action === 'next') goToQuestion(index + 1);
  else if (action === 'confirm') prepareFinish();
  else if (action === 'jump-panel') main.querySelector('#question-nav').focus();
  else if (action === 'clear') {
    setAnswer(null);
    if (exam.state) renderQuestion(true);
  } else if (action === 'mark' && exam.state) {
    const marked = [...exam.state.marked];
    marked[index] = !marked[index];
    updateExam({ ...exam.state, marked });
    renderQuestion();
    main.querySelector('[data-action="mark"]').focus();
  }
});

main.addEventListener('change', event => {
  if (event.target.name === 'answer') setAnswer(Number(event.target.value));
  if (event.target.id === 'review-section') renderReview();
});

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'finish') finishExam(exam?.state?.endsAt <= Date.now() ? 'time' : 'submitted');
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ticker) refreshClock();
});
window.addEventListener('hashchange', renderRoute);
renderRoute();
