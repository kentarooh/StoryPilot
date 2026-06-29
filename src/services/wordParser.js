const mammoth = require('mammoth');

async function parseWord(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  const text = result.value.trim();
  if (!text) throw new Error('文档内容为空，请检查文件是否正确');
  return text;
}

module.exports = { parseWord };
