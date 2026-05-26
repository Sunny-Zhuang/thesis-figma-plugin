import type { DslNode } from '@shared/dsl';
import { isContainerNode } from '@shared/dsl';
import { getId } from '../state/treeOps';
import type { DragApi } from '../hooks/useTreeDnd';

interface Props {
  node: DslNode;
  selectedId: string | null;
  depth?: number;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  dnd: DragApi;
}

export function TreeNodeView({ node, selectedId, depth = 0, onSelect, onRemove, dnd }: Props) {
  const id = getId(node);
  const selected = id != null && id === selectedId;
  const children = Array.isArray(node.children) ? node.children : [];
  const canHaveChildren = isContainerNode(node);
  const isRoot = depth === 0;

  const drop = id ? dnd.bindDropTarget(id) : undefined;
  // Root cannot be dragged itself; everything else can.
  const drag = id && !isRoot ? dnd.bindDraggable(id) : undefined;

  const showBefore = id && dnd.dropTarget?.targetId === id && dnd.dropTarget.position === 'before';
  const showAfter = id && dnd.dropTarget?.targetId === id && dnd.dropTarget.position === 'after';
  const showInside = id && dnd.dropTarget?.targetId === id && dnd.dropTarget.position === 'inside';
  const isDragging = id && dnd.draggingId === id;

  return (
    <div className="tree-node">
      {showBefore ? <div className="tree-node__indicator" /> : null}
      <div
        className={
          'tree-node__row' +
          (selected ? ' selected' : '') +
          (showInside ? ' drop-inside' : '') +
          (isDragging ? ' dragging' : '')
        }
        onClick={() => id && onSelect(id)}
        {...(drag ?? {})}
        {...(drop ?? {})}
      >
        <span className="tree-node__caret">{canHaveChildren ? (children.length ? '▾' : '▸') : '·'}</span>
        <span className="tree-node__type">{node.type}</span>
        {node.name ? <span className="tree-node__name">— {node.name}</span> : null}
        <span className="tree-node__actions">
          {!isRoot && id ? (
            <button
              className="danger"
              title="Remove"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(id);
              }}
            >
              ✕
            </button>
          ) : null}
        </span>
      </div>
      {children.length > 0 ? (
        <div className="tree-node__children">
          {children.map((c, i) => (
            <TreeNodeView
              key={getId(c) ?? `${depth}-${i}`}
              node={c}
              selectedId={selectedId}
              depth={depth + 1}
              onSelect={onSelect}
              onRemove={onRemove}
              dnd={dnd}
            />
          ))}
        </div>
      ) : null}
      {showAfter ? <div className="tree-node__indicator" /> : null}
    </div>
  );
}