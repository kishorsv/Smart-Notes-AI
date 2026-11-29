import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Calendar, 
  Briefcase, 
  BookOpen, 
  Users, 
  Cpu, 
  Sun, 
  Sparkles, 
  Layers, 
  Check, 
  ArrowRight, 
  Plus, 
  Trash2, 
  FileText, 
  LayoutTemplate,
  FileSpreadsheet,
  Eye,
  SlidersHorizontal
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { NoteTemplate, NoteCategory } from '../types';
import { 
  PREDEFINED_TEMPLATES, 
  getStoredCustomTemplates, 
  saveCustomTemplate, 
  deleteCustomTemplate, 
  processTemplatePlaceholders 
} from '../data/templatesData';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: NoteTemplate, mode: 'create-new' | 'apply-current') => void;
  hasActiveNote?: boolean;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  hasActiveNote = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customTemplates, setCustomTemplates] = useState<NoteTemplate[]>(() => getStoredCustomTemplates());
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(PREDEFINED_TEMPLATES[0].id);
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);

  // New Custom Template Form State
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCategory, setCustomCategory] = useState<NoteCategory>('General');
  const [customTags, setCustomTags] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [customDefaultTitle, setCustomDefaultTitle] = useState('');

  if (!isOpen) return null;

  const allTemplates: NoteTemplate[] = [...customTemplates, ...PREDEFINED_TEMPLATES];

  // Filtering
  const filteredTemplates = allTemplates.filter((tpl) => {
    const matchesCategory = 
      selectedCategory === 'All' 
        ? true 
        : selectedCategory === 'Custom' 
          ? tpl.isCustom 
          : tpl.category === selectedCategory;
          
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !q || 
      tpl.name.toLowerCase().includes(q) || 
      tpl.description.toLowerCase().includes(q) ||
      tpl.tags.some((t) => t.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const selectedTemplate = allTemplates.find((t) => t.id === selectedTemplateId) || filteredTemplates[0] || allTemplates[0];

  // Icon mapping
  const renderTemplateIcon = (iconName: string) => {
    switch (iconName) {
      case 'Calendar':
        return <Calendar className="w-5 h-5 text-[#F59E0B]" />;
      case 'Briefcase':
        return <Briefcase className="w-5 h-5 text-[#F59E0B]" />;
      case 'BookOpen':
        return <BookOpen className="w-5 h-5 text-[#F59E0B]" />;
      case 'Users':
        return <Users className="w-5 h-5 text-[#F59E0B]" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-[#F59E0B]" />;
      case 'Sun':
        return <Sun className="w-5 h-5 text-[#F59E0B]" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-[#F59E0B]" />;
      case 'Layers':
        return <Layers className="w-5 h-5 text-[#F59E0B]" />;
      default:
        return <LayoutTemplate className="w-5 h-5 text-[#F59E0B]" />;
    }
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customContent.trim()) return;

    const newTemplate: NoteTemplate = {
      id: 'custom-' + Date.now(),
      name: customName.trim(),
      description: customDesc.trim() || 'Custom user created template structure.',
      category: customCategory,
      tags: customTags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean),
      icon: 'LayoutTemplate',
      content: customContent,
      defaultTitle: customDefaultTitle.trim() || customName.trim(),
      isCustom: true,
    };

    saveCustomTemplate(newTemplate);
    const updated = getStoredCustomTemplates();
    setCustomTemplates(updated);
    setSelectedTemplateId(newTemplate.id);
    setIsCreatingCustom(false);

    // Reset form
    setCustomName('');
    setCustomDesc('');
    setCustomTags('');
    setCustomContent('');
    setCustomDefaultTitle('');
  };

  const handleDeleteCustom = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteCustomTemplate(id);
    const updated = getStoredCustomTemplates();
    setCustomTemplates(updated);
    if (selectedTemplateId === id) {
      setSelectedTemplateId(PREDEFINED_TEMPLATES[0].id);
    }
  };

  const categoriesTabList = ['All', 'Work', 'Projects', 'Study', 'Research', 'Ideas', 'Personal', 'Custom'];

  // Process placeholder preview
  const processedPreview = selectedTemplate 
    ? processTemplatePlaceholders(selectedTemplate.content, selectedTemplate.defaultTitle)
    : { title: '', content: '' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-6xl h-[90vh] bg-[#0B1120] border border-[#253352] rounded-3xl flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-[#253352] bg-[#131C31] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
              <LayoutTemplate className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#F8FAFC]">
                  Note Templates Catalog
                </h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-[#253352] text-[#F59E0B] font-bold">
                  {allTemplates.length} Available
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] font-mono">
                Select a structured framework to bootstrap new notes with instant intelligence.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isCreatingCustom && (
              <button
                onClick={() => setIsCreatingCustom(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] hover:border-[#F59E0B]/50 text-xs font-mono font-bold uppercase text-[#F8FAFC] flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span className="hidden sm:inline">New Custom Template</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#253352] hover:bg-[#334466] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {isCreatingCustom ? (
          /* Custom Template Form */
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#253352]">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#F59E0B] font-mono">
                  Create Custom Template
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Define reusable markdown scaffolding tailored to your specific workflows.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingCustom(false)}
                className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] uppercase font-mono"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveCustom} className="space-y-4 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g., Incident Retrospective"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Category
                  </label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as NoteCategory)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B]"
                  >
                    <option value="Work">Work</option>
                    <option value="Projects">Projects</option>
                    <option value="Study">Study</option>
                    <option value="Research">Research</option>
                    <option value="Ideas">Ideas</option>
                    <option value="Personal">Personal</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Default Title (Supports {`{{DATE}}`}, {`{{YEAR}}`})
                  </label>
                  <input
                    type="text"
                    value={customDefaultTitle}
                    onChange={(e) => setCustomDefaultTitle(e.target.value)}
                    placeholder="e.g., Retro: [Topic] - {{DATE}}"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={customTags}
                    onChange={(e) => setCustomTags(e.target.value)}
                    placeholder="retro, engineering, sprint"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Brief Description
                </label>
                <input
                  type="text"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Outline purpose and expected outcomes for this note structure..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Markdown Blueprint *
                </label>
                <textarea
                  required
                  rows={10}
                  value={customContent}
                  onChange={(e) => setCustomContent(e.target.value)}
                  placeholder="# Blueprint Header\n\n## 1. Section 1\n- Item 1\n- Item 2\n\n## 2. Action Items\n- [ ] Task"
                  className="w-full px-4 py-3 rounded-xl bg-[#131C31] border border-[#253352] text-xs font-mono text-[#F8FAFC] focus:outline-none focus:border-[#F59E0B] leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreatingCustom(false)}
                  className="px-4 py-2 rounded-xl bg-[#131C31] hover:bg-[#1E293B] text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F59E0B]/15"
                >
                  Save Custom Template
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Split View: Template List & Live Preview */
          <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
            {/* Left Column: Filter Bar & Bento Card List */}
            <div className="w-full md:w-[48%] lg:w-[42%] border-r border-[#253352] flex flex-col shrink-0 bg-[#0B1120]">
              {/* Search & Tabs */}
              <div className="p-4 border-b border-[#253352] space-y-3 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search templates (e.g., Daily Meeting, Project Plan, Book Review)..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {categoriesTabList.map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`
                          px-2.5 py-1 rounded-xl text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all
                          ${isActive 
                            ? 'bg-[#F59E0B] text-black font-bold shadow-sm' 
                            : 'bg-[#131C31] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#253352]'}
                        `}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template Bento Cards List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {filteredTemplates.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#94A3B8] space-y-2">
                    <LayoutTemplate className="w-8 h-8 mx-auto opacity-30 text-[#94A3B8]" />
                    <p>No templates found matching your search.</p>
                  </div>
                ) : (
                  filteredTemplates.map((template) => {
                    const isSelected = selectedTemplate?.id === template.id;
                    return (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplateId(template.id)}
                        className={`
                          p-3.5 rounded-2xl cursor-pointer transition-all border text-left relative group
                          ${isSelected 
                            ? 'bg-[#131C31] border-[#F59E0B] shadow-md shadow-[#F59E0B]/5' 
                            : 'bg-[#131C31]/70 hover:bg-[#131C31] border-[#253352] hover:border-[#F59E0B]/40'}
                        `}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`
                              w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border
                              ${isSelected 
                                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/50' 
                                : 'bg-[#253352]/60 border-[#253352]'}
                            `}>
                              {renderTemplateIcon(template.icon)}
                            </div>
                            <div>
                              <h4 className={`text-xs font-bold uppercase tracking-tight ${isSelected ? 'text-[#F59E0B]' : 'text-[#F8FAFC]'}`}>
                                {template.name}
                              </h4>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-mono uppercase tracking-wider text-[#94A3B8]">
                                  {template.category}
                                </span>
                                {template.isCustom && (
                                  <span className="text-[8px] font-mono px-1 rounded bg-[#F59E0B]/20 text-[#F59E0B] font-bold">
                                    CUSTOM
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {template.isCustom && (
                            <button
                              onClick={(e) => handleDeleteCustom(template.id, e)}
                              className="text-[#94A3B8] hover:text-rose-400 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Delete custom template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="text-[11px] text-[#94A3B8] leading-relaxed line-clamp-2 mb-2.5">
                          {template.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-1">
                          {template.tags.slice(0, 3).map((tag) => (
                            <span 
                              key={tag}
                              className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-[#253352]/70 text-[#94A3B8]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Live Markdown Blueprint Preview & Action Drawer */}
            <div className="flex-1 flex flex-col bg-[#111113] min-h-0 overflow-hidden">
              {selectedTemplate ? (
                <>
                  {/* Preview Header */}
                  <div className="p-4 border-b border-[#253352] bg-[#131C31] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-[#F59E0B]" />
                      <span className="text-xs font-bold uppercase tracking-widest text-[#F8FAFC] font-mono">
                        Template Preview: <span className="text-[#F59E0B]">{selectedTemplate.name}</span>
                      </span>
                    </div>

                    <div className="text-[10px] font-mono text-[#94A3B8] uppercase tracking-wider">
                      Target Partition: <span className="text-[#F8FAFC] font-bold">{selectedTemplate.category}</span>
                    </div>
                  </div>

                  {/* Rendered Blueprint View */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div className="p-4 rounded-2xl bg-[#0B1120] border border-[#253352] space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-[#94A3B8]">
                        Auto-Generated Note Title
                      </div>
                      <div className="text-sm font-bold text-[#F59E0B] font-mono">
                        {processedPreview.title}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#0B1120] border border-[#253352] prose prose-invert max-w-none text-xs leading-relaxed text-[#F8FAFC] font-mono">
                      <ReactMarkdown>{processedPreview.content}</ReactMarkdown>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="p-4 border-t border-[#253352] bg-[#131C31] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="text-xs text-[#94A3B8] font-mono">
                      Includes {selectedTemplate.tags.length} pre-mapped smart tags & category routing.
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      {hasActiveNote && (
                        <button
                          onClick={() => {
                            onSelectTemplate(selectedTemplate, 'apply-current');
                            onClose();
                          }}
                          className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#253352] hover:bg-[#334466] text-[#F8FAFC] font-mono text-xs uppercase font-bold tracking-wider transition-colors"
                          title="Replace current active note with this template"
                        >
                          Apply to Current Note
                        </button>
                      )}

                      <button
                        onClick={() => {
                          onSelectTemplate(selectedTemplate, 'create-new');
                          onClose();
                        }}
                        className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#F59E0B]/15 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <span>Create New Note</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-[#94A3B8]">
                  <LayoutTemplate className="w-10 h-10 opacity-30 mb-2" />
                  <p>Select a template from the list on the left to preview.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
