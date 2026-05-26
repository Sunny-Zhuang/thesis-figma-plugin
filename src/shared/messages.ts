// Wire protocol between UI (iframe) and main (plugin sandbox).
// Keep messages serializable; never pass figma SceneNode objects across.

import type { Layout } from './dsl';

/** A snapshot of a Figma node we extracted on the main side. */
export interface ExtractedNode {
  figmaNodeId: string;
  figmaNodeName: string;
  /**
   * Suggested DSL `type` based on the figma node type.
   * UI can override before inserting.
   */
  suggestedType: string;
  layout?: Layout;
  /** Extra free-form props inferred (text, font-size, color, ...). */
  props: Record<string, unknown>;
}

// UI → main
export type UiToMain =
  | { type: 'ui/ready' }
  | { type: 'ui/request-selection' }
  | { type: 'ui/close' }
  | { type: 'ui/resize'; width: number; height: number };

// main → UI
export type MainToUi =
  | { type: 'main/selection-changed'; nodes: ExtractedNode[] }
  | { type: 'main/error'; message: string };

export const PROTOCOL_VERSION = 1;
