import { useCallback, useMemo, useState } from 'react';
import type { DslNode, DslType } from '@shared/dsl';
import type { ExtractedNode } from '@shared/messages';
import { createEmptyPage, createNode, fromExtracted } from './factories';
import { appendChild, findById, getId, moveNode, removeById, updateById } from './treeOps';

export interface DslStore {
  root: DslNode;
  selectedId: string | null;
  selectedNode: DslNode | null;
  select: (id: string | null) => void;
  addChild: (parentId: string, type: DslType, name?: string) => void;
  addFromExtracted: (parentId: string, ext: ExtractedNode, overrideType?: DslType) => void;
  remove: (id: string) => void;
  update: (id: string, fn: (n: DslNode) => DslNode) => void;
  move: (sourceId: string, targetParentId: string, targetIndex: number) => void;
  reset: () => void;
}

export function useDslStore(): DslStore {
  const [root, setRoot] = useState<DslNode>(() => createEmptyPage());
  const [selectedId, setSelectedId] = useState<string | null>(() => getId(root) ?? null);

  const selectedNode = useMemo(
    () => (selectedId ? findById(root, selectedId) : null),
    [root, selectedId]
  );

  const addChild = useCallback((parentId: string, type: DslType, name?: string) => {
    const node = createNode(type, name);
    setRoot((r) => appendChild(r, parentId, node));
    setSelectedId(getId(node) ?? null);
  }, []);

  const addFromExtracted = useCallback(
    (parentId: string, ext: ExtractedNode, overrideType?: DslType) => {
      const node = fromExtracted(ext, overrideType);
      setRoot((r) => appendChild(r, parentId, node));
      setSelectedId(getId(node) ?? null);
    },
    []
  );

  const remove = useCallback(
    (id: string) => {
      setRoot((r) => removeById(r, id));
      setSelectedId((sel) => (sel === id ? null : sel));
    },
    []
  );

  const update = useCallback((id: string, fn: (n: DslNode) => DslNode) => {
    setRoot((r) => updateById(r, id, fn));
  }, []);

  const move = useCallback(
    (sourceId: string, targetParentId: string, targetIndex: number) => {
      setRoot((r) => moveNode(r, sourceId, targetParentId, targetIndex));
    },
    []
  );

  const reset = useCallback(() => {
    const fresh = createEmptyPage();
    setRoot(fresh);
    setSelectedId(getId(fresh) ?? null);
  }, []);

  return {
    root,
    selectedId,
    selectedNode,
    select: setSelectedId,
    addChild,
    addFromExtracted,
    remove,
    update,
    move,
    reset,
  };
}
