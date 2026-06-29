const STORY_TYPE_LABELS = {
  product: '产品故事',
  case: '客户案例',
  concept: '理念洞察'
};

let mindElixirInstance = null;
let currentStoryType = null;
let currentDownloadId = null;
let selectedFile = null;

const $ = id => document.getElementById(id);

const PAGES = ['homePage', 'processingPage', 'mindmapPage', 'resultPage', 'errorPage'];
function showPage(id) {
  PAGES.forEach(p => $(p).classList.toggle('hidden', p !== id));
}

function showProcessing(title, hint = '') {
  $('processingTitle').textContent = title;
  $('processingHint').textContent = hint;
  showPage('processingPage');
}

// ── 文件选择 ───────────────────────────────────────────
$('fileInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  selectedFile = file;
  $('chipName').textContent = file.name;
  $('fileChip').classList.remove('hidden');
});

$('chipRemove').addEventListener('click', () => {
  selectedFile = null;
  $('fileInput').value = '';
  $('fileChip').classList.add('hidden');
});

// ── 发送 ──────────────────────────────────────────────
$('sendBtn').addEventListener('click', handleSubmit);
$('mainInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit();
});

async function handleSubmit() {
  const text = $('mainInput').value.trim();
  if (!text && !selectedFile) {
    $('mainInput').focus();
    return;
  }

  showProcessing('正在分析内容...', '识别故事类型并生成骨架，约需 10-20 秒');

  const formData = new FormData();
  if (selectedFile) formData.append('document', selectedFile);
  if (text) formData.append('text', text);

  try {
    const res = await fetch('/api/skeleton', { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) { showError(data.error || '骨架生成失败'); return; }
    showMindmap(data);
  } catch (err) {
    showError('网络错误：' + err.message);
  }
}

// ── 思维导图 ──────────────────────────────────────────
function showMindmap(data) {
  currentStoryType = data.storyType;
  $('storyTypeBadge').textContent = STORY_TYPE_LABELS[data.storyType] || data.storyType;
  $('classifyReason').textContent = data.classification?.reason || '';

  $('mindmapContainer').innerHTML = '';
  mindElixirInstance = new MindElixir({
    el: '#mindmapContainer',
    direction: MindElixir.SIDE,
    draggable: true,
    editable: true,
    contextMenu: true,
    toolBar: true,
    nodeMenu: true,
    keypress: true,
    locale: 'zh_CN',
  });
  mindElixirInstance.init(data.mindmap);
  showPage('mindmapPage');
}

// ── 生成 PPT ──────────────────────────────────────────
$('confirmBtn').addEventListener('click', async () => {
  if (!mindElixirInstance) return;
  const mindmap = mindElixirInstance.getData();
  showProcessing('正在生成 PPT...', '根据故事骨架展开幻灯片，约需 15-30 秒');

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mindmap, storyType: currentStoryType })
    });
    const data = await res.json();
    if (!res.ok) { showError(data.error || 'PPT 生成失败'); return; }

    currentDownloadId = data.downloadId;
    $('resultTitle').textContent = data.title;
    $('slideCount').textContent = data.slideCount;
    showPage('resultPage');
  } catch (err) {
    showError('网络错误：' + err.message);
  }
});

// ── 下载 ──────────────────────────────────────────────
$('downloadBtn').addEventListener('click', () => {
  if (currentDownloadId) window.location.href = `/api/download/${currentDownloadId}`;
});

// ── 重置 ──────────────────────────────────────────────
function reset() {
  selectedFile = null;
  currentStoryType = null;
  currentDownloadId = null;
  $('fileInput').value = '';
  $('mainInput').value = '';
  $('fileChip').classList.add('hidden');
  if (mindElixirInstance) {
    mindElixirInstance = null;
    $('mindmapContainer').innerHTML = '';
  }
  showPage('homePage');
}

$('backBtn').addEventListener('click', reset);
$('resetBtn').addEventListener('click', reset);
$('errorResetBtn').addEventListener('click', reset);

// ── 错误 ──────────────────────────────────────────────
function showError(message) {
  $('errorMessage').textContent = message;
  showPage('errorPage');
}
