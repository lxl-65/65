# 与我交流 · 交流手册应用 设计规格

**文档层级**：Architecture（设计规格）
**日期**：2026-08-21
**状态**：已确认，待生成实现计划

---

## 1. 概述与定位

面向「未来想接近我的人」的交流手册应用。把「如何与我沟通」从依赖即兴语言表达，转变为可被阅读、可被检索的词条库。

**核心诉求**：我在遇到问题时不太擅长用语言即时表达。这个手册把那些「说不清、但心里有」的东西提前写下来，让想靠近我的人有据可循。

- **形态**：B · 词条 / 卡片库 —— 首页是按主题分组的卡片，点进去看详情，像一个「关于我」的知识库。
- **内容方式**：纯展示型 —— 内容用 Markdown 文件写好，应用只负责呈现与导航，不自带编辑后台。

## 2. 设计决策摘要（已与用户确认）

| 决策点 | 选择 | 依据 |
|---|---|---|
| 产品形态 | 词条 / 卡片库（B） | 用户选；按需查阅 > 一次性阅读 |
| 内容来源 | 纯展示型（Markdown 文件） | 用户选；最轻量 MVP，创作高于管理 |
| 首页结构 | 按主题分组的卡片网格 | mockup 确认 |
| 详情页结构 | 标题 + 标签 + 正文 + 「你可以这样」引导块 + 相关词条 | mockup 确认 |
| 调性 | 暗色、极简、手记感（暖灰金点缀） | mockup 确认 |
| 跨端 | 响应式，含移动端 tab bar | mockup 确认 |

参考 mockup：`.superpowers/brainstorm/sess-20260821165422/content/` 下的 `layout.html`（首页+详情页）、`pages.html`（标签页+移动端）。

## 3. 信息架构

- **词条（Card）**：最小单元。一张卡片 = 一个 Markdown 文件 = 一个可被阅读的「关于我」的条目。
- **标签（Tag）**：词条的横向分类（冲突 / 沟通 / 认识我 / 边界 / 问题时刻）。一个词条可多标签。服务于标签筛选页。
- **分组（Group）**：首页的纵向主题分区（关于我这个人 / 怎么跟我沟通 / 出了问题怎么办 / 边界与雷区）。一个词条属于一个分组。
- **导航路径**：
  - 首页（分组卡片）→ 详情页
  - 首页 → 标签筛选页 → 详情页
  - 详情页 → 相关词条（详情页）

## 4. 内容合约（Normative）

> 遵循「合约与描述分离」：frontmatter 是合约（机器读），正文是描述（人读）。

每个词条 = 一个 `.md` 文件，位于 `src/content/cards/`。

**Frontmatter 合约（YAML）**：

```yaml
---
title: 当我突然不说话时        # 必填，卡片标题
slug: when-i-go-quiet          # 必填，URL 标识，全局唯一
group: trouble                 # 必填，所属分组 id（须在 groups 配置中定义）
tags: [冲突, 沟通]             # 必填，标签数组
summary: 不是在生你气，是脑子在翻搅  # 必填，一句话摘要，用于卡片预览
related: [we-had-a-conflict]   # 可选，相关词条 slug 数组；缺省则取同标签词条（最多 3 条，排除自身）
order: 3                       # 可选，组内排序权重
---
```

**正文约定（Descriptive，自由 Markdown）**：

- 自由段落叙述。
- 约定一个引导块语法：以 `> 你可以这样` 开头的 blockquote，在详情页渲染为暖色边引导块。
  - 写法：`> 你可以这样：给我一点时间，或问一句「要不要等会儿再聊？」`
- 其余 Markdown 语法正常渲染。

**分组配置合约** `src/content/groups.json`：

```json
[
  { "id": "about-me", "title": "关于我这个人", "order": 1 },
  { "id": "talk", "title": "怎么跟我沟通", "order": 2 },
  { "id": "trouble", "title": "出了问题怎么办", "order": 3 },
  { "id": "boundaries", "title": "边界与雷区", "order": 4 }
]
```

分组显示顺序由配置 `order` 决定；词条按 `group` 字段（id）自动归入对应分组。

## 5. 页面与版式

| 页面 | 路由 | 内容 |
|---|---|---|
| 首页 | `/` | 标题区 + 搜索框（MVP 仅 UI）+ 按分组的卡片网格（每张卡片：标题、summary、chip） |
| 详情页 | `/card/[slug]` | 返回链接、标题、标签、正文、引导块、相关词条 |
| 标签筛选页 | `/tag/[tag]` | 标签条（可切换）、该标签下卡片列表、计数 |
| 关于页 | `/about` | 这个手册是什么、为什么有它、怎么用 |
| 移动端 | 同上，响应式 | 卡片单列、底部 tab bar（首页 / 标签 / 关于） |

桌面与移动版式、调性均经 mockup 确认（见第 2 节参考文件）。

## 6. 视觉与调性

- 背景 `#0e0e10`，面板 `#161618`，卡片 `#1b1b1e`，线条 `#2a2a2f`
- 文字 `#e7e7ea`，次要 `#8a8a92`，弱 `#5e5e66`
- 强调色（暖灰金）`#c4b39a`，用于标题点缀 / 标签 / 引导块边
- 字体：系统无衬线（PingFang SC / Segoe UI）
- 极简、留白、手记质感

## 7. 技术栈（已确认：Astro + Foundation 体系）

**Astro + Content Collections**（已选定）。

- 理由：Content Collections 对 frontmatter 做 schema 校验（贴合「合约驱动」），Markdown 词条天然适配，纯静态输出，组件式便于版式，暗色响应式易做。

**纳入 Foundation 体系**（Contract → Asset Type → Asset → Generator → Implementation）：

| 层 | 对应物 |
|---|---|
| Contract（合约） | frontmatter schema + groups.json 配置（见第 4 节） |
| Asset Type（资产类型） | 词条（Card）类型定义 |
| Asset（资产） | 具体的 `src/content/cards/*.md` 词条文件 |
| Generator（生成器） | Astro content collection + 构建，把 Asset 聚合生成各页面 |
| Implementation（实现） | Astro 组件、页面路由、样式 |

遵循「生成器优先于验证」「迁移优先」「MVP 闭环」。

## 8. 数据流

`src/content/cards/*.md`（Asset，带 frontmatter 合约）→ Astro content collection schema 校验（合约校验）→ 构建时聚合生成（Generator）：

- 首页（按 `group` 聚合卡片）
- 详情页（每个 `slug` 一页）
- 标签页（按 `tag` 聚合卡片）
- 关于页（静态）

→ 静态 HTML 输出 → 部署到 Vercel。

## 9. 范围

**MVP 包含**：

- 首页、详情页、标签筛选页、关于页、移动端响应式
- frontmatter 合约 + 正文渲染 + 引导块
- 按分组聚合、按标签聚合、相关词条（同标签自动，最多 3 条，排除自身）
- 暗色调性

**非目标（MVP 不做）**：

- 应用内编辑 / 写作后台（纯展示型）
- 全文搜索（MVP 仅预留搜索框 UI，实现在后）
- 用户账号 / 权限
- 评论 / 互动

## 10. 部署（已确认：Vercel）

静态站点部署到 Vercel。MVP 先本地 `astro dev` 预览，验证后部署。

## 11. 已确认决策

1. 技术栈：Astro + Content Collections
2. 部署：Vercel
3. 套用 Foundation 体系（见第 7 节分层映射）
4. 全文搜索：不进 MVP（仅预留搜索框 UI）
