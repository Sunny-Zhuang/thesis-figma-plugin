import type { DslNode, Layout } from '@shared/dsl';
import { INTERNAL_FIGMA_ID, INTERNAL_ID } from '@shared/dsl';

interface Props {
  node: DslNode;
  onChange: (next: DslNode) => void;
}

const HIDDEN_KEYS = new Set([INTERNAL_ID, INTERNAL_FIGMA_ID, 'children', 'type', 'name', 'layout']);

/** Known layout keys we render with dedicated controls. Everything else falls into "其它". */
const KNOWN_LAYOUT_KEYS = [
  'direction',
  'align',
  'padding',
  'gap',
  'gapTop',
  'gapRight',
  'gapBottom',
  'gapLeft',
  'radius',
  'wholeScreen',
  'testid',
] as const;

/** Parse a string back to number when it looks numeric, else keep as string. */
function coerce(value: string): unknown {
  if (value === '') return undefined;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function NodeInspector({ node, onChange }: Props) {
  const setField = (key: string, value: unknown) => {
    const next = { ...node } as Record<string, unknown>;
    if (value === '' || value === undefined) delete next[key];
    else next[key] = value;
    onChange(next as DslNode);
  };

  const setLayoutField = (key: string, value: unknown) => {
    const layout = { ...(node.layout ?? {}) } as Record<string, unknown>;
    if (value === '' || value === undefined) delete layout[key];
    else layout[key] = value;
    const next = { ...node } as Record<string, unknown>;
    if (Object.keys(layout).length === 0) delete next.layout;
    else next.layout = layout as Layout;
    onChange(next as DslNode);
  };

  const layout = (node.layout ?? {}) as Record<string, unknown>;
  const extraLayoutEntries = Object.entries(layout).filter(
    ([k]) => !KNOWN_LAYOUT_KEYS.includes(k as (typeof KNOWN_LAYOUT_KEYS)[number])
  );
  const extraEntries = Object.entries(node).filter(([k]) => !HIDDEN_KEYS.has(k));

  return (
    <div>
      <div className="section-title">基础</div>
      <div className="kv">
        <label>type</label>
        <input value={node.type} onChange={(e) => setField('type', e.target.value)} />
        <span />
        <label>name</label>
        <input value={node.name ?? ''} onChange={(e) => setField('name', e.target.value)} />
        <span />
      </div>

      <div className="section-title">layout</div>
      <div className="kv">
        <label>direction</label>
        <select
          value={(layout.direction as string) ?? ''}
          onChange={(e) => setLayoutField('direction', e.target.value || undefined)}
        >
          <option value="">—</option>
          <option value="vertical">vertical</option>
          <option value="horizontal">horizontal</option>
        </select>
        <span />

        <label>align</label>
        <select
          value={(layout.align as string) ?? ''}
          onChange={(e) => setLayoutField('align', e.target.value || undefined)}
        >
          <option value="">—</option>
          <option value="start">start</option>
          <option value="center">center</option>
          <option value="end">end</option>
          <option value="space-between">space-between</option>
        </select>
        <span />

        <label>padding</label>
        <input
          placeholder='12  /  "12 6"  /  "12 6 12 6"'
          value={layout.padding == null ? '' : String(layout.padding)}
          onChange={(e) => setLayoutField('padding', coerce(e.target.value))}
        />
        <span />

        <label>gap</label>
        <input
          type="number"
          value={(layout.gap as number) ?? ''}
          onChange={(e) =>
            setLayoutField('gap', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>gapTop</label>
        <input
          type="number"
          value={(layout.gapTop as number) ?? ''}
          onChange={(e) =>
            setLayoutField('gapTop', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>gapRight</label>
        <input
          type="number"
          value={(layout.gapRight as number) ?? ''}
          onChange={(e) =>
            setLayoutField('gapRight', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>gapBottom</label>
        <input
          type="number"
          value={(layout.gapBottom as number) ?? ''}
          onChange={(e) =>
            setLayoutField('gapBottom', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>gapLeft</label>
        <input
          type="number"
          value={(layout.gapLeft as number) ?? ''}
          onChange={(e) =>
            setLayoutField('gapLeft', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>radius</label>
        <input
          type="number"
          value={(layout.radius as number) ?? ''}
          onChange={(e) =>
            setLayoutField('radius', e.target.value === '' ? undefined : Number(e.target.value))
          }
        />
        <span />

        <label>wholeScreen</label>
        <input
          placeholder='"100%" 等'
          value={(layout.wholeScreen as string) ?? ''}
          onChange={(e) => setLayoutField('wholeScreen', e.target.value)}
        />
        <span />

        <label>testid</label>
        <input
          value={(layout.testid as string) ?? ''}
          onChange={(e) => setLayoutField('testid', e.target.value)}
        />
        <span />

        {extraLayoutEntries.map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <label>{k}</label>
            <input
              value={typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')}
              onChange={(e) => setLayoutField(k, coerce(e.target.value))}
            />
            <button className="danger" onClick={() => setLayoutField(k, undefined)} title="删除">
              ✕
            </button>
          </div>
        ))}
      </div>
      <AddPropRow placeholder="layout key" onAdd={(k, v) => setLayoutField(k, coerce(v))} />

      <div className="section-title">其它属性</div>
      {extraEntries.length === 0 ? (
        <div className="empty" style={{ padding: 6 }}>暂无</div>
      ) : (
        extraEntries.map(([k, v]) => (
          <div className="kv" key={k}>
            <label>{k}</label>
            <input
              value={typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')}
              onChange={(e) => setField(k, coerce(e.target.value))}
            />
            <button className="danger" onClick={() => setField(k, undefined)} title="删除">
              ✕
            </button>
          </div>
        ))
      )}
      <AddPropRow placeholder="prop key" onAdd={(k, v) => setField(k, coerce(v))} />
    </div>
  );
}

function AddPropRow({
  placeholder,
  onAdd,
}: {
  placeholder: string;
  onAdd: (k: string, v: string) => void;
}) {
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const k = String(fd.get('k') ?? '').trim();
        const v = String(fd.get('v') ?? '');
        if (k) {
          onAdd(k, v);
          form.reset();
        }
      }}
    >
      <input name="k" placeholder={placeholder} />
      <input name="v" placeholder="value" />
      <button type="submit">+</button>
    </form>
  );
}