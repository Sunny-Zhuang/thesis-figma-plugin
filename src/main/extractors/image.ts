import type { ExtractedNode } from '@shared/messages';
import { readTestId } from './common';

/** Detect "image-like" leaves: any node whose first fill is an IMAGE paint. */
export function isImageLike(node: SceneNode): boolean {
  if (!('fills' in node)) return false;
  const fills = node.fills;
  if (!Array.isArray(fills)) return false;
  return fills.some((f) => f.type === 'IMAGE' && f.visible !== false);
}

export function extractImage(node: SceneNode): ExtractedNode {
  const props: Record<string, unknown> = {};
  if ('fills' in node && Array.isArray(node.fills)) {
    const img = node.fills.find((f) => f.type === 'IMAGE');
    if (img && img.type === 'IMAGE' && img.imageHash) {
      props.imageHash = img.imageHash;
    }
  }
  if ('width' in node) props.width = Math.round(node.width);
  if ('height' in node) props.height = Math.round(node.height);

  const testid = readTestId(node);
  if (testid) props.testid = testid;

  return {
    figmaNodeId: node.id,
    figmaNodeName: node.name,
    suggestedType: 'Image',
    props,
  };
}
