import { visit } from 'unist-util-visit';
import type { Root, Element, Node } from 'hast';

function textOf(node: Node): string {
  if (node.type === 'text') return (node as unknown as { value: string }).value;
  const children = (node as unknown as { children?: Node[] }).children;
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
