require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { parseWord } = require('./services/wordParser');
const { generateSkeleton, skeletonToSlides } = require('./services/storyEngine');
const { generatePPT } = require('./services/pptGenerator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

const upload = multer({
  dest: path.join(__dirname, '../uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    ['.doc', '.docx'].includes(ext) ? cb(null, true) : cb(new Error('只支持 .doc 和 .docx 格式'));
  }
});

// Step 1: 文本 / 文件 → 返回故事骨架思维导图
app.post('/api/skeleton', upload.single('document'), async (req, res) => {
  const uploadedFile = req.file;
  try {
    let text = (req.body.text || '').trim();

    if (uploadedFile) {
      console.log(`[Server] 收到文件: ${uploadedFile.originalname}`);
      const fileText = await parseWord(uploadedFile.path);
      text = text ? `${text}\n\n${fileText}` : fileText;
      console.log(`[Server] 文档解析完成，字数: ${fileText.length}`);
    }

    if (!text) return res.status(400).json({ error: '请输入内容或上传 Word 文档' });

    const skeleton = await generateSkeleton(text);
    console.log(`[Server] 故事骨架生成完成`);

    res.json({ success: true, ...skeleton });
  } catch (err) {
    console.error('[Server] skeleton 失败:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    if (uploadedFile) fs.unlink(uploadedFile.path, () => {});
  }
});

// Step 2: 接收用户确认的思维导图 → 生成 PPT
app.post('/api/generate', async (req, res) => {
  const { mindmap, storyType } = req.body;
  try {
    if (!mindmap || !storyType) return res.status(400).json({ error: '缺少 mindmap 或 storyType' });

    console.log('[Server] 将思维导图转化为幻灯片结构...');
    const slideStructure = await skeletonToSlides(mindmap, storyType);
    console.log(`[Server] 幻灯片结构完成，共 ${slideStructure.slides.length} 张`);

    const outputDir = path.join(__dirname, '../outputs');
    const timestamp = Date.now();
    const outputPath = path.join(outputDir, `storypilot_${timestamp}.pptx`);

    await generatePPT(slideStructure, outputPath);
    console.log(`[Server] PPT 生成完成`);

    res.json({
      success: true,
      downloadId: `storypilot_${timestamp}`,
      slideCount: slideStructure.slides.length,
      title: slideStructure.title
    });
  } catch (err) {
    console.error('[Server] generate 失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 下载 PPT
app.get('/api/download/:id', (req, res) => {
  const filePath = path.join(__dirname, '../outputs', `${req.params.id}.pptx`);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: '文件不存在或已过期' });
  res.download(filePath, `${req.params.id}.pptx`, (err) => {
    if (!err) setTimeout(() => fs.unlink(filePath, () => {}), 60000);
  });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════╗
║     StoryPilot MVP v0.2.0          ║
║     http://localhost:${PORT}           ║
╚════════════════════════════════════╝
  `);
});
