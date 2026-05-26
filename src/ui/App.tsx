import { useDslStore } from './state/useDslStore';
import { useFigmaSelection } from './hooks/useFigmaSelection';
import { useTreeDnd } from './hooks/useTreeDnd';
import { TreeNodeView } from './components/TreeNodeView';
import { AddChildPanel } from './components/AddChildPanel';
import { NodeInspector } from './components/NodeInspector';
import { ExportBar } from './components/ExportBar';
import { isContainerNode } from '@shared/dsl';
import { getId } from './state/treeOps';

export function App() {
  const store = useDslStore();
  const { nodes: selection, refresh } = useFigmaSelection();
  const dnd = useTreeDnd({ root: store.root, onMove: store.move });

  const selected = store.selectedNode;
  const selectedId = store.selectedId;
  const canAddChild = !!selected && isContainerNode(selected) && selectedId !== null;
  const parentLabel = selected ? `${selected.type}${selected.name ? ` "${selected.name}"` : ''}` : '—';

  return (
    <div className="app">
      <div className="app__header">
        <span className="app__title">DSL Helper</span>
        <button onClick={() => store.reset()} title="重置 DSL">重置</button>
        <ExportBar root={store.root} />
      </div>

      <div className="app__body">
        <div className="app__inspector">
          {!selected ? (
            <div className="empty">点击右侧树中的节点开始编辑</div>
          ) : (
            <>
              {canAddChild && selectedId ? (
                <AddChildPanel
                  parentLabel={parentLabel}
                  selection={selection}
                  onAddEmpty={(t, n) => store.addChild(selectedId, t, n)}
                  onAddFromExtracted={(ext, override) =>
                    store.addFromExtracted(selectedId, ext, override)
                  }
                  onRefreshSelection={refresh}
                />
              ) : null}

              <NodeInspector
                node={selected}
                onChange={(next) => {
                  const id = getId(selected);
                  if (id) store.update(id, () => next);
                }}
              />
            </>
          )}
        </div>

        <div className="app__tree">
          <TreeNodeView
            node={store.root}
            selectedId={store.selectedId}
            onSelect={store.select}
            onRemove={store.remove}
            dnd={dnd}
          />
        </div>
      </div>
    </div>
  );
}
