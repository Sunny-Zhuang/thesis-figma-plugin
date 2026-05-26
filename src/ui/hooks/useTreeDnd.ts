import { useCallback, useState } from 'react';
import type { DslNode } from '@shared/dsl';
import { isContainerNode } from '@shared/dsl';
import { findParentOf, getId, isAncestorOf } from '../state/treeOps';

const MIME = 'application/x-dsl-node-id';

export type DropPosition = 'before' | 'after' | 'inside';

export interface DropTarget {
  /** Target node id (the node the cursor is over). */
  targetId: string;
  position: DropPosition;
}

export interface DragApi {
  draggingId: string | null;
  dropTarget: DropTarget | null;
  /** Wire onto the draggable row. */
  bindDraggable: (id: string) => {
    draggable: true;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: () => void;
  };
  /** Wire onto the row that can be a drop target. */
  bindDropTarget: (id: string) => {
    onDragOver: (e: React.DragEvent) => void;
    onDragLeave: () => void;
    onDrop: (e: React.DragEvent) => void;
  };
}

interface Args {
  root: DslNode;
  /** Move callback executed on drop. */
  onMove: (sourceId: string, targetParentId: string, targetIndex: number) => void;
}

export function useTreeDnd({ root, onMove }: Args): DragApi {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  const bindDraggable: DragApi['bindDraggable'] = useCallback(
    (id) => ({
      draggable: true,
      onDragStart: (e) => {
        e.dataTransfer.setData(MIME, id);
        e.dataTransfer.effectAllowed = 'move';
        setDraggingId(id);
      },
      onDragEnd: () => {
        setDraggingId(null);
        setDropTarget(null);
      },
    }),
    []
  );

  const computePosition = useCallback(
    (e: React.DragEvent, targetId: string): DropPosition | null => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const offset = e.clientY - rect.top;
      const h = rect.height;

      const target = findInTree(root, targetId);
      const canDropInside = !!target && isContainerNode(target);

      // 3-zone split when target is a container, 2-zone otherwise.
      if (canDropInside) {
        if (offset < h * 0.25) return 'before';
        if (offset > h * 0.75) return 'after';
        return 'inside';
      }
      return offset < h * 0.5 ? 'before' : 'after';
    },
    [root]
  );

  const bindDropTarget: DragApi['bindDropTarget'] = useCallback(
    (id) => ({
      onDragOver: (e) => {
        if (!draggingId) return;
        if (id === draggingId) return;
        // Block dragging into own descendant.
        if (isAncestorOf(root, draggingId, id)) return;

        const pos = computePosition(e, id);
        if (!pos) return;

        // before/after on root makes no sense
        if (pos !== 'inside' && getId(root) === id) return;

        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDropTarget((cur) =>
          cur && cur.targetId === id && cur.position === pos ? cur : { targetId: id, position: pos }
        );
      },
      onDragLeave: () => {
        setDropTarget((cur) => (cur && cur.targetId === id ? null : cur));
      },
      onDrop: (e) => {
        e.preventDefault();
        const sourceId = e.dataTransfer.getData(MIME) || draggingId;
        if (!sourceId || sourceId === id) {
          setDraggingId(null);
          setDropTarget(null);
          return;
        }
        const pos = computePosition(e, id);
        if (!pos) {
          setDropTarget(null);
          return;
        }

        if (pos === 'inside') {
          const targetNode = findInTree(root, id);
          const len = Array.isArray(targetNode?.children) ? targetNode!.children!.length : 0;
          onMove(sourceId, id, len);
        } else {
          const parent = findParentOf(root, id);
          if (!parent) {
            setDropTarget(null);
            return;
          }
          const parentId = getId(parent);
          if (!parentId) return;
          const siblings = parent.children ?? [];
          const index = siblings.findIndex((c) => getId(c) === id);
          if (index < 0) return;
          onMove(sourceId, parentId, pos === 'before' ? index : index + 1);
        }
        setDraggingId(null);
        setDropTarget(null);
      },
    }),
    [draggingId, root, computePosition, onMove]
  );

  return { draggingId, dropTarget, bindDraggable, bindDropTarget };
}

function findInTree(root: DslNode, id: string): DslNode | null {
  if (getId(root) === id) return root;
  if (!Array.isArray(root.children)) return null;
  for (const c of root.children) {
    const hit = findInTree(c, id);
    if (hit) return hit;
  }
  return null;
}