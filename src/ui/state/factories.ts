import type { ExtractedNode } from '@shared/messages';
import type { DslNode, DslType } from '@shared/dsl';
import { INTERNAL_FIGMA_ID, INTERNAL_ID } from '@shared/dsl';

let counter = 0;
export function newId(): string {
  counter += 1;
  return `n_${Date.now().toString(36)}_${counter}`;
}

/** Create an empty container node of the given type. */
export function createNode(type: DslType, name?: string): DslNode {
  return {
    type,
    ...(name ? { name } : {}),
    [INTERNAL_ID]: newId(),
  } as DslNode;
}

/** Build a DSL node from a Figma extraction payload. */
export function fromExtracted(ext: ExtractedNode, overrideType?: DslType): DslNode {
  const type = (overrideType ?? ext.suggestedType) as DslType;
  const node: DslNode = {
    type,
    name: ext.figmaNodeName || undefined,
    ...(ext.layout ? { layout: { ...ext.layout } } : {}),
    ...ext.props,
    [INTERNAL_ID]: newId(),
    [INTERNAL_FIGMA_ID]: ext.figmaNodeId,
  };
  return node;
}

/** Default empty Page root. */
export function createEmptyPage(): DslNode {
  return {
    type: 'Page',
    layout: { direction: 'vertical', padding: 12 },
    children: [],
    [INTERNAL_ID]: newId(),
  } as DslNode;
}
