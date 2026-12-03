'use client';

import { useCallback, useState } from 'react';
import type { MlmNodeDTO } from '@/types';

export function useMlmTree() {
  const [childrenMap, setChildrenMap] = useState<Record<string, MlmNodeDTO[]>>({});
  const [loadingNodes, setLoadingNodes] = useState<Record<string, boolean>>({});

  const loadChildren = useCallback(async (parentId: string) => {
    setLoadingNodes((prev) => ({ ...prev, [parentId]: true }));
    try {
      const res = await fetch(`/api/mlm/tree?parentId=${encodeURIComponent(parentId)}`, {
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setChildrenMap((prev) => ({
          ...prev,
          [parentId]: json.data?.children ?? [],
        }));
      }
    } finally {
      setLoadingNodes((prev) => ({ ...prev, [parentId]: false }));
    }
  }, []);

  return { childrenMap, loadingNodes, loadChildren };
}
