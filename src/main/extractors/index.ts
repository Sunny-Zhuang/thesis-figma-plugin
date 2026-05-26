import type { ExtractedNode } from '@shared/messages';
import { extractContainer } from './container';
import { extractText } from './text';
import { extractImage, isImageLike } from './image';

/** Single dispatch point: turn one Figma SceneNode into a serializable ExtractedNode. */
export function extractNode(node: SceneNode): ExtractedNode | null {
  if (node.type === 'TEXT') {
    return extractText(node);
  }
  if (
    node.type === 'FRAME' ||
    node.type === 'GROUP' ||
    node.type === 'INSTANCE' ||
    node.type === 'COMPONENT'
  ) {
    // If a frame is being used purely as an image holder, prefer Image.
    if (node.type !== 'GROUP' && isImageLike(node) && !('children' in node && node.children.length > 0)) {
      return extractImage(node);
    }
    return extractContainer(node);
  }
  if (
    node.type === 'RECTANGLE' ||
    node.type === 'ELLIPSE' ||
    node.type === 'VECTOR' ||
    node.type === 'POLYGON' ||
    node.type === 'STAR'
  ) {
    if (isImageLike(node)) return extractImage(node);
    // Generic shape — surface as Image-ish leaf with no hash, user can edit type.
    return extractImage(node);
  }
  return null;
}
