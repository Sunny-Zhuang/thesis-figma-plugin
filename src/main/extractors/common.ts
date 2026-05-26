import type { Layout } from '@shared/dsl';

/** Pretty-print padding 4-tuple in the same shorthand as sample.json ("12", "12 6"). */
export function formatPadding(top: number, right: number, bottom: number, left: number): string | number {
  if (top === right && right === bottom && bottom === left) return top;
  if (top === bottom && left === right) return `${top} ${right}`;
  return `${top} ${right} ${bottom} ${left}`;
}

/** Read auto-layout related fields off any SceneNode that supports them. */
export function readLayout(node: SceneNode): Layout | undefined {
  const layout: Layout = {};
  let touched = false;

  if ('layoutMode' in node && node.layoutMode && node.layoutMode !== 'NONE') {
    layout.direction = node.layoutMode === 'VERTICAL' ? 'vertical' : 'horizontal';
    touched = true;
  }

  if (
    'paddingTop' in node &&
    'paddingRight' in node &&
    'paddingBottom' in node &&
    'paddingLeft' in node
  ) {
    const pt = node.paddingTop ?? 0;
    const pr = node.paddingRight ?? 0;
    const pb = node.paddingBottom ?? 0;
    const pl = node.paddingLeft ?? 0;
    if (pt || pr || pb || pl) {
      layout.padding = formatPadding(pt, pr, pb, pl);
      touched = true;
    }
  }

  if ('itemSpacing' in node && typeof node.itemSpacing === 'number' && node.itemSpacing > 0) {
    layout.gap = node.itemSpacing;
    touched = true;
  }

  if (
    'primaryAxisAlignItems' in node &&
    node.primaryAxisAlignItems &&
    node.primaryAxisAlignItems !== 'MIN'
  ) {
    layout.align =
      node.primaryAxisAlignItems === 'CENTER'
        ? 'center'
        : node.primaryAxisAlignItems === 'MAX'
          ? 'end'
          : 'space-between';
    touched = true;
  }

  if ('cornerRadius' in node && typeof node.cornerRadius === 'number' && node.cornerRadius > 0) {
    layout.radius = node.cornerRadius;
    touched = true;
  }

  return touched ? layout : undefined;
}

/** Read a `testid` from plugin/shared data if present. */
export function readTestId(node: BaseNode): string | undefined {
  const candidates = ['testid', 'testId', 'data-testid'];
  for (const key of candidates) {
    const v = node.getPluginData(key) || node.getSharedPluginData('dsl', key);
    if (v) return v;
  }
  return undefined;
}
