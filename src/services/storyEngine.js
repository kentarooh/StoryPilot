const OpenAI = require('openai');
const { CLASSIFY_PROMPT, STRUCTURE_PROMPTS, SKELETON_PROMPT, SLIDES_FROM_MINDMAP_PROMPT } = require('../prompts/storyPrompts');

const client = new OpenAI({
  apiKey: process.env.QWEN_API_KEY,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
});

const MODEL = 'qwen-max';

function parseJSON(raw) {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI 返回格式错误，未找到 JSON');
  return JSON.parse(match[0]);
}

async function call(messages, systemPrompt, maxTokens = 4096) {
  const params = {
    model: MODEL,
    max_tokens: maxTokens,
    messages
  };
  if (systemPrompt) params.messages = [{ role: 'system', content: systemPrompt }, ...messages];
  const res = await client.chat.completions.create(params);
  return res.choices[0].message.content;
}

async function classifyStory(text) {
  const raw = await call(
    [{ role: 'user', content: `${CLASSIFY_PROMPT}\n\n文本内容：\n${text.slice(0, 3000)}` }],
    null,
    256
  );
  return parseJSON(raw);
}

async function generateSkeleton(text) {
  const classification = await classifyStory(text);
  console.log(`[StoryEngine] 故事类型: ${classification.storyType} (${Math.round(classification.confidence * 100)}%)`);

  const raw = await call(
    [{ role: 'user', content: `请为以下文档生成故事骨架：\n\n${text}` }],
    SKELETON_PROMPT(classification.storyType)
  );

  const skeleton = parseJSON(raw);
  skeleton.classification = classification;
  return skeleton;
}

async function skeletonToSlides(mindmapData, storyType) {
  const raw = await call(
    [{
      role: 'user',
      content: `故事类型：${storyType}\n\n用户确认的思维导图：\n${JSON.stringify(mindmapData, null, 2)}\n\n请生成完整的 PPT 幻灯片结构。`
    }],
    SLIDES_FROM_MINDMAP_PROMPT
  );
  return parseJSON(raw);
}

module.exports = { generateSkeleton, skeletonToSlides };
