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
