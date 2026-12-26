import React, { useState } from 'react';
import { FileText, ShieldCheck, CheckCircle2, HelpCircle, X } from 'lucide-react';

export default function EvidenceGraphVisualizer({ graphData }) {
  const [selectedNode, setSelectedNode] = useState(null);

  if (!graphData || !graphData.nodes || graphData.nodes.length === 0) {
    return (
      <div className="p-8 text-center text-stone-500 border border-dashed border-[#E7E4DC] bg-[#FAF9F6] rounded-2xl text-xs">
        No evidence graph generated for this investigation.
      </div>
    );
  }

  const { nodes = [], edges = [] } = graphData;

  const getNodeColor = (type) => {
    switch (type) {
      case 'Document':
        return 'bg-[#FAF9F6] text-[#141311] border-[#E7E4DC]';
      case 'Policy':
        return 'bg-amber-50/70 text-amber-950 border-amber-200';
      case 'Entity':
        return 'bg-emerald-50/70 text-emerald-950 border-emerald-200';
      case 'Claim':
        return 'bg-orange-50/70 text-orange-950 border-orange-200';
      default:
        return 'bg-[#FAF9F6] text-stone-800 border-[#E7E4DC]';
    }
  };

  const getEdgeBadge = (relation) => {
    switch (relation) {
      case 'SUPPORTS':
        return (
          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            SUPPORTS
          </span>
        );
      case 'CONTRADICTS':
        return (
          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
            CONTRADICTS
          </span>
        );
      case 'DERIVED_FROM':
        return (
          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
            DERIVED_FROM
          </span>
        );
      default:
        return (
          <span className="font-mono text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
            {relation}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 font-semibold mr-1">
          W3C PROV-O Entities:
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] text-[#141311] border border-[#E7E4DC] inline-flex items-center gap-1.5 font-medium">
          <FileText className="w-3.5 h-3.5 text-stone-600" /> Document
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 inline-flex items-center gap-1.5 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700" /> Policy Rule
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 inline-flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Fact Node
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-900 border border-orange-200 inline-flex items-center gap-1.5 font-medium">
          <HelpCircle className="w-3.5 h-3.5 text-orange-700" /> Claim / Evidence
        </span>
      </div>

      {/* Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {nodes.map((node) => (
          <button
            type="button"
            key={node.id}
            onClick={() => setSelectedNode(node)}
            className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
              selectedNode?.id === node.id
                ? 'ring-2 ring-emerald-500/35 bg-emerald-50/70 border-emerald-400 shadow-xs'
                : `${getNodeColor(node.type)} hover:shadow-xs`
            }`}
          >
            <div className="flex items-center justify-between mb-1.5 font-mono text-[10px]">
              <span className="uppercase tracking-wider font-bold opacity-80">{node.type}</span>
              <span className="text-stone-500">ID: {node.id}</span>
            </div>
            <div className="font-semibold text-xs sm:text-sm text-[#141311] line-clamp-2">
              {node.label}
            </div>
            {node.properties?.severity && (
              <div className="mt-2 font-mono text-[10px] font-bold text-amber-700 uppercase">
                Severity: {node.properties.severity}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Provenance Edges Matrix */}
      <div className="rounded-2xl border border-[#E7E4DC] bg-white overflow-hidden">
        <div className="px-4 py-3 bg-[#FAF9F6] border-b border-[#E7E4DC] font-semibold text-xs text-[#141311] flex items-center justify-between">
          <span>Provenance Edges &amp; Semantic Relationships ({edges.length})</span>
          <span className="font-mono text-[10px] text-stone-500 uppercase">Lineage Matrix</span>
        </div>
        <div className="divide-y divide-[#E7E4DC] max-h-64 overflow-y-auto">
          {edges.map((edge) => {
            const sourceNode = nodes.find((n) => n.id === edge.source);
            const targetNode = nodes.find((n) => n.id === edge.target);

            return (
              <div key={edge.id} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-[#FAF9F6]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-stone-700 bg-[#FAF9F6] border border-[#E7E4DC] px-2 py-0.5 rounded truncate max-w-[160px]">
                    {sourceNode?.label || edge.source}
                  </span>
                  <span className="text-stone-400 font-mono">→</span>
                  <span className="font-mono text-stone-700 bg-[#FAF9F6] border border-[#E7E4DC] px-2 py-0.5 rounded truncate max-w-[160px]">
                    {targetNode?.label || edge.target}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {getEdgeBadge(edge.relation)}
                  {edge.properties?.details && (
                    <span className="text-[11px] text-rose-700 font-medium">{edge.properties.details}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Node Inspector */}
      {selectedNode && (
        <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 text-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-emerald-900 uppercase tracking-wider">
              Node Inspector: {selectedNode.label}
            </span>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="p-1 rounded-lg hover:bg-emerald-100 text-stone-500 hover:text-[#141311]"
              aria-label="Close node inspector"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <pre className="p-3 code-surface text-[11px] overflow-x-auto">
            {JSON.stringify(selectedNode.properties, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
