# 与我交流 · 交流手册 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个暗色、极简的「交流手册」静态站——把「如何与我沟通」写成 Markdown 词条，按分组/标签组织成卡片库，供未来想接近我的人阅读。

**Architecture:** Astro + Content Collections。词条 = Markdown 文件（Asset），frontmatter 是合约（Contract），Astro 构建是生成器（Generator），把 Asset 聚合成首页/详情/标签/关于四个页面，纯静态输出到 Vercel。聚合逻辑抽成纯函数便于 TDD。

**Tech Stack:** Astro 4、TypeScript（strict）、Vitest（纯函数单测）、Vercel（静态托管）。

**Spec:** [docs/superpowers/specs/2026-08-21-communication-handbook-design.md](./2026-08-21-communication-handbook-design.md)

---

## File Structure

```
package.json
astro.config.mjs
tsconfig.json
vitest.config.ts
.gitignore
src/
  content/
    config.ts              # Contract: content collection schema (zod)
    groups.json            # Contract: 分组配置
    cards/
      when-i-go-quiet.md   # Asset: 样例词条
      we-had-a-conflict.md
      how-i-reply.md
      what-drives-me.md
  utils/
    cards.ts               # 聚合纯函数 + 数据获取包装
    cards.test.ts          # 纯函数单测
    rehype-guide.ts        # Generator: 给「你可以这样」blockquote 加 class
  components/
    Layout.astro           # 暗色布局 + 移动端 tab bar
    Card.astro             # 卡片
    CardGrid.astro         # 卡片网格
    TagBar.astro           # 标签条
    GuideBlock.astro       # 引导块样式（.guide blockquote）
  pages/
    index.astro            # 首页
    card/[slug].astro      # 详情页
    tag/[tag].astro        # 标签筛选页
    about.astro            # 关于页
  styles/
    global.css            # 暗色变量 + 基础样式
```

**职责边界：**
- `cards.ts` 只做数据聚合，不渲染；纯函数与数据获取分离（纯函数可单测）。
- 组件单一职责：Card 渲染单卡片，CardGrid 渲染网格，TagBar 渲染标签切换，GuideBlock 渲染引导块样式。
- `config.ts` 是合约，`groups.json` 是合约，`.md` 是资产——遵循 Contract → Asset → Generator → Implementation 分层。

---

## Task 1: 项目脚手架

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`

- [ ] **Step 1: 初始化 package.json**

```bash
npm init -y
```

- [ ] **Step 2: 安装依赖**

```bash
npm install astro
npm install -D vitest unist-util-visit @types/hast
```

- [ ] **Step 3: 写 `package.json` scripts**

把 `package.json` 的 `scripts` 改为：

```json
"scripts": {
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "check": "astro check",
  "test": "vitest run"
}
```

- [ ] **Step 4: 写 `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import { rehypeGuide } from './src/utils/rehype-guide.ts';

export default defineConfig({
  output: 'static',
  site: 'https://communication-handbook.vercel.app',
  markdown: {
    rehypePlugins: [rehypeGuide],
  },
});
```

- [ ] **Step 5: 写 `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

- [ ] **Step 6: 写 `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
});
```

- [ ] **Step 7: 写 `.gitignore`**

```
node_modules/
dist/
.astro/
.superpowers/
*.log
.DS_Store
```

- [ ] **Step 8: git 初始化并首提交**

```bash
git init
git add package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts .gitignore
git commit -m "chore: scaffold astro project"
```

---

## Task 2: 内容合约（Contract）

**Files:**
- Create: `src/content/config.ts`, `src/content/groups.json`

- [ ] **Step 1: 写 content collection schema `src/content/config.ts`**

```ts
import { defineCollection, z } from 'astro:content';

const cards = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    group: z.string(),
    tags: z.array(z.string()),
    summary: z.string(),
    related: z.array(z.string()).optional(),
    order: z.number().optional(),
  }),
});

export const collections = { cards };
```

- [ ] **Step 2: 写分组配置 `src/content/groups.json`**

```json
[
  { "id": "about-me", "title": "关于我这个人", "order": 1 },
  { "id": "talk", "title": "怎么跟我沟通", "order": 2 },
  { "id": "trouble", "title": "出了问题怎么办", "order": 3 },
  { "id": "boundaries", "title": "边界与雷区", "order": 4 }
]
```

- [ ] **Step 3: 验证类型生成**

```bash
npm run check
```

Expected: 通过（无 collection 内容时 schema 仍可生成类型）。

- [ ] **Step 4: Commit**

```bash
git add src/content/config.ts src/content/groups.json
git commit -m "feat(content): define card collection schema and groups config"
```

---

## Task 3: 样例词条（Asset）

**Files:**
- Create: `src/content/cards/when-i-go-quiet.md`, `we-had-a-conflict.md`, `how-i-reply.md`, `what-drives-me.md`

- [ ] **Step 1: 写 `src/content/cards/what-drives-me.md`**

```markdown
---
title: 什么在驱动我
slug: what-drives-me
group: about-me
tags: [认识我]
summary: 把事情真正弄懂，比把它做完更重要。
order: 2
---

我不是那种靠热情驱动的人。我靠「没弄懂就不舒服」驱动。

一件东西如果我只看到表面、没看到它底下是怎么运转的，我会一直惦记，直到把它拆开来看清楚。这有时候显得慢，但一旦我懂了，就真的懂了，不会忘。
```

- [ ] **Step 2: 写 `src/content/cards/how-i-reply.md`**

```markdown
---
title: 我怎么回消息
slug: how-i-reply
group: talk
tags: [沟通]
summary: 慢，但一定会回。
order: 1
---

我回消息不快。不是不想理你，是我习惯先想清楚再回，而不是先丢一句话出去再补。

> 你可以这样：如果是急事，直接说「急」，我会优先处理；不急的话，给我半天到一天，我一定回。

如果我超过一天没回，大概率是忘了，再发一次就好。
```

- [ ] **Step 3: 写 `src/content/cards/when-i-go-quiet.md`**

```markdown
---
title: 当我突然不说话时
slug: when-i-go-quiet
group: trouble
tags: [冲突, 沟通]
summary: 不是在生你气，是脑子在翻搅。
order: 1
---

我有时会突然安静下来。那多半不是在生谁的气，而是脑子里正在翻搅一件事，语言暂时跟不上。

这种时候硬让我开口，我只会更卡。不是不愿意说，是还没把东西想清楚就说不出口。

> 你可以这样：给我一点时间，或问一句「要不要等会儿再聊？」——这比追问管用得多。

等我缓过来，我自己会找你说的。
```

- [ ] **Step 4: 写 `src/content/cards/we-had-a-conflict.md`**

```markdown
---
title: 我们起了冲突
slug: we-had-a-conflict
group: trouble
tags: [冲突]
summary: 给我一点空间再谈。
order: 2
related: [when-i-go-quiet]
---

冲突发生时，我会本能地往后退一步。这不是冷战，是我需要先把情绪和事情分开，否则我说出来的话会带着刺。

> 你可以这样：别当场逼我认错或表态。给我几个小时到一天，我会主动回来谈的。

如果我回来了，说明我想清楚了；如果没回来，多半是我还在消化，不是在赌气。
```

- [ ] **Step 5: 验证 schema 校验通过**

```bash
npm run check
```

Expected: 通过，4 个词条 frontmatter 全部符合 schema。

- [ ] **Step 6: Commit**

```bash
git add src/content/cards/
git commit -m "content: add 4 sample card entries"
```

---

## Task 4: 聚合工具纯函数 + 单测（TDD）

**Files:**
- Create: `src/utils/cards.ts`, `src/utils/cards.test.ts`

- [ ] **Step 1: 写失败测试 `src/utils/cards.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import {
  filterByGroup,
  filterByTag,
  findBySlug,
  computeRelated,
  allTags,
  getGroups,
} from './cards';
import type { Card } from './cards';

// 构造符合 CollectionEntry 结构的最小假 card
function mk(d: {
  slug: string;
  group: string;
  tags: string[];
  title: string;
  summary: string;
  order?: number;
  related?: string[];
}): Card {
  return {
    id: d.slug,
    slug: d.slug,
    body: '',
    collection: 'cards',
    data: d,
    render: async () => ({ Content: () => null, headings: [], remarkPluginFrontmatter: {} }),
  } as unknown as Card;
}

const c1 = mk({ slug: 'a', group: 'g1', tags: ['t1', 't2'], title: 'A', summary: 's', order: 1 });
const c2 = mk({ slug: 'b', group: 'g1', tags: ['t1'], title: 'B', summary: 's', order: 2 });
const c3 = mk({ slug: 'c', group: 'g2', tags: ['t2'], title: 'C', summary: 's', related: ['a'] });
const cards = [c1, c2, c3];

describe('filterByGroup', () => {
  it('返回指定分组的卡片', () => {
    expect(filterByGroup(cards, 'g1').map((c) => c.data.slug)).toEqual(['a', 'b']);
  });
});

describe('filterByTag', () => {
  it('返回含该标签的卡片', () => {
    expect(filterByTag(cards, 't2').map((c) => c.data.slug)).toEqual(['a', 'c']);
  });
});

describe('findBySlug', () => {
  it('按 slug 查找', () => {
    expect(findBySlug(cards, 'b')?.data.slug).toBe('b');
  });
  it('找不到返回 undefined', () => {
    expect(findBySlug(cards, 'zzz')).toBeUndefined();
  });
});

describe('computeRelated', () => {
  it('有 related 字段时优先用 related', () => {
    expect(computeRelated(cards, c3, 3).map((c) => c.data.slug)).toEqual(['a']);
  });
  it('无 related 时取同标签卡片，排除自身，最多 limit', () => {
    expect(computeRelated(cards, c1, 3).map((c) => c.data.slug)).toEqual(['b', 'c']);
  });
  it('limit 生效', () => {
    expect(computeRelated(cards, c1, 1).map((c) => c.data.slug)).toEqual(['b']);
  });
});

describe('allTags', () => {
  it('去重并排序', () => {
    expect(allTags(cards)).toEqual(['t1', 't2']);
  });
});

describe('getGroups', () => {
  it('按 order 排序', () => {
    const g = getGroups();
    expect(g.map((x) => x.id)).toEqual(['about-me', 'talk', 'trouble', 'boundaries']);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

```bash
npm test
```

Expected: FAIL（`./cards` 模块不存在）。

- [ ] **Step 3: 写实现 `src/utils/cards.ts`**

```ts
import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import groups from '../content/groups.json';

export type Card = CollectionEntry<'cards'>;

export function filterByGroup(cards: Card[], groupId: string): Card[] {
  return cards.filter((c) => c.data.group === groupId);
}

export function filterByTag(cards: Card[], tag: string): Card[] {
  return cards.filter((c) => c.data.tags.includes(tag));
}

export function findBySlug(cards: Card[], slug: string): Card | undefined {
  return cards.find((c) => c.data.slug === slug);
}

export function computeRelated(cards: Card[], card: Card, limit = 3): Card[] {
  if (card.data.related && card.data.related.length) {
    return card.data.related
      .map((s) => findBySlug(cards, s))
      .filter((c): c is Card => Boolean(c))
      .slice(0, limit);
  }
  const seen = new Set<string>();
  const uniq = card.data.tags
    .flatMap((t) => filterByTag(cards, t))
    .filter((c) => {
      if (c.data.slug === card.data.slug) return false;
      if (seen.has(c.data.slug)) return false;
      seen.add(c.data.slug);
      return true;
    });
  return uniq.slice(0, limit);
}

export function allTags(cards: Card[]): string[] {
  const s = new Set<string>();
  cards.forEach((c) => c.data.tags.forEach((t) => s.add(t)));
  return [...s].sort();
}

export function getGroups() {
  return [...groups].sort((a, b) => a.order - b.order);
}

// —— 数据获取包装（供页面调用，依赖 astro:content） ——
export async function getAllCards(): Promise<Card[]> {
  const cards = await getCollection('cards');
  return cards.sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}
export async function fetchCardsByGroup(groupId: string) {
  return filterByGroup(await getAllCards(), groupId);
}
export async function fetchCardsByTag(tag: string) {
  return filterByTag(await getAllCards(), tag);
}
export async function fetchCardBySlug(slug: string) {
  return findBySlug(await getAllCards(), slug);
}
export async function fetchRelated(card: Card, limit = 3) {
  return computeRelated(await getAllCards(), card, limit);
}
export async function fetchAllTags() {
  return allTags(await getAllCards());
}
```

- [ ] **Step 4: 运行测试确认通过**

```bash
npm test
```

Expected: PASS（所有用例绿）。

- [ ] **Step 5: Commit**

```bash
git add src/utils/cards.ts src/utils/cards.test.ts
git commit -m "feat(utils): card aggregation pure functions with tests"
```

---

## Task 5: 引导块 rehype 插件（Generator）

**Files:**
- Create: `src/utils/rehype-guide.ts`

- [ ] **Step 1: 写插件 `src/utils/rehype-guide.ts`**

```ts
import { visit } from 'unist-util-visit';
import type { Root, Element, Node } from 'hast';

function textOf(node: Node): string {
  if (node.type === 'text') return (node as { value: string }).value;
  const children = (node as { children?: Node[] }).children;
  if (children) return children.map(textOf).join('');
  return '';
}

export function rehypeGuide() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'blockquote') return;
      if (textOf(node).trim().startsWith('你可以这样')) {
        const cls = (node.properties?.className as string[] | undefined) ?? [];
        node.properties = { ...node.properties, className: [...cls, 'guide'] };
      }
    });
  };
}
```

- [ ] **Step 2: 验证类型**

```bash
npm run check
```

Expected: 通过。

- [ ] **Step 3: Commit**

```bash
git add src/utils/rehype-guide.ts
git commit -m "feat(generator): rehype plugin to mark guide blockquotes"
```

---

## Task 6: 全局样式 + Layout 组件

**Files:**
- Create: `src/styles/global.css`, `src/components/Layout.astro`

- [ ] **Step 1: 写 `src/styles/global.css`**

```css
:root {
  --bg: #0e0e10;
  --panel: #161618;
  --card: #1b1b1e;
  --line: #2a2a2f;
  --ink: #e7e7ea;
  --sub: #8a8a92;
  --faint: #5e5e66;
  --accent: #c4b39a;
  --accent-bg: #181410;
  --accent-dim: #3a342b;
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: "PingFang SC", "Segoe UI", system-ui, -apple-system, sans-serif;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

a { color: inherit; text-decoration: none; }

.container {
  max-width: 880px;
  margin: 0 auto;
  padding: 32px 20px 80px;
}

.label {
  font-size: 11px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--accent);
}

.subtitle { color: var(--sub); font-size: 14px; }

/* 引导块 */
blockquote.guide {
  margin: 18px 0;
  padding: 12px 16px;
  border-left: 2px solid var(--accent);
  background: var(--accent-bg);
  border-radius: 0 8px 8px 0;
  color: var(--ink);
}
blockquote.guide p { margin: 0; }

/* 移动端 tab bar（默认隐藏，移动端显示） */
.tabbar {
  display: none;
  position: fixed;
  bottom: 0; left: 0; right: 0;
  background: #101012;
  border-top: 1px solid var(--line);
  padding: 8px 0 12px;
}
.tabbar .row { display: flex; justify-content: space-around; max-width: 480px; margin: 0 auto; }
.tabbar .tb { font-size: 11px; color: var(--faint); text-align: center; }
.tabbar .tb.on { color: var(--accent); }

@media (max-width: 640px) {
  .tabbar { display: block; }
  .container { padding-bottom: 96px; }
}
```

- [ ] **Step 2: 写 `src/components/Layout.astro`**

```astro
---
import '../styles/global.css';
interface Props { title: string; active?: 'home' | 'tag' | 'about'; }
const { title, active = 'home' } = Astro.props;
---
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{title} · 与我交流</title>
</head>
<body>
  <div class="container">
    <slot />
  </div>
  <nav class="tabbar">
    <div class="row">
      <a class={`tb ${active === 'home' ? 'on' : ''}`} href="/">首页</a>
      <a class={`tb ${active === 'tag' ? 'on' : ''}`} href="/tag/冲突">标签</a>
      <a class={`tb ${active === 'about' ? 'on' : ''}`} href="/about">关于</a>
    </div>
  </nav>
</body>
</html>
```

- [ ] **Step 3: Commit**

```bash
git add src/styles/global.css src/components/Layout.astro
git commit -m "feat(ui): global dark theme and layout with mobile tabbar"
```

---

## Task 7: Card + CardGrid 组件

**Files:**
- Create: `src/components/Card.astro`, `src/components/CardGrid.astro`

- [ ] **Step 1: 写 `src/components/Card.astro`**

```astro
---
import type { Card } from '../utils/cards';
interface Props { card: Card; }
const { card } = Astro.props;
const href = `/card/${card.data.slug}`;
---
<a class="card" href={href}>
  <div class="ct">{card.data.title}</div>
  <div class="cd">{card.data.summary}</div>
  {card.data.tags.map((t) => <span class="chip">{t}</span>)}
</a>

<style>
.card {
  display: block;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 12px 14px;
  transition: border-color .15s;
}
.card:hover { border-color: var(--accent); }
.ct { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
.cd { font-size: 12px; color: var(--sub); line-height: 1.5; }
.chip {
  display: inline-block; font-size: 10px; color: var(--faint);
  border: 1px solid var(--line); border-radius: 20px; padding: 1px 7px;
  margin-top: 8px; margin-right: 4px;
}
</style>
```

- [ ] **Step 2: 写 `src/components/CardGrid.astro`**

```astro
---
import Card from './Card.astro';
import type { Card as CardT } from '../utils/cards';
interface Props { cards: CardT[]; }
const { cards } = Astro.props;
---
<div class="grid">
  {cards.map((c) => <Card card={c} />)}
</div>

<style>
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 640px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Card.astro src/components/CardGrid.astro
git commit -m "feat(ui): card and cardgrid components"
```

---

## Task 8: TagBar 组件

**Files:**
- Create: `src/components/TagBar.astro`

- [ ] **Step 1: 写 `src/components/TagBar.astro`**

```astro
---
interface Props { tags: string[]; current?: string; }
const { tags, current } = Astro.props;
---
<div class="tagbar">
  {tags.map((t) => (
    <a class={`tag ${t === current ? 'on' : ''}`} href={`/tag/${t}`}>{t}</a>
  ))}
</div>

<style>
.tagbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
.tag { font-size: 11px; color: var(--faint); border: 1px solid var(--line); border-radius: 20px; padding: 3px 9px; }
.tag.on { color: var(--accent); border-color: var(--accent); background: var(--accent-bg); }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TagBar.astro
git commit -m "feat(ui): tagbar component"
```

---

## Task 9: 首页

**Files:**
- Create: `src/pages/index.astro`

- [ ] **Step 1: 写 `src/pages/index.astro`**

```astro
---
import Layout from '../components/Layout.astro';
import CardGrid from '../components/CardGrid.astro';
import { getAllCards, getGroups, fetchCardsByGroup } from '../utils/cards';

const groups = getGroups();
const all = await getAllCards();
const grouped = groups.map((g) => ({ group: g, cards: fetchCardsByGroup.call(null, g.id) }));
// 注意：fetchCardsByGroup 是 async；上面写法错误。改为：
const groupedAsync = await Promise.all(
  groups.map(async (g) => ({ group: g, cards: await fetchCardsByGroup(g.id) }))
);
---
<Layout title="与我交流" active="home">
  <header style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:8px">
    <div>
      <h1 style="margin:0;font-size:22px">与我交流</h1>
      <p class="subtitle" style="margin:4px 0 0">给想走近我的人</p>
    </div>
  </header>
  <div style="height:30px;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;padding:0 10px;color:var(--faint);font-size:12px;margin:14px 0 18px">
    搜索词条…
  </div>
  {groupedAsync.map(({ group, cards }) => cards.length > 0 && (
    <section>
      <div class="label" style="margin:18px 0 10px">{group.title}</div>
      <CardGrid cards={cards} />
    </section>
  ))}
</Layout>
```

> 注：frontmatter 里第一处 `grouped` 是误写，实际用 `groupedAsync`。清理时只保留：

```astro
---
import Layout from '../components/Layout.astro';
import CardGrid from '../components/CardGrid.astro';
import { getGroups, fetchCardsByGroup } from '../utils/cards';

const groups = getGroups();
const grouped = await Promise.all(
  groups.map(async (g) => ({ group: g, cards: await fetchCardsByGroup(g.id) }))
);
---
<Layout title="与我交流" active="home">
  <header style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:8px">
    <div>
      <h1 style="margin:0;font-size:22px">与我交流</h1>
      <p class="subtitle" style="margin:4px 0 0">给想走近我的人</p>
    </div>
  </header>
  <div style="height:30px;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;padding:0 10px;color:var(--faint);font-size:12px;margin:14px 0 18px">
    搜索词条…
  </div>
  {grouped.map(({ group, cards }) => cards.length > 0 && (
    <section>
      <div class="label" style="margin:18px 0 10px">{group.title}</div>
      <CardGrid cards={cards} />
    </section>
  ))}
</Layout>
```

- [ ] **Step 2: 启动 dev 验证**

```bash
npm run dev
```

打开 http://localhost:4321/，确认：标题区、搜索框、4 个分组、卡片网格出现，只有 about-me/talk/trouble 有卡片（boundaries 为空不显示）。

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(page): home page with grouped cards"
```

---

## Task 10: 详情页

**Files:**
- Create: `src/pages/card/[slug].astro`

- [ ] **Step 1: 写 `src/pages/card/[slug].astro`**

```astro
---
import Layout from '../../components/Layout.astro';
import Card from '../../components/Card.astro';
import { getAllCards, fetchRelated } from '../../utils/cards';

export async function getStaticPaths() {
  const cards = await getAllCards();
  return cards.map((c) => ({ params: { slug: c.data.slug }, props: { card: c } }));
}
const { card } = Astro.props;
const related = await fetchRelated(card);
const { Content } = await card.render();
---
<Layout title={card.data.title} active="home">
  <a href="/" style="font-size:12px;color:var(--sub);display:inline-block;margin-bottom:14px">← 全部词条</a>
  <h1 style="margin:0 0 8px;font-size:22px">{card.data.title}</h1>
  <div style="display:flex;gap:6px;margin-bottom:18px">
    {card.data.tags.map((t) => <span class="label" style="border:1px solid var(--accent-dim);border-radius:20px;padding:2px 8px;font-size:10px">{t}</span>)}
  </div>
  <article style="font-size:15px">
    <Content />
  </article>
  {related.length > 0 && (
    <section style="margin-top:24px;border-top:1px solid var(--line);padding-top:14px">
      <div class="label" style="margin-bottom:10px">相关词条</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        {related.map((c) => <Card card={c} />)}
      </div>
    </section>
  )}
</Layout>
```

- [ ] **Step 2: dev 验证**

访问 http://localhost:4321/card/when-i-go-quiet，确认：标题、标签、正文、引导块（暖色边）、相关词条出现。

- [ ] **Step 3: 验证引导块 class 注入**

浏览器检查「你可以这样」那段 blockquote，确认 class 含 `guide`，渲染为暖色边块。

- [ ] **Step 4: Commit**

```bash
git add src/pages/card/[slug].astro
git commit -m "feat(page): card detail page with guide block and related"
```

---

## Task 11: 标签筛选页

**Files:**
- Create: `src/pages/tag/[tag].astro`

- [ ] **Step 1: 写 `src/pages/tag/[tag].astro`**

```astro
---
import Layout from '../../components/Layout.astro';
import CardGrid from '../../components/CardGrid.astro';
import TagBar from '../../components/TagBar.astro';
import { fetchAllTags, fetchCardsByTag } from '../../utils/cards';

export async function getStaticPaths() {
  const tags = await fetchAllTags();
  return tags.map((t) => ({ params: { tag: t }, props: { tag: t } }));
}
const { tag } = Astro.props;
const tags = await fetchAllTags();
const cards = await fetchCardsByTag(tag);
---
<Layout title={`标签：${tag}`} active="tag">
  <a href="/" style="font-size:12px;color:var(--sub);display:inline-block;margin-bottom:14px">← 全部词条</a>
  <h1 style="margin:0;font-size:20px">标签：{tag}</h1>
  <p class="subtitle" style="margin:4px 0 0">{cards.length} 个词条</p>
  <div style="margin-top:18px">
    <TagBar tags={tags} current={tag} />
  </div>
  <CardGrid cards={cards} />
</Layout>
```

- [ ] **Step 2: dev 验证**

访问 http://localhost:4321/tag/冲突，确认：4 个词条（when-i-go-quiet、we-had-a-conflict）、标签条可切换、计数显示。

- [ ] **Step 3: Commit**

```bash
git add src/pages/tag/[tag].astro
git commit -m "feat(page): tag filter page"
```

---

## Task 12: 关于页

**Files:**
- Create: `src/pages/about.astro`

- [ ] **Step 1: 写 `src/pages/about.astro`**

```astro
---
import Layout from '../components/Layout.astro';
---
<Layout title="关于" active="about">
  <h1 style="margin:0 0 12px;font-size:22px">关于这个手册</h1>
  <p style="color:var(--sub);font-size:15px;line-height:1.7">
    这是一份给「想接近我的人」看的手册。我不是不好交流，只是在遇到问题时不太擅长用语言即时表达——那些「说不清、但心里有」的东西，我提前写在这里。
  </p>
  <p style="color:var(--sub);font-size:15px;line-height:1.7">
    怎么用：按主题分组浏览，或点标签找你关心的情境。每张卡片里如果有「你可以这样」的块，那是给你的具体建议。
  </p>
  <p style="color:var(--sub);font-size:15px;line-height:1.7">
    它不是定论，是我此刻对自己的理解。会随着我变。
  </p>
</Layout>
```

- [ ] **Step 2: dev 验证**

访问 http://localhost:4321/about，确认三段文字、移动端底部「关于」高亮。

- [ ] **Step 3: Commit**

```bash
git add src/pages/about.astro
git commit -m "feat(page): about page"
```

---

## Task 13: 响应式与移动端验证

**Files:**
- 无（验证现有实现）

- [ ] **Step 1: 构建生产版本**

```bash
npm run build
```

Expected: 构建成功，生成 `dist/`，含首页/详情/标签/关于静态页。

- [ ] **Step 2: 类型检查**

```bash
npm run check
```

Expected: 通过，无类型错误。

- [ ] **Step 3: 预览并验证移动端**

```bash
npm run preview
```

用浏览器开发者工具切到移动端视口（375px），确认：
- 首页卡片单列
- 底部 tab bar 出现（首页/标签/关于）
- 详情页正文可读、引导块样式正常
- 无横向滚动溢出

- [ ] **Step 4: Commit（若验证后有微调，一并提交）**

```bash
git add -A
git commit -m "chore: responsive verification pass" --allow-empty
```

---

## Task 14: Vercel 部署

**Files:**
- Create: `vercel.json`（可选）

- [ ] **Step 1: 写 `vercel.json`（指定 framework 与输出）**

```json
{
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

- [ ] **Step 2: 推送代码到 GitHub**

（在 GitHub 新建仓库后）
```bash
git remote add origin <your-repo-url>
git push -u origin main
```

- [ ] **Step 3: Vercel 导入**

在 Vercel 控制台 New Project → 选刚才的仓库 → Framework Preset 自动识别 Astro → Deploy。部署成功后拿到生产域名。

- [ ] **Step 4: 更新 `astro.config.mjs` 的 `site`**

把 `site` 改为 Vercel 给的正式域名，重新部署。

- [ ] **Step 5: Commit**

```bash
git add vercel.json astro.config.mjs
git commit -m "chore(deploy): vercel config and site url"
git push
```

---

## Self-Review

**1. Spec coverage（对照规格 11 节）：**
- 形态 B 词条卡片库 → Task 9 首页分组卡片 ✓
- 纯展示型 → 无编辑后台，全程静态 ✓
- 内容合约 frontmatter → Task 2 schema ✓
- 正文 + 引导块 → Task 5 rehype + Task 10 渲染 ✓
- 分组/标签/相关词条 → Task 4 纯函数 ✓
- 4 个页面 → Task 9/10/11/12 ✓
- 暗色调性 → Task 6 ✓
- 移动端 tab bar → Task 6 Layout + Task 13 验证 ✓
- Foundation 体系映射 → config.ts(Contract) / groups.json(Contract) / .md(Asset) / rehype+build(Generator) / components(Implementation) ✓
- Vercel → Task 14 ✓
- 搜索不进 MVP → 首页仅 UI 占位（Task 9）✓

**2. Placeholder scan：** 无 TBD/TODO；每步含真实代码与命令。

**3. Type consistency：** `Card` 类型贯穿 Task 4→7→9→10；纯函数名 `filterByGroup/filterByTag/findBySlug/computeRelated/allTags/getGroups` 在测试与实现一致；页面调用 `fetch*` 包装一致。

**4. 已知小瑕疵：** Task 9 Step 1 内含一段示意「误写→修正」的说明，最终采用清理版（frontmatter 仅 `grouped`）。执行时直接用清理版，勿保留 `groupedAsync` 那段。

---

## Execution Handoff

计划已保存到 `docs/superpowers/plans/2026-08-21-communication-handbook.md`。两种执行方式：

**1. Subagent-Driven（推荐）** —— 我每个 task 派一个新 subagent 执行，任务间我 review，迭代快、上下文干净。

**2. Inline Execution** —— 在当前会话里用 executing-plans 批量执行，带检查点 review。

你选哪种？
