import type { UiToMain } from '@shared/messages';
import { broadcastSelection, postToUi } from './selection';

const DEFAULT_SIZE = { width: 420, height: 600 };

console.log('[dsl-helper:main] boot');
figma.showUI(__html__, { ...DEFAULT_SIZE, themeColors: true });

figma.on('selectionchange', () => {
  console.log('[dsl-helper:main] selectionchange', figma.currentPage.selection.map((n) => ({
    id: n.id,
    name: n.name,
    type: n.type,
  })));
  broadcastSelection();
});

figma.ui.onmessage = (msg: UiToMain) => {
  console.log('[dsl-helper:main] ui →', msg);
  try {
    switch (msg.type) {
      case 'ui/ready':
        broadcastSelection();
        return;
      case 'ui/request-selection':
        broadcastSelection();
        return;
      case 'ui/resize':
        figma.ui.resize(msg.width, msg.height);
        return;
      case 'ui/close':
        figma.closePlugin();
        return;
      default:
        return;
    }
  } catch (err) {
    console.error('[dsl-helper:main] handler error', err);
    postToUi({
      type: 'main/error',
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
