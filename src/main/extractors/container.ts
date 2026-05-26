import type { ExtractedNode } from '@shared/messages';
import { readLayout, readTestId } from './common';

/** Frame / Group / Instance — treat as containers with auto-layout info. */
export function extractContainer(node: FrameNode | GroupNode | ComponentNode | InstanceNode): ExtractedNode {
  const layout = readLayout(node) ?? {};
  const testid = readTestId(node);
  if (testid) layout.testid = testid;

  const props: Record<string, unknown> = {};
  if ('width' in node) props.width = Math.round(node.width);
  if ('height' in node) props.height = Math.round(node.height);

  const suggestedType =
    node.type === 'INSTANCE' || node.type === 'COMPONENT'
      ? 'Component'
      : node.type === 'GROUP'
        ? 'View'
        : 'View';

  console.log('[dsl-helper:main] extractContainer', {
    id: node.id,
    type: node.type,
    layoutMode: 'layoutMode' in node ? node.layoutMode : undefined,
    layout,
    props,
  });

  return {
    figmaNodeId: node.id,
    figmaNodeName: node.name,
    suggestedType,
    layout: Object.keys(layout).length > 0 ? layout : undefined,
    props,
  };
}
