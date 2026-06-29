# StoryPilot — 项目需求文档

## 产品定位
企业知识叙事化传播的基础设施，帮助企业将产品、方案、案例与知识自动组织成具有说服力的故事，并生成多种表达形式。

## 技术栈
- 运行环境：Node.js
- Web 框架：Express
- AI 服务：通义千问（qwen-max），通过 OpenAI 兼容接口调用
- 文档解析：mammoth（Word → 纯文本）
- PPT 生成：pptxgenjs
- 环境变量：QWEN_API_KEY、PORT

## 当前 MVP 范围
输入 Word 文档，输出 PPT，核心验证 Story Engine 的叙事能力。

### 用户交互流程（v0.2.0 起）
1. 用户上传 Word 文档
2. 后端解析文本，AI 生成**故事骨架思维导图**（JSON）
3. 前端渲染可编辑思维导图（使用 mind-elixir 库，CDN 加载）
4. 用户编辑思维导图节点（增删改）
5. 用户点击「确认生成 PPT」
6. 后端将确认后的思维导图结构转化为幻灯片结构，生成 PPT 供下载

### 两阶段 API
- `POST /api/skeleton` — 上传 Word → 返回故事骨架（思维导图 JSON）
- `POST /api/generate` — 接收确认后的思维导图 JSON → 返回可下载的 PPT

## Story Engine 核心逻辑
自动识别故事类型，套用对应叙事框架：

| 类型 | 框架 |
|------|------|
| product（产品/方案） | Problem → Solution → Value |
| case（客户案例） | Background → Challenge → Action → Result |
| concept（理念/思想） | Trend → Problem → Insight → Future |

## 项目结构
```
src/
  server.js              # Express 服务器，文件上传与下载接口
  services/
    wordParser.js        # Word 文档解析
    storyEngine.js       # AI 故事引擎（分类 + 结构化）
    pptGenerator.js      # PPT 生成与样式
  prompts/
    storyPrompts.js      # 三种框架的系统提示词
public/
  index.html / style.css / app.js   # 前端上传界面
```

## 需求变更记录
- v0.1.0（初始）：Word → PPT，三种故事类型，基础 UI
- v0.2.0：新增故事骨架思维导图确认环节，用户可编辑后再生成 PPT

## 待规划功能（暂未开发）
- Story Knowledge：企业知识库
- Multi-Output：公众号、视频、PDF 等多形式输出
- Story Evolution：用户反馈 → 持续学习
- Story Library：企业故事资产沉淀