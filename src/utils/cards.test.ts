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
