import type { ExtractedNode, MainToUi } from '@shared/messages';
import { extractNode } from './extractors';

export function postToUi(msg: MainToUi): void {
  console.log('[dsl-helper:main] → ui', msg);
  figma.ui.postMessage(msg);
}

export function buildSelectionPayload(): ExtractedNode[] {
  const sel = figma.currentPage.selection;
  const out: ExtractedNode[] = [];
  for (const node of sel) {
    const ext = extractNode(node);
    console.log('[dsl-helper:main] extract', { id: node.id, type: node.type, ok: !!ext, ext });
    if (ext) out.push(ext);
  }
  return out;
}

export function broadcastSelection(): void {
  postToUi({ type: 'main/selection-changed', nodes: buildSelectionPayload() });
}
