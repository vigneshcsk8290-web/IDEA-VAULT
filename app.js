// ── DATA ──
let textIdeas = JSON.parse(localStorage.getItem('iv-text') || '[]');
let voiceNotes = JSON.parse(localStorage.getItem('iv-voice') || '[]');
let activeTag = 'idea';
let activeFilter = 'all';
let aiCtxIdea = null;

// ── NAV ──
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('page-' + tab.dataset.page).classList.add('active');
  });
});

// ── AI PANEL ──
const aiPanel = document.getElementById('ai-panel');
const aiOverlay = document.getElementById('ai-overlay');
const aiToggle = document.getElementById('ai-toggle');
const aiClose = document.getElementById('ai-close');
const aiMsgs = document.getElementById('ai-msgs');
const aiInput = document.getElementById('ai-input');
const aiSend = document.getElementById('ai-send');
const aiCtxBar = document.getElementById('ai-ctx-bar');
const aiSuggs = document.getElementById('ai-suggs');
const writeHelpBtn = document.getElementById('write-help-btn');

function openAI(ctx) {
  aiPanel.classList.add('open');
  aiOverlay.classList.add('open');
  if (ctx) {
    aiCtxIdea = ctx;
    aiCtxBar.textContent = 'Context: "' + ctx.title + '"';
    aiCtxBar.classList.add('show');
  }
  setTimeout(() => aiInput.focus(), 300);
}

function closeAI() {
  aiPanel.classList.remove('open');
  aiOverlay.classList.remove('open');
}

aiToggle.addEventListener('click', () => openAI(null));
writeHelpBtn.addEventListener('click', () => {
  openAI(null);
  aiInput.value = 'May I help to write? Help me shape my idea into something creative.';
  aiInput.focus();
});
aiClose.addEventListener('click', closeAI);
aiOverlay.addEventListener('click', closeAI);

document.querySelectorAll('.sugg-btn').forEach(b => {
  b.addEventListener('click', () => { aiInput.value = b.dataset.s; sendAI(); });
});

aiInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAI(); }
});
aiSend.addEventListener('click', sendAI);

function appendMsg(role, text) {
  const d = document.createElement('div');
  d.className = 'ai-msg ' + role;
  if (role === 'bot') d.innerHTML = '<span class="msg-label with-icon"><img src="assets/ai-assistant-logo.svg" alt="" />Assistant</span>' + escHTML(text).replace(/\n/g, '<br>');
  else d.textContent = text;
  aiMsgs.appendChild(d);
  aiMsgs.scrollTop = aiMsgs.scrollHeight;
  return d;
}

function showTyping() {
  const d = document.createElement('div');
  d.className = 'ai-msg bot thinking';
  d.innerHTML = '<div class="ai-typing"><span></span><span></span><span></span></div>';
  d.id = 'typing-ind';
  aiMsgs.appendChild(d);
  aiMsgs.scrollTop = aiMsgs.scrollHeight;
}

function hideTyping() {
  const t = document.getElementById('typing-ind');
  if (t) t.remove();
}

async function sendAI() {
  const val = aiInput.value.trim();
  if (!val) return;
  appendMsg('user', val);
  aiInput.value = '';
  aiSuggs.style.display = 'none';
  showTyping();
  await new Promise(resolve => setTimeout(resolve, 450));
  hideTyping();
  appendMsg('bot', generateLocalReply(val, aiCtxIdea));
}

function generateLocalReply(input, ctx) {
  const q = input.toLowerCase();
  const ctxLine = ctx ? `\n\nBased on your current idea "${ctx.title}",` : '';

  if (q.includes('story')) {
    return `Great story direction.${ctxLine} try this structure:\n1) Hook: open with a visual conflict in 2 lines.\n2) Turn: reveal what your character really wants.\n3) Shift: add one unexpected obstacle.\n4) Ending: close with emotional payoff.\n\nIf you want, I can draft a full first paragraph now.`;
  }
  if (q.includes('poem')) {
    return `Beautiful prompt.${ctxLine} here is a quick poetic frame:\n- Line 1: a strong image\n- Line 2: a feeling attached to it\n- Line 3: a contrast\n- Line 4: a memorable final line\n\nExample opener: "Night spills blue ink on my window, and my thoughts learn to glow."`;
  }
  if (q.includes('title') || q.includes('heading')) {
    return `Here are title ideas:\n1) Echoes of Tomorrow\n2) Ink Before Sunrise\n3) The Quiet Spark\n4) Fragments of a Brave Thought\n5) Where Ideas Breathe\n\nTell me your theme and I will make 10 custom ones.`;
  }
  if (q.includes('improve') || q.includes('rewrite') || q.includes('edit')) {
    return `Sure — paste your text and I will improve it in three styles:\n1) Clear and simple\n2) Cinematic and expressive\n3) Social-share friendly short version`;
  }
  if (q.includes('hello') || q.includes('hi')) {
    return `Hi! Ask me for story ideas, poem lines, better titles, or text rewrites. I am ready.`;
  }

  return `Nice idea.${ctxLine} here is a fast writing boost:\n- Start with one vivid image\n- Add one emotion and one conflict\n- End with a line people remember\n\nSend me 2-3 lines of your draft and I will refine it for you.`;
}

// ── TEXT IDEAS ──
const tTitle = document.getElementById('t-title');
const tBody = document.getElementById('t-body');
const tSaveBtn = document.getElementById('t-save');
const tList = document.getElementById('t-list');

document.getElementById('tag-row').addEventListener('click', e => {
  const b = e.target.closest('.tpill'); if (!b) return;
  document.querySelectorAll('.tpill').forEach(p => p.classList.remove('on'));
  b.classList.add('on');
  activeTag = b.dataset.t;
});

tBody.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') tSaveBtn.click();
});

tSaveBtn.addEventListener('click', () => {
  const title = tTitle.value.trim();
  const content = tBody.value.trim();
  if (!title && !content) { showToast('Write something first!'); return; }
  textIdeas.unshift({ id: Date.now(), title: title || 'Untitled', content, tag: activeTag, createdAt: new Date().toISOString() });
  saveText();
  renderText();
  tTitle.value = ''; tBody.value = '';
  showToast('Idea saved!');
});

document.getElementById('t-filters').addEventListener('click', e => {
  const b = e.target.closest('.fpill'); if (!b) return;
  document.querySelectorAll('.fpill').forEach(f => f.classList.remove('on'));
  b.classList.add('on');
  activeFilter = b.dataset.f;
  renderText();
});

function renderText() {
  const list = activeFilter === 'all' ? textIdeas : textIdeas.filter(i => i.tag === activeFilter);
  if (!list.length) {
    tList.innerHTML = `<div class="empty">Your vault is empty.<br>Write your first idea above.</div>`;
    return;
  }
  tList.innerHTML = list.map(idea => {
    const short = idea.content.length < 110;
    return `<div class="icard" data-id="${idea.id}">
      <div class="icard-top">
        <div class="icard-title">${escHTML(idea.title)}</div>
        <div class="icard-acts">
          <button class="act-btn ai-btn" data-id="${idea.id}">✦ Ask AI</button>
          <button class="act-btn exp-btn" data-id="${idea.id}">expand</button>
          <button class="act-btn del" data-id="${idea.id}">delete</button>
        </div>
      </div>
      <div class="icard-body${short ? ' short' : ''}" id="ib-${idea.id}">${escHTML(idea.content) || '<span style="opacity:.4">No content.</span>'}</div>
      <div class="icard-bot">
        <span class="itag" data-t="${idea.tag}">${idea.tag}</span>
        <span class="idate">${fmtDate(idea.createdAt)}</span>
      </div>
    </div>`;
  }).join('');

  tList.querySelectorAll('.exp-btn').forEach(b => b.addEventListener('click', () => {
    const el = document.getElementById('ib-' + b.dataset.id);
    el.classList.toggle('exp');
    b.textContent = el.classList.contains('exp') ? 'collapse' : 'expand';
  }));
  tList.querySelectorAll('.del').forEach(b => b.addEventListener('click', () => {
    textIdeas = textIdeas.filter(i => i.id != b.dataset.id);
    saveText(); renderText(); updateCount(); showToast('Deleted.');
  }));
  tList.querySelectorAll('.ai-btn').forEach(b => b.addEventListener('click', () => {
    const idea = textIdeas.find(i => i.id == b.dataset.id);
    openAI(idea);
  }));
  updateCount();
}

function saveText() { localStorage.setItem('iv-text', JSON.stringify(textIdeas)); updateCount(); }

// ── VOICE NOTES ──
let mediaRecorder = null;
let audioChunks = [];
let recInterval = null;
let recSeconds = 0;
let currentBlob = null;
let isRecording = false;
let analyser = null;
let animFrame = null;

const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const recTime = document.getElementById('rec-time');
const vTitle = document.getElementById('v-title');
const vSaveBtn = document.getElementById('v-save');
const vList = document.getElementById('v-list');
const vizBars = document.querySelectorAll('.viz-bar');

startBtn.addEventListener('click', async () => {
  if (isRecording) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // visualizer
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    src.connect(analyser);
    animateViz();

    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
    mediaRecorder.onstop = () => {
      currentBlob = new Blob(audioChunks, { type: 'audio/webm' });
      vSaveBtn.classList.add('ready');
      stream.getTracks().forEach(t => t.stop());
      cancelAnimationFrame(animFrame);
      vizBars.forEach((b, i) => { b.classList.remove('active'); b.style.height = [8, 14, 6, 18, 10, 22, 8, 16, 12, 20, 6, 14, 10, 18, 8, 12, 22, 7, 15, 10][i] + 'px'; });
    };
    mediaRecorder.start();
    isRecording = true;
    recSeconds = 0;
    startBtn.classList.add('pulse');
    stopBtn.disabled = false;
    recTime.classList.add('recording');
    recInterval = setInterval(() => {
      recSeconds++;
      recTime.textContent = fmt(Math.floor(recSeconds / 60)) + ':' + fmt(recSeconds % 60);
    }, 1000);
  } catch (err) {
    showToast('Microphone access denied!');
  }
});

stopBtn.addEventListener('click', () => {
  if (!isRecording) return;
  mediaRecorder.stop();
  isRecording = false;
  startBtn.classList.remove('pulse');
  stopBtn.disabled = true;
  recTime.classList.remove('recording');
  clearInterval(recInterval);
});

function animateViz() {
  if (!analyser) return;
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  vizBars.forEach((bar, i) => {
    const val = data[i % data.length] || 0;
    const h = Math.max(4, Math.min(44, val / 5));
    bar.style.height = h + 'px';
    bar.classList.toggle('active', val > 10);
  });
  animFrame = requestAnimationFrame(animateViz);
}

vSaveBtn.addEventListener('click', () => {
  if (!currentBlob) { showToast('Record something first!'); return; }
  const title = vTitle.value.trim() || 'Voice Note';
  const reader = new FileReader();
  reader.onloadend = () => {
    voiceNotes.unshift({ id: Date.now(), title, dataUrl: reader.result, duration: recSeconds, createdAt: new Date().toISOString() });
    saveVoice();
    renderVoice();
    vTitle.value = '';
    vSaveBtn.classList.remove('ready');
    currentBlob = null;
    recTime.textContent = '00:00';
    showToast('Voice note saved!');
  };
  reader.readAsDataURL(currentBlob);
});

function renderVoice() {
  if (!voiceNotes.length) {
    vList.innerHTML = `<div class="empty">No voice notes yet.<br>Hit the red button and start speaking.</div>`;
    return;
  }
  vList.innerHTML = voiceNotes.map(v => `
    <div class="vcard" data-id="${v.id}">
      <div class="vcard-top">
        <div class="vcard-title">${escHTML(v.title)}</div>
        <div class="vcard-acts">
          <button class="act-btn ai-btn-v" data-id="${v.id}">✦ Ask AI</button>
          <button class="act-btn del-v" data-id="${v.id}">delete</button>
        </div>
      </div>
      <div class="vcard-player"><audio controls src="${v.dataUrl}"></audio></div>
      <div class="vcard-bot">
        <span class="vrec-badge">voice</span>
        <span class="vcard-dur">${fmtDur(v.duration)} · ${fmtDate(v.createdAt)}</span>
      </div>
    </div>`).join('');

  vList.querySelectorAll('.del-v').forEach(b => b.addEventListener('click', () => {
    voiceNotes = voiceNotes.filter(v => v.id != b.dataset.id);
    saveVoice(); renderVoice(); updateCount(); showToast('Deleted.');
  }));
  vList.querySelectorAll('.ai-btn-v').forEach(b => b.addEventListener('click', () => {
    const v = voiceNotes.find(n => n.id == b.dataset.id);
    openAI({ title: v.title, content: '(This is a voice note titled "' + v.title + '". Help me develop ideas related to this topic.)' });
  }));
  updateCount();
}

function saveVoice() { localStorage.setItem('iv-voice', JSON.stringify(voiceNotes)); updateCount(); }

// ── SHARED ──
function updateCount() {
  document.getElementById('total-count').textContent = textIdeas.length + voiceNotes.length;
}
function fmt(n) { return String(n).padStart(2, '0'); }
function fmtDur(s) { return fmt(Math.floor(s / 60)) + ':' + fmt(s % 60); }
function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function escHTML(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ── INIT ──
const parallaxLayers = document.querySelectorAll('.bg-layer[data-depth]');
let parallaxX = 0;
let parallaxY = 0;
function updateParallax() {
  parallaxLayers.forEach(layer => {
    const depth = Number(layer.dataset.depth || 0);
    const tx = (parallaxX * depth) / 120;
    const ty = (parallaxY * depth) / 120;
    layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
  });
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('pointermove', e => {
    const cx = (window.innerWidth / 2) || 1;
    const cy = (window.innerHeight / 2) || 1;
    parallaxX = (e.clientX - cx) / cx;
    parallaxY = (e.clientY - cy) / cy;
    updateParallax();
  });
  window.addEventListener('scroll', () => {
    parallaxY += window.scrollY * 0.0005;
    updateParallax();
  }, { passive: true });
}
updateParallax();

renderText();
renderVoice();
updateCount();
