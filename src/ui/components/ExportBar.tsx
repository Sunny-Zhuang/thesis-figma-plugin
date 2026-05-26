import { useMemo } from 'react';
import type { DslNode } from '@shared/dsl';
import { toExport } from '@shared/dsl';

interface Props {
  root: DslNode;
}

export function ExportBar({ root }: Props) {
  const json = useMemo(() => JSON.stringify(toExport(root), null, 2), [root]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      // Fallback: select-and-copy
      const ta = document.createElement('textarea');
      ta.value = json;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  };

  const download = () => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dsl.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="row">
      <button onClick={copy}>复制 JSON</button>
      <button onClick={download}>下载</button>
    </div>
  );
}
