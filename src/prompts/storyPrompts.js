const CLASSIFY_PROMPT = `你是一个企业知识叙事专家。分析以下文本内容，判断它属于哪种故事类型：

- product（产品/方案介绍）：重点是产品功能、解决方案、技术特性
- case（客户案例）：描述了某个客户的项目经历，包含背景、问题、行动和结果
- concept（理念/思想）：介绍行业趋势、洞察、观点或未来愿景

只返回 JSON，格式如下：
{
  "storyType": "product | case | concept",
  "confidence": 0.0-1.0,
  "reason": "判断理由（一句话）"
}`;

const STRUCTURE_PROMPTS = {
  product: `你是企业故事引擎 StoryPilot 的核心模块。
请将以下内容按照「产品故事框架」重新组织成 PPT 结构：

框架：Problem（痛点）→ Solution（解决方案）→ Value（价值）

要求：
1. 提取并浓缩原文核心信息，不要凭空添加
2. 每张幻灯片的内容要简洁有力，适合演讲展示
3. 总幻灯片数控制在 8-12 张
4. 封面 + 各框架节点各 2-3 张内容页 + 结尾页

返回严格的 JSON，格式如下：
{
  "storyType": "product",
  "title": "整体标题",
  "subtitle": "副标题（一句话定位）",
  "slides": [
    {
      "index": 1,
      "type": "cover",
      "title": "...",
      "subtitle": "..."
    },
    {
      "index": 2,
      "type": "section",
      "section": "Problem",
      "title": "...",
      "summary": "本节过渡语"
    },
    {
      "index": 3,
      "type": "content",
      "section": "Problem",
      "title": "...",
      "bullets": ["要点1", "要点2", "要点3"]
    }
  ]
}`,

  case: `你是企业故事引擎 StoryPilot 的核心模块。
请将以下内容按照「客户案例框架」重新组织成 PPT 结构：

框架：Background（背景）→ Challenge（挑战）→ Action（行动）→ Result（结果）

要求：
1. 提取并浓缩原文核心信息，不要凭空添加
2. 每张幻灯片的内容要简洁有力，适合演讲展示
3. 总幻灯片数控制在 8-12 张
4. 封面 + 各框架节点各 1-2 张内容页 + 结尾页

返回严格的 JSON，格式如下：
{
  "storyType": "case",
  "title": "整体标题",
  "subtitle": "副标题",
  "slides": [
    {
      "index": 1,
      "type": "cover",
      "title": "...",
      "subtitle": "..."
    },
    {
      "index": 2,
      "type": "section",
      "section": "Background",
      "title": "...",
      "summary": "..."
    },
    {
      "index": 3,
      "type": "content",
      "section": "Background",
      "title": "...",
      "bullets": ["要点1", "要点2"]
    }
  ]
}`,

  concept: `你是企业故事引擎 StoryPilot 的核心模块。
请将以下内容按照「理念故事框架」重新组织成 PPT 结构：

框架：Trend（趋势）→ Problem（问题）→ Insight（洞察）→ Future（未来）

要求：
1. 提取并浓缩原文核心信息，不要凭空添加
2. 每张幻灯片的内容要简洁有力，适合演讲展示
3. 总幻灯片数控制在 8-12 张
4. 封面 + 各框架节点各 1-2 张内容页 + 结尾页

返回严格的 JSON，格式如下：
{
  "storyType": "concept",
  "title": "整体标题",
  "subtitle": "副标题",
  "slides": [
    {
      "index": 1,
      "type": "cover",
      "title": "...",
      "subtitle": "..."
    },
    {
      "index": 2,
      "type": "section",
      "section": "Trend",
      "title": "...",
      "summary": "..."
    },
    {
      "index": 3,
      "type": "content",
      "section": "Trend",
      "title": "...",
      "bullets": ["要点1", "要点2"]
    }
  ]
}`
};

const SKELETON_FRAMEWORKS = {
  product: 'Problem（痛点）→ Solution（解决方案）→ Value（价值）',
  case: 'Background（背景）→ Challenge（挑战）→ Action（行动）→ Result（结果）',
  concept: 'Trend（趋势）→ Problem（问题）→ Insight（洞察）→ Future（未来）'
};

const SKELETON_PROMPT = (storyType) => `你是企业故事引擎 StoryPilot。
请根据以下文档，生成一个故事骨架思维导图。

故事类型：${storyType}
叙事框架：${SKELETON_FRAMEWORKS[storyType]}

要求：
1. 根节点是故事标题（简洁有力）
2. 二级节点是框架的各个章节（如 Problem / Solution / Value）
3. 每个章节下 2-4 个三级节点，提炼文档中的核心要点
4. 内容来自原文，不要凭空添加
5. 所有节点文本保持简洁（15字以内）
6. 所有 id 必须唯一

只返回如下 JSON，不要有任何额外文字：
{
  "storyType": "${storyType}",
  "mindmap": {
    "nodeData": {
      "id": "root",
      "topic": "故事标题",
      "children": [
        {
          "id": "s1",
          "topic": "章节名称",
          "children": [
            { "id": "s1-1", "topic": "核心要点1" },
            { "id": "s1-2", "topic": "核心要点2" }
          ]
        }
      ]
    }
  }
}`;

const SLIDES_FROM_MINDMAP_PROMPT = `你是企业故事引擎 StoryPilot 的 PPT 生成模块。
用户已确认了故事骨架思维导图，请将其展开为完整的 PPT 幻灯片结构。

要求：
1. 严格按照思维导图的层级和内容生成，不要增删主要节点
2. 每个二级节点生成 1 张 section 页 + 1-2 张 content 页
3. 首尾各加 cover 页和 end 页
4. 每张 content 页的 bullets 来自对应的三级节点，可适当扩展但不偏离
5. 总幻灯片数 8-14 张

返回严格的 JSON：
{
  "storyType": "product|case|concept",
  "title": "故事标题（与思维导图根节点一致）",
  "subtitle": "一句话副标题",
  "slides": [
    { "index": 1, "type": "cover", "title": "...", "subtitle": "..." },
    { "index": 2, "type": "section", "section": "章节名", "title": "...", "summary": "过渡语" },
    { "index": 3, "type": "content", "section": "章节名", "title": "...", "bullets": ["...", "..."] }
  ]
}`;

module.exports = { CLASSIFY_PROMPT, STRUCTURE_PROMPTS, SKELETON_PROMPT, SLIDES_FROM_MINDMAP_PROMPT };
