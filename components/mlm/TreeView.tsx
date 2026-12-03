'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, UserCheck, UserX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useMlmTree } from '@/hooks/useMlmTree';
import type { MlmNodeDTO } from '@/types';

function TreeBranch({
  node,
  childrenMap,
  loadingNodes,
  loadChildren,
}: {
  node: MlmNodeDTO;
  childrenMap: Record<string, MlmNodeDTO[]>;
  loadingNodes: Record<string, boolean>;
  loadChildren: (id: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const children = childrenMap[node.id] || [];
  const isLoading = loadingNodes[node.id];

  const toggle = async () => {
    if (!expanded && !childrenMap[node.id]) {
      await loadChildren(node.id);
    }
    setExpanded(!expanded);
  };

  return (
    <div className="ml-4 border-l border-moringa-200 pl-4 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            disabled={node.directCount === 0}
            className="rounded p-1 hover:bg-muted disabled:opacity-30"
            aria-label="Expand downline"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
          <div>
            <p className="text-sm font-semibold">{node.name}</p>
            <p className="text-xs text-muted-foreground">
              {node.referralCode} • L{node.relativeLevel} • Directs: {node.directCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Badge variant="secondary">{node.rank}</Badge>
          <span className="font-medium">PV: {node.personalVolume}</span>
          <span className="font-medium">TV: {node.teamVolume}</span>
          {node.isActiveThisMonth ? (
            <span title="Active this month">
              <UserCheck className="h-4 w-4 text-moringa-700" />
            </span>
          ) : (
            <span title="Inactive this month">
              <UserX className="h-4 w-4 text-muted-foreground" />
            </span>
          )}
        </div>
      </div>

      {expanded && (
        <div>
          {isLoading ? (
            <p className="ml-6 py-2 text-xs text-muted-foreground">Loading partners...</p>
          ) : children.length === 0 ? (
            <p className="ml-6 py-2 text-xs text-muted-foreground">No downline partners.</p>
          ) : (
            children.map((child) => (
              <TreeBranch
                key={child.id}
                node={child}
                childrenMap={childrenMap}
                loadingNodes={loadingNodes}
                loadChildren={loadChildren}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function TreeView({ rootUserId, rootName, rootCode }: { rootUserId: string; rootName: string; rootCode: string }) {
  const { childrenMap, loadingNodes, loadChildren } = useMlmTree();

  useEffect(() => {
    if (rootUserId) {
      loadChildren(rootUserId);
    }
  }, [rootUserId, loadChildren]);

  const directChildren = childrenMap[rootUserId] || [];

  return (
    <div className="rounded-2xl border bg-cream-50 p-5">
      <div className="flex items-center justify-between rounded-xl bg-moringa-800 p-4 text-white">
        <div>
          <p className="text-sm font-bold">{rootName} (You)</p>
          <p className="text-xs text-moringa-200">Root Sponsor Code: {rootCode}</p>
        </div>
        <Badge className="bg-moringa-600 text-white">
          {directChildren.length} Direct Referrals
        </Badge>
      </div>

      <div className="mt-2">
        {loadingNodes[rootUserId] ? (
          <p className="p-4 text-sm text-muted-foreground">Loading direct referrals...</p>
        ) : directChildren.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">
            You have no referrals yet. Share your referral link to grow your network!
          </p>
        ) : (
          directChildren.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              childrenMap={childrenMap}
              loadingNodes={loadingNodes}
              loadChildren={loadChildren}
            />
          ))
        )}
      </div>
    </div>
  );
}
