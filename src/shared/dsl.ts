// DSL data model — matches sample.json shape.
//
// Hierarchy:
//   Page           outermost
//     Module       feature/section block
//       Component  reusable shared component (treated as a sub-tree like Module)
//         View / Text / Image / Icon / Input / Button / ... (leaves or sub-containers)
//
// The `type` field is open-ended on purpose: built-in types are listed below,
// but users can introduce custom types (e.g. "Icon", "Input", "Button" are
// already in the sample, and more can be added without code changes).

export type BuiltinType =
  | 'Page'
  | 'Module'
  | 'Component'
  | 'View'
  | 'Text'
  | 'Image'
  | 'Icon'
  | 'Input'
  | 'Button';

export type DslType = BuiltinType | (string & {});

/** Container types are the ones we expect to host children in the tree UI. */
export const CONTAINER_TYPES: ReadonlySet<DslType> = new Set<DslType>([
  'Page',
  'Module',
  'Component',
  'View',
]);

/** padding can be a single number, a string ("12 6"), or a 4-tuple. */
export type Padding = number | string | { top: number; right: number; bottom: number; left: number };

export interface Layout {
  direction?: 'vertical' | 'horizontal';
  align?: 'start' | 'center' | 'end' | 'space-between';
  padding?: Padding;
  gap?: number;
  gapTop?: number;
  gapRight?: number;
  gapBottom?: number;
  gapLeft?: number;
  radius?: number;
  wholeScreen?: string;
  testid?: string;
  [extra: string]: unknown;
}

/**
 * A DSL node is intentionally loose — every node has `type` and may have
 * `name`, `layout`, `children`, plus any number of free-form props
 * (testid, text, color, font-size, placeholder, content, ...).
 */
export interface DslNode {
  type: DslType;
  name?: string;
  layout?: Layout;
  children?: DslNode[];
  // Free-form props live on the same object as in sample.json.
  [prop: string]: unknown;
}

/** Internal tree id we attach in the UI store; stripped on export. */
export const INTERNAL_ID = '__id';
/** Internal Figma node id we remember per node; stripped on export. */
export const INTERNAL_FIGMA_ID = '__figmaNodeId';

export const isContainerType = (type: DslType): boolean => CONTAINER_TYPES.has(type);

export const isContainerNode = (node: DslNode): boolean =>
  isContainerType(node.type) || Array.isArray(node.children);

/** Strip internal-only fields recursively so we can export clean JSON. */
export function toExport(node: DslNode): DslNode {
  const { [INTERNAL_ID]: _a, [INTERNAL_FIGMA_ID]: _b, children, ...rest } = node as Record<
    string,
    unknown
  > & DslNode;
  void _a;
  void _b;
  const out: DslNode = { ...(rest as DslNode) };
  if (Array.isArray(children) && children.length > 0) {
    out.children = children.map(toExport);
  }
  return out;
}
