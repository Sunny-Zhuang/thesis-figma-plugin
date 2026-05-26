import { useState } from 'react';
import type { DslType } from '@shared/dsl';
import type { ExtractedNode } from '@shared/messages';

const DEFAULT_TYPES: DslType[] = [
  'Module',
  'Component',
  'View',
  'Text',
  'Image',
  'Icon',
  'Input',
  'Button',
];

interface Props {
  parentLabel: string;
  selection: ExtractedNode[];
  onAddEmpty: (type: DslType, name?: string) => void;
  onAddFromExtracted: (ext: ExtractedNode, overrideType?: DslType) => void;
  onRefreshSelection: () => void;
}

export function AddChildPanel({
  parentLabel,
  selection,
  onAddEmpty,
  onAddFromExtracted,
  onRefreshSelection,
}: Props) {
  const [type, setType] = useState<DslType>('Module');
  const [name, setName] = useState('');
  const [customType, setCustomType] = useState('');

  const effectiveType = (customType.trim() || type) as DslType;

  return (
    <div>
      <div className="section-title">添加到 {parentLabel}</div>
      <div className="kv">
        <label>类型</label>
        <select value={type} onChange={(e) => setType(e.target.value as DslType)}>
          {DEFAULT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <span />
        <label>自定义</label>
        <input
          placeholder="可选，覆盖上面"
          value={customType}
          onChange={(e) => setCustomType(e.target.value)}
        />
        <span />
        <label>name</label>
        <input
          placeholder="可选"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <span />
      </div>

      <div className="row">
        <button className="primary" onClick={() => onAddEmpty(effectiveType, name || undefined)}>
          + 空节点
        </button>
        <span className="spacer" />
        <button onClick={onRefreshSelection} title="重新读取 Figma 选择">
          ↻ 选择
        </button>
      </div>

      <div className="section-title">从 Figma 选择导入</div>
      {selection.length === 0 ? (
        <div className="empty">在 Figma 选中节点后会出现在这里</div>
      ) : (
        <div>
          {selection.map((s) => (
            <div key={s.figmaNodeId} className="row" style={{ marginBottom: 4 }}>
              <span className="badge">{s.suggestedType}</span>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.figmaNodeName}
              </span>
              <button
                onClick={() => onAddFromExtracted(s, effectiveType !== type ? effectiveType : undefined)}
              >
                导入
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
