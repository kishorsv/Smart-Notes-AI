import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  Network, 
  Sparkles, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Layers, 
  ArrowRight, 
  BookOpen, 
  X,
  Star,
  Info
} from 'lucide-react';
import { Note, GraphNode, GraphLink, NoteCategory } from '../types';

interface KnowledgeGraphViewProps {
  notes: Note[];
  onSelectNote: (noteId: string) => void;
  onNavigate: (view: string) => void;
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  notes,
  onSelectNote,
  onNavigate,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [graphMode, setGraphMode] = useState<'network' | 'constellation'>('network');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Build Graph Nodes and Links from Notes
  const buildGraphData = () => {
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    const nodeMap = new Map<string, GraphNode>();

    // 1. Add Note nodes
    notes.forEach((note) => {
      const node: GraphNode = {
        id: note.id,
        name: note.title,
        category: note.category,
        val: 18,
        type: 'note',
        noteId: note.id,
        tags: note.tags,
        summary: note.analysis?.executiveSummary || note.content.slice(0, 100) + '...',
      };
      nodes.push(node);
      nodeMap.set(note.id, node);
    });

    // 2. Add Concept / Entity nodes
    const conceptSet = new Map<string, string[]>(); // conceptName -> noteIds
    notes.forEach((note) => {
      note.analysis?.entities?.forEach((ent) => {
        const key = ent.name;
        if (!conceptSet.has(key)) conceptSet.set(key, []);
        conceptSet.get(key)!.push(note.id);
      });
      note.tags?.forEach((t) => {
        const key = '#' + t.replace(/^#/, '');
        if (!conceptSet.has(key)) conceptSet.set(key, []);
        conceptSet.get(key)!.push(note.id);
      });
    });

    conceptSet.forEach((connectedNoteIds, conceptName) => {
      if (connectedNoteIds.length > 0) {
        const conceptId = 'concept-' + conceptName;
        const conceptNode: GraphNode = {
          id: conceptId,
          name: conceptName,
          category: 'Concept',
          val: 10 + Math.min(connectedNoteIds.length * 3, 12),
          type: conceptName.startsWith('#') ? 'tag' : 'concept',
          summary: `Connected across ${connectedNoteIds.length} notes.`,
        };
        nodes.push(conceptNode);

        connectedNoteIds.forEach((nId) => {
          links.push({
            source: nId,
            target: conceptId,
            relationship: 'references',
            strength: 0.8,
          });
        });
      }
    });

    // 3. Add direct note-to-note related links
    notes.forEach((note) => {
      note.relatedNoteIds?.forEach((relId) => {
        if (nodeMap.has(relId) && note.id < relId) {
          links.push({
            source: note.id,
            target: relId,
            relationship: 'semantic_link',
            strength: 1.2,
          });
        }
      });
    });

    return { nodes, links };
  };

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { nodes, links } = buildGraphData();

    // Category Color Mapping
    const categoryColors: Record<string, string> = {
      Study: '#D1FF00',
      Ideas: '#FF5C93',
      Work: '#60A5FA',
      Research: '#34D399',
      Projects: '#FBBF24',
      Personal: '#A78BFA',
      General: '#9CA3AF',
      Concept: '#D1FF00',
    };

    const g = svg.append('g');

    // Zoom and Pan
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(graphMode === 'constellation' ? 120 : 90))
      .force('charge', d3.forceManyBody().strength(graphMode === 'constellation' ? -220 : -160))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.val + 14));

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', graphMode === 'constellation' ? 'rgba(209, 255, 0, 0.25)' : 'rgba(255, 255, 255, 0.12)')
      .attr('stroke-width', (d) => d.strength ? d.strength * 1.5 : 1)
      .attr('stroke-dasharray', graphMode === 'constellation' ? '2,3' : 'none');

    // Drag behavior
    const drag = d3.drag<SVGGElement, GraphNode>()
      .on('start', (event, d: any) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d: any) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d: any) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    // Nodes
    const nodeGroup = g.append('g')
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(drag as any)
      .on('click', (event, d) => {
        setSelectedNode(d);
      })
      .style('cursor', 'pointer');

    // Outer glow aura
    nodeGroup.append('circle')
      .attr('r', (d) => d.val + 6)
      .attr('fill', (d) => categoryColors[d.category] || '#D1FF00')
      .attr('opacity', graphMode === 'constellation' ? 0.25 : 0.12)
      .attr('class', 'transition-all');

    // Core circle
    nodeGroup.append('circle')
      .attr('r', (d) => d.val)
      .attr('fill', (d) => categoryColors[d.category] || '#D1FF00')
      .attr('stroke', '#0A0A0B')
      .attr('stroke-width', (d) => d.type === 'note' ? 2 : 1);

    // Star icon inside note node in constellation mode
    if (graphMode === 'constellation') {
      nodeGroup.filter((d) => d.type === 'note')
        .append('circle')
        .attr('r', 3)
        .attr('fill', '#000000');
    }

    // Text labels
    nodeGroup.append('text')
      .text((d) => d.name.length > 20 ? d.name.slice(0, 18) + '...' : d.name)
      .attr('x', (d) => d.val + 6)
      .attr('y', 4)
      .attr('fill', '#EDEDED')
      .attr('font-size', (d) => d.type === 'note' ? '11px' : '9px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-weight', (d) => d.type === 'note' ? '700' : '500')
      .attr('pointer-events', 'none')
      .style('text-shadow', '0 2px 4px rgba(0,0,0,0.9)');

    // Tick handler
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodeGroup.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [notes, graphMode]);

  return (
    <div className="p-4 sm:p-6 h-[calc(100vh-4rem)] flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161618] border border-[#2A2A2C] p-4 rounded-2xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#2A2A2C] text-[#D1FF00]">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold uppercase tracking-tight text-[#EDEDED]">
              {graphMode === 'constellation' ? 'Neural Constellation Matrix' : 'Knowledge Graph Topology'}
            </h2>
            <p className="text-[10px] text-[#888888] font-mono uppercase tracking-widest">
              Mapping concepts, notes, and associative connections
            </p>
          </div>
        </div>

        {/* Mode Toggle & Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0A0A0B] border border-[#2A2A2C] rounded-xl p-0.5">
            <button
              onClick={() => setGraphMode('network')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase font-bold transition-colors ${
                graphMode === 'network' ? 'bg-[#D1FF00] text-black shadow-sm' : 'text-[#888888] hover:text-[#EDEDED]'
              }`}
            >
              Force Network
            </button>
            <button
              onClick={() => setGraphMode('constellation')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase font-bold flex items-center gap-1 transition-colors ${
                graphMode === 'constellation' ? 'bg-[#D1FF00] text-black shadow-sm' : 'text-[#888888] hover:text-[#EDEDED]'
              }`}
            >
              <Star className="w-3 h-3 text-black fill-black" />
              <span>Constellation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas & Inspector Drawer */}
      <div ref={containerRef} className="flex-1 relative rounded-3xl bg-[#0A0A0B] border border-[#2A2A2C] overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(#2A2A2C_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 bg-[#161618]/90 backdrop-blur-md border border-[#2A2A2C] p-3 rounded-2xl text-[10px] font-mono space-y-1.5 pointer-events-none hidden sm:block">
          <span className="text-[#888888] uppercase tracking-widest font-bold">Topology Legend</span>
          <div className="flex items-center gap-4 text-[#EDEDED]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D1FF00]" /> Study
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5C93]" /> Ideas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" /> Work
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" /> Research
            </span>
          </div>
        </div>

        {/* Node Detail Drawer */}
        {selectedNode && (
          <div className="absolute top-4 right-4 w-80 bg-[#161618]/95 backdrop-blur-md border border-[#2A2A2C] rounded-3xl p-5 shadow-2xl space-y-4 animate-in slide-in-from-right duration-200">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[9px] px-2 py-0.5 rounded-full font-mono uppercase bg-[#2A2A2C] text-[#D1FF00] font-bold">
                  {selectedNode.category}
                </span>
                <h3 className="text-sm font-bold uppercase tracking-tight text-[#EDEDED] mt-1.5 leading-snug">
                  {selectedNode.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 text-[#888888] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#888888] leading-relaxed">
              {selectedNode.summary}
            </p>

            {selectedNode.noteId && (
              <button
                onClick={() => {
                  onSelectNote(selectedNode.noteId!);
                  onNavigate('notes');
                }}
                className="w-full py-2.5 rounded-2xl bg-[#D1FF00] hover:bg-[#bce600] text-black text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-[#D1FF00]/10"
              >
                <span>Open Note in Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
