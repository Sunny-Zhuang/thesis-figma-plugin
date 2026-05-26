import { useEffect, useState } from 'react';
import type { ExtractedNode } from '@shared/messages';
import { onMainMessage, postToMain } from '../services/bridge';

export function useFigmaSelection(): { nodes: ExtractedNode[]; refresh: () => void } {
  const [nodes, setNodes] = useState<ExtractedNode[]>([]);

  useEffect(() => {
    const off = onMainMessage((msg) => {
      if (msg.type === 'main/selection-changed') {
        setNodes(msg.nodes);
      }
    });
    postToMain({ type: 'ui/ready' });
    return off;
  }, []);

  const refresh = () => postToMain({ type: 'ui/request-selection' });
  return { nodes, refresh };
}
