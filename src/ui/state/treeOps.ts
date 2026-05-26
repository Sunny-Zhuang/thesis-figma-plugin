import type { DslNode } from '@shared/dsl';
import { INTERNAL_ID } from '@shared/dsl';

export function getId(node: DslNode): string | undefined {
  return (node as Record<string, unknown>)[INTERNAL_ID] as string | undefined;
}

export function findById(root: DslNode, id: string): DslNode | null {
  if (getId(root) === id) return root;
  const children = root.children;
  if (!Array.isArray(children)) return null;
  for (const c of children) {
    const hit = findById(c, id);
    if (hit) return hit;
  }
  return null;
}

/** Map a node tree, applying `fn` to the node with `id`. Returns a new tree. */
export function updateById(
  root: DslNode,
  id: string,
  fn: (node: DslNode) => DslNode
): DslNode {
  if (getId(root) === id) return fn(root);
  if (!Array.isArray(root.children)) return root;
  const nextChildren = root.children.map((c) => updateById(c, id, fn));
  if (nextChildren.every((c, i) => c === root.children![i])) return root;
  return { ...root, children: nextChildren };
}

/** Append a child to the node with `parentId`. */
export function appendChild(root: DslNode, parentId: string, child: DslNode): DslNode {
  return updateById(root, parentId, (node) => ({
    ...node,
    children: [...(node.children ?? []), child],
  }));
}

/** Remove the node with `id`. Returns root unchanged if it would remove the root itself. */
export function removeById(root: DslNode, id: string): DslNode {
  if (getId(root) === id) return root;
  if (!Array.isArray(root.children)) return root;
  const filtered: DslNode[] = [];
  let changed = false;
  for (const c of root.children) {
    if (getId(c) === id) {
      changed = true;
      continue;
    }
    const next = removeById(c, id);
    if (next !== c) changed = true;
    filtered.push(next);
  }
  if (!changed) return root;
  return { ...root, children: filtered };
}

/** Whether `maybeAncestorId` is an ancestor of (or equal to) the node with `id`. */
export function isAncestorOf(root: DslNode, maybeAncestorId: string, id: string): boolean {
  const ancestor = findById(root, maybeAncestorId);
  if (!ancestor) return false;
  return findById(ancestor, id) != null;
}

/** Insert `node` as the `index`-th child of `parentId`. */
export function insertChildAt(
  root: DslNode,
  parentId: string,
  index: number,
  node: DslNode
): DslNode {
  return updateById(root, parentId, (parent) => {
    const children = Array.isArray(parent.children) ? [...parent.children] : [];
    const clamped = Math.max(0, Math.min(index, children.length));
    children.splice(clamped, 0, node);
    return { ...parent, children };
  });
}

/**
 * Move the node with `sourceId` to be a child of `targetParentId` at `targetIndex`.
 * No-op if the move is invalid (source is root, target is inside source, etc).
 */
export function moveNode(
  root: DslNode,
  sourceId: string,
  targetParentId: string,
  targetIndex: number
): DslNode {
  if (getId(root) === sourceId) return root; // can't move root
  if (sourceId === targetParentId) return root;
  if (isAncestorOf(root, sourceId, targetParentId)) return root;

  const source = findById(root, sourceId);
  if (!source) return root;

  // If moving within the same parent, removing first shifts indices — compensate.
  const sourceParent = findParentOf(root, sourceId);
  let adjustedIndex = targetIndex;
  if (sourceParent && getId(sourceParent) === targetParentId) {
    const fromIndex = (sourceParent.children ?? []).findIndex((c) => getId(c) === sourceId);
    if (fromIndex >= 0 && fromIndex < targetIndex) adjustedIndex = targetIndex - 1;
  }

  const removed = removeById(root, sourceId);
  return insertChildAt(removed, targetParentId, adjustedIndex, source);
}

/** Find the parent node of `id`. Returns null for the root. */
export function findParentOf(root: DslNode, id: string): DslNode | null {
  if (!Array.isArray(root.children)) return null;
  for (const c of root.children) {
    if (getId(c) === id) return root;
    const hit = findParentOf(c, id);
    if (hit) return hit;
  }
  return null;
}
