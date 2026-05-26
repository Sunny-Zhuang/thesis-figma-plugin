import type { ExtractedNode } from '@shared/messages';
import { readTestId } from './common';

function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) =>
    Math.round(n * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function extractText(node: TextNode): ExtractedNode {
  const props: Record<string, unknown> = {
    text: node.characters,
  };

  if (typeof node.fontSize === 'number') {
    props['font-size'] = node.fontSize;
  }

  const fills = node.fills;
  if (Array.isArray(fills) && fills.length > 0) {
    const first = fills[0];
    if (first.type === 'SOLID' && first.visible !== false) {
      props.color = rgbToHex(first.color.r, first.color.g, first.color.b);
    }
  }

  const testid = readTestId(node);
  if (testid) props.testid = testid;

  return {
    figmaNodeId: node.id,
    figmaNodeName: node.name,
    suggestedType: 'Text',
    props,
  };
}
