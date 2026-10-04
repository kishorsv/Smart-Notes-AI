import { Note, SmartTask, DailyBrief, KnowledgeMemoryItem, IdeaFusionItem, KnowledgeGapItem, DuplicateGroup, UserProfile } from '../types';

export const INITIAL_USER: UserProfile = {
  user_id: 'user_kishor_01',
  name: 'Kishor',
  full_name: 'Kishor',
  username: 'kishor',
  email: 'kishukishorsv123@gmail.com',
  phone: '+1 (555) 234-5678',
  date_of_birth: '1998-05-14',
  gender: 'Male',
  location: 'San Francisco, CA',
  bio: 'Building the next-generation AI-powered second brain platform. Exploring Graph RAG, React 19 architecture, and cognitive knowledge synthesis.',
  website: 'https://smart-notes-ai-ten.vercel.app',
  profession: 'Staff AI Engineer & Knowledge Architect',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  streakDays: 7,
  totalNotes: 6,
  wordsCaptured: 2480,
  topicsExplored: 18,
  knowledgeActivityScore: 88,
  useCases: ['Coding', 'Study', 'Research', 'Ideas'],
  theme: 'dark',
  aiModel: 'gemini-3.7-flash',
  created_at: '2026-08-01T00:00:00.000Z',
  updated_at: '2026-10-03T12:00:00.000Z'
};

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'React 19 Server Components & Render Pipeline Optimization',
    category: 'Study',
    tags: ['React', 'Performance', 'Frontend', 'JavaScript', 'WebDev', 'read-later'],
    isFavorite: true,
    isPinned: true,
    isArchived: false,
    createdAt: '2026-08-20T14:20:00Z',
    updatedAt: '2026-08-25T09:15:00Z',
    content: `# React 19 Server Components & Render Pipeline Optimization

React 19 fundamentally changes rendering dynamics by separating server actions and React Server Components (RSC) from traditional client trees. 

## Key Architectural Principles
1. **Zero Bundle Impact for Data Fetching**: Heavy libraries (markdown parsers, date formatters, ORMs) execute exclusively on the server, streaming lightweight JSON-like Flight payloads down to the client.
2. **Selective Hydration & Transitions**: Use \`useTransition\` to keep the interface interactive while background data updates stream into suspense boundaries.
3. **Actions & Optimistic UI**: With \`useOptimistic\` and \`useActionState\`, UI updates render instantaneously before server confirmations return.

## Action Items
- Benchmark Flight payload serialization latency for list views with over 500 items.
- Replace client-side date-fns formatting with server-side pre-rendering by Friday.
- Refactor dashboard widgets into granular \`<Suspense>\` slots to avoid blocking paint.

## Important Contacts & Deadlines
- Review with Alex Rivera (Lead Architect) on Aug 28th.
- Target release deadline: September 5, 2026.`,
    analysis: {
      executiveSummary: 'Comprehensive architectural guide for React 19 RSC and render optimizations, highlighting zero bundle footprint, Suspense streaming, and optimistic state updates.',
      keyInsights: [
        'RSC Flight payloads completely eliminate library bundle overhead on the client.',
        'useOptimistic provides instantaneous visual confirmation before server roundtrips.',
        'Granular Suspense boundaries prevent large lists from blocking browser main thread paints.'
      ],
      actionItems: [
        'Benchmark Flight payload serialization latency for lists > 500 items',
        'Replace client-side date-fns formatting with server-side pre-rendering by Friday',
        'Refactor dashboard widgets into granular Suspense slots'
      ],
      entities: [
        { name: 'Alex Rivera', type: 'person' },
        { name: 'React 19', type: 'technology' },
        { name: 'Flight Payload', type: 'concept' },
        { name: 'Suspense', type: 'technology' },
        { name: 'Aug 28th', type: 'date' },
        { name: 'September 5, 2026', type: 'date' }
      ],
      topic: 'React Performance',
      subtopics: ['Server Components', 'Optimistic UI', 'Hydration Pipeline', 'Bundle Optimization'],
      sentiment: 'analytical',
      importance: 'high',
      complexity: 'advanced',
      readingTimeMinutes: 3,
      smartTags: ['#React', '#Frontend', '#Performance', '#Architecture'],
      suggestedCategory: 'Study',
      relatedConcepts: ['Next.js App Router', 'Web Performance', 'Micro-frontends', 'State Management']
    },
    versions: [
      {
        id: 'v1',
        title: 'React 19 Notes',
        content: 'Initial thoughts on React 19 server components and performance hooks.',
        savedAt: '2026-08-20T14:20:00Z',
        summaryChange: 'Initial draft'
      },
      {
        id: 'v2',
        title: 'React 19 Server Components & Render Pipeline Optimization',
        content: 'Added code breakdown and Alex Rivera review date.',
        savedAt: '2026-08-25T09:15:00Z',
        summaryChange: 'Added benchmarks and deadline'
      }
    ],
    relatedNoteIds: ['note-2', 'note-4']
  },
  {
    id: 'note-2',
    title: 'Autonomous AI Agents: Memory Systems & Context Compression',
    category: 'Research',
    tags: ['AI', 'LLM', 'Agents', 'VectorDB', 'Memory', 'read-later'],
    isFavorite: true,
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-22T11:00:00Z',
    updatedAt: '2026-08-24T18:30:00Z',
    content: `# Autonomous AI Agents: Memory Systems & Context Compression

Building persistent, long-running agentic systems requires multi-tiered cognitive memory architectures rather than simple sliding context windows.

## Memory Hierarchy
- **Episodic Memory**: Raw conversation logs stored chronologically with vector embeddings (pgvector / Pinecone).
- **Semantic Memory**: Distilled facts, preferences, and world knowledge synthesized periodically by a background summarizer.
- **Working Memory**: Dynamic scratchpad containing current task objectives, available tool definitions, and intermediate step outputs.

## Compression Strategies
1. **Hierarchical Summarization**: Summarize every 5 turns into an episodic checkpoint.
2. **Key-Value State Caching**: Cache prefix tokens to avoid recalculating KV tensors on repetitive tool declarations.
3. **Graph RAG**: Connect related entities in a knowledge graph so queries retrieve associative clusters instead of naive top-k cosine similarity chunks.

## Project Milestone
- Prototype Graph RAG retrieval for Smart Notes AI by September 1st.`,
    analysis: {
      executiveSummary: 'Explores 3-tier memory architectures (episodic, semantic, working) for autonomous AI agents, highlighting hierarchical summarization, KV caching, and Graph RAG.',
      keyInsights: [
        'Sliding windows lose critical historical context; episodic + semantic tiering is essential.',
        'Graph RAG outperforms naive vector search by capturing multi-hop concept connections.',
        'Key-Value prefix caching drastically reduces inference cost on multi-tool loops.'
      ],
      actionItems: [
        'Prototype Graph RAG retrieval for Smart Notes AI by September 1st',
        'Implement episodic checkpointing after every 5 agent turns'
      ],
      entities: [
        { name: 'Graph RAG', type: 'concept' },
        { name: 'pgvector', type: 'technology' },
        { name: 'Smart Notes AI', type: 'project' },
        { name: 'September 1st', type: 'date' }
      ],
      topic: 'AI Agent Architecture',
      subtopics: ['Cognitive Memory', 'Vector Search', 'Graph RAG', 'Context Compression'],
      sentiment: 'positive',
      importance: 'high',
      complexity: 'advanced',
      readingTimeMinutes: 4,
      smartTags: ['#AI', '#Agents', '#GraphRAG', '#Memory'],
      suggestedCategory: 'Research',
      relatedConcepts: ['Vector Databases', 'Prompt Engineering', 'LangGraph', 'Context Window Management']
    },
    relatedNoteIds: ['note-1', 'note-3']
  },
  {
    id: 'note-3',
    title: 'Career Intelligence Platform: Idea & Value Proposition',
    category: 'Ideas',
    tags: ['Startup', 'Career', 'Product', 'AI', 'Resume'],
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-23T16:45:00Z',
    updatedAt: '2026-08-23T17:00:00Z',
    content: `# Career Intelligence Platform: Idea & Value Proposition

Traditional job boards match keywords mechanically. A next-generation career engine should build a dynamic knowledge graph of an engineer's public contributions, GitHub commits, notes, and technical depth.

## Core Pillars
- **Passive Skill Graph**: Continuous extraction of real demonstrated proficiencies (e.g. distributed caching, async Rust, D3 visualizations) rather than self-reported resume bullet points.
- **Match Explanation Engine**: Explains to hiring managers why a non-obvious candidate excels at a specific complex problem.
- **Reverse Interview Simulator**: AI simulates the company's real interview style based on Glassdoor + public technical blogs.

## Action Items
- Write 1-page investor teaser summary by Friday.
- Check competitive landscape (Eightfold AI, LinkedIn Talent Insights).`,
    analysis: {
      executiveSummary: 'Concept for a graph-based career intelligence platform that maps verified engineering skills from commits and notes, offering reverse interview simulations.',
      keyInsights: [
        'Keyword matching fails to capture true engineering depth; continuous skill graph extraction succeeds.',
        'Explaining fit to recruiters closes the communication gap faster than automated ATS filtering.'
      ],
      actionItems: [
        'Write 1-page investor teaser summary by Friday',
        'Check competitive landscape (Eightfold AI, LinkedIn Talent Insights)'
      ],
      entities: [
        { name: 'Eightfold AI', type: 'project' },
        { name: 'LinkedIn Talent Insights', type: 'project' },
        { name: 'Friday', type: 'date' }
      ],
      topic: 'Product Strategy',
      subtopics: ['Career Tech', 'Graph Matching', 'Resume Analytics'],
      sentiment: 'positive',
      importance: 'medium',
      complexity: 'intermediate',
      readingTimeMinutes: 2,
      smartTags: ['#Startup', '#Product', '#CareerAI'],
      suggestedCategory: 'Ideas',
      relatedConcepts: ['Skill Mapping', 'HR Tech', 'AI Screening']
    },
    relatedNoteIds: ['note-2', 'note-6']
  },
  {
    id: 'note-4',
    title: 'Design Systems: Token-Driven Fluid Typography & Motion Math',
    category: 'Work',
    tags: ['DesignSystem', 'UI', 'Typography', 'Tailwind', 'CSS'],
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-18T09:00:00Z',
    updatedAt: '2026-08-21T11:20:00Z',
    content: `# Design Systems: Token-Driven Fluid Typography & Motion Math

High-craft digital interfaces rely on strict geometric and optical principles rather than arbitrary pixel spacing.

## Mathematical Hierarchy Rules
- **Modular Scale**: Use the Perfect Fourth ratio (1.333) for expressive editorial layouts, and Major Second (1.125) for high-density dashboard layouts.
- **Nested Border Radius Formula**: \`InnerRadius = OuterRadius - ContainerPadding\`. Never leave competing concentric curves.
- **Fluid Clamp Typography**: \`clamp(1.125rem, 1rem + 0.625vw, 1.5rem)\` guarantees smooth scaling without jarring media breakpoint jumps.
- **Spring Physics in Motion**: Avoid rigid linear curves. Standardize on \`{ damping: 24, stiffness: 280, mass: 0.8 }\` for snappy, organic UI feedback.

## Next Steps
- Integrate typography tokens into the Tailwind config for Smart Notes AI.
- Audit all modal cards to confirm nested corner radius calculations.`,
    analysis: {
      executiveSummary: 'Design system rules covering modular typographic scales, the nested border-radius mathematical formula, fluid clamp calculations, and physics-based UI springs.',
      keyInsights: [
        'Inner radius must equal Outer Radius minus Padding to maintain optical harmony.',
        'Fluid clamp typography eliminates abrupt mobile/desktop breakpoint shifts.',
        'Spring physics feel significantly more responsive than fixed duration cubic-bezier easings.'
      ],
      actionItems: [
        'Integrate typography tokens into Tailwind config for Smart Notes AI',
        'Audit all modal cards to confirm nested corner radius calculations'
      ],
      entities: [
        { name: 'Modular Scale', type: 'concept' },
        { name: 'Tailwind CSS', type: 'technology' },
        { name: 'Smart Notes AI', type: 'project' }
      ],
      topic: 'UI/UX Design Systems',
      subtopics: ['Fluid Typography', 'Corner Nesting', 'Spring Physics', 'Design Tokens'],
      sentiment: 'analytical',
      importance: 'medium',
      complexity: 'intermediate',
      readingTimeMinutes: 3,
      smartTags: ['#DesignSystems', '#UIUX', '#Typography', '#CSS'],
      suggestedCategory: 'Work',
      relatedConcepts: ['Design Tokens', 'Micro-interactions', 'Responsive Design']
    },
    relatedNoteIds: ['note-1', 'note-5']
  },
  {
    id: 'note-5',
    title: 'Product Sync Meeting Transcript: Q3 AI Second Brain Launch',
    category: 'Work',
    tags: ['Meeting', 'Product', 'Launch', 'Roadmap'],
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-25T15:30:00Z',
    updatedAt: '2026-08-25T16:30:00Z',
    content: `# Product Sync Meeting Transcript: Q3 AI Second Brain Launch

**Attendees:** Kishor (Product Lead), Alex Rivera (Engineering), Maya Lin (Product Design), David Zhang (Marketing)
**Date:** August 25, 2026

## Key Decisions Made
1. **Launch Date Locked**: Public Beta on September 15, 2026 with full Knowledge Graph and Flashcard Study Hub enabled.
2. **Tier Packaging**: Free tier gets 50 notes + basic AI summaries; Pro tier ($12/mo) gets unlimited semantic RAG, voice capture studio, and constellation visualizer.
3. **Microphone Permissions**: Ensure graceful fallback if user denies audio permissions on voice notes.

## Assigned Action Items
- **Kishor**: Finalize onboarding flow questions by Monday Aug 30th.
- **Alex Rivera**: Implement pgvector indexing and cache RAG embeddings before Sept 3rd.
- **Maya Lin**: Deliver finalized dark theme glowing asset kit by Thursday.
- **David Zhang**: Draft ProductHunt launch teaser and 30-sec demo video script by Friday.`,
    analysis: {
      executiveSummary: 'Q3 product synchronization locking public beta release for September 15, 2026, defining free vs pro tiers, and distributing engineering/marketing deliverables.',
      keyInsights: [
        'Public Beta locked for Sept 15, 2026 with Graph and Study tools as marquee differentiators.',
        'Pro tier structured at $12/month with unlimited RAG and voice capture.'
      ],
      actionItems: [
        'Kishor: Finalize onboarding flow questions by Monday Aug 30th',
        'Alex Rivera: Implement pgvector indexing and cache RAG embeddings before Sept 3rd',
        'Maya Lin: Deliver finalized dark theme glowing asset kit by Thursday',
        'David Zhang: Draft ProductHunt launch teaser and 30-sec demo script by Friday'
      ],
      entities: [
        { name: 'Kishor', type: 'person' },
        { name: 'Alex Rivera', type: 'person' },
        { name: 'Maya Lin', type: 'person' },
        { name: 'David Zhang', type: 'person' },
        { name: 'ProductHunt', type: 'project' },
        { name: 'September 15, 2026', type: 'date' },
        { name: 'August 25, 2026', type: 'date' }
      ],
      topic: 'Product Launch Operations',
      subtopics: ['Sprint Planning', 'Pricing Strategy', 'Marketing Roadmap'],
      sentiment: 'positive',
      importance: 'high',
      complexity: 'intermediate',
      readingTimeMinutes: 2,
      smartTags: ['#Meeting', '#Launch', '#ProductSync'],
      suggestedCategory: 'Work',
      relatedConcepts: ['Go-to-Market', 'Product Management', 'Beta Launch']
    },
    relatedNoteIds: ['note-1', 'note-4']
  },
  {
    id: 'note-6',
    title: 'High-Scale Distributed Caching with Redis & Memory Footprint Tuning',
    category: 'Research',
    tags: ['Database', 'Backend', 'Redis', 'Architecture', 'Caching', 'read-later'],
    isFavorite: false,
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-15T10:00:00Z',
    updatedAt: '2026-08-19T13:00:00Z',
    content: `# High-Scale Distributed Caching with Redis & Memory Footprint Tuning

When scaling to millions of concurrent reads, cache key serialization formats and eviction policies become performance bottlenecks.

## Optimization Guidelines
- **Binary Protocols (MessagePack / Protobuf)**: Replace JSON strings with MessagePack to reduce Redis payload size by ~40-60%.
- **ZipList & IntSet Encoding**: Keep hash key lengths concise to take advantage of Redis compact memory encodings.
- **Cache Stampede Prevention**: Use probabilistic early expiration (XFetch algorithm) or distributed mutex locks (Redlock) to prevent 10,000 requests from hitting the primary SQL database when a popular key expires.

## Follow-up Action
- Implement XFetch cache warming on RAG embeddings retrieval service.`,
    analysis: {
      executiveSummary: 'Technical deep dive into Redis distributed caching, detailing MessagePack binary serialization, internal compact ziplist encodings, and XFetch cache stampede prevention.',
      keyInsights: [
        'MessagePack halves Redis RAM usage compared to raw JSON strings.',
        'XFetch prevents catastrophic cache stampedes on high-traffic expired keys.'
      ],
      actionItems: [
        'Implement XFetch cache warming on RAG embeddings retrieval service'
      ],
      entities: [
        { name: 'Redis', type: 'technology' },
        { name: 'MessagePack', type: 'technology' },
        { name: 'XFetch', type: 'concept' }
      ],
      topic: 'Distributed Systems',
      subtopics: ['Caching', 'Memory Tuning', 'High Availability'],
      sentiment: 'analytical',
      importance: 'medium',
      complexity: 'advanced',
      readingTimeMinutes: 3,
      smartTags: ['#Backend', '#Redis', '#Architecture', '#Performance'],
      suggestedCategory: 'Research',
      relatedConcepts: ['Microservices', 'Database Sharding', 'Memory Management']
    },
    relatedNoteIds: ['note-1', 'note-2']
  }
];

export const INITIAL_TASKS: SmartTask[] = [
  {
    id: 'task-1',
    title: 'Benchmark Flight payload serialization latency for lists > 500 items',
    deadline: '2026-08-28',
    priority: 'high',
    completed: false,
    sourceNoteId: 'note-1',
    sourceNoteTitle: 'React 19 Server Components & Render Pipeline Optimization',
    createdAt: '2026-08-25T09:15:00Z'
  },
  {
    id: 'task-2',
    title: 'Prototype Graph RAG retrieval for Smart Notes AI',
    deadline: '2026-09-01',
    priority: 'high',
    completed: false,
    sourceNoteId: 'note-2',
    sourceNoteTitle: 'Autonomous AI Agents: Memory Systems & Context Compression',
    createdAt: '2026-08-24T18:30:00Z'
  },
  {
    id: 'task-3',
    title: 'Write 1-page investor teaser summary for Career AI',
    deadline: '2026-08-29',
    priority: 'medium',
    completed: true,
    sourceNoteId: 'note-3',
    sourceNoteTitle: 'Career Intelligence Platform: Idea & Value Proposition',
    createdAt: '2026-08-23T17:00:00Z'
  },
  {
    id: 'task-4',
    title: 'Audit all modal cards to confirm nested corner radius calculations',
    deadline: '2026-08-30',
    priority: 'low',
    completed: false,
    sourceNoteId: 'note-4',
    sourceNoteTitle: 'Design Systems: Token-Driven Fluid Typography & Motion Math',
    createdAt: '2026-08-21T11:20:00Z'
  },
  {
    id: 'task-5',
    title: 'Finalize onboarding flow questions for Q3 launch',
    deadline: '2026-08-30',
    priority: 'high',
    completed: false,
    sourceNoteId: 'note-5',
    sourceNoteTitle: 'Product Sync Meeting Transcript: Q3 AI Second Brain Launch',
    createdAt: '2026-08-25T16:30:00Z'
  }
];

export const INITIAL_DAILY_BRIEF: DailyBrief = {
  date: 'Wednesday, Aug 26, 2026',
  learnedYesterday: [
    'React 19 Flight payload streaming mechanics and zero-bundle server logic.',
    '3-Tier AI Agent cognitive memory (Episodic, Semantic, Working) and Graph RAG benefits.',
    'Redis memory optimization using MessagePack binary compression and XFetch stampede prevention.'
  ],
  revisitSuggestions: [
    {
      noteId: 'note-4',
      title: 'Design Systems: Token-Driven Fluid Typography & Motion Math',
      reason: 'You have an active task to audit modal card corner radiuses before the sprint concludes.'
    },
    {
      noteId: 'note-6',
      title: 'High-Scale Distributed Caching with Redis & Memory Footprint Tuning',
      reason: 'Written last week; contains Redis cache patterns directly relevant to your new Graph RAG pipeline.'
    }
  ],
  unfinishedIdeas: [
    {
      noteId: 'note-3',
      title: 'Career Intelligence Platform',
      action: 'Investor teaser draft is awaiting final technical review.'
    }
  ],
  focusAreas: [
    'Graph RAG prototype integration',
    'React 19 Suspense streaming benchmarks',
    'Product Hunt Q3 teaser review'
  ]
};

export const INITIAL_MEMORY: KnowledgeMemoryItem[] = [
  {
    id: 'mem-1',
    category: 'Skills',
    title: 'Frontend Architecture (React 19 & Server Components)',
    details: 'Mastery in Flight payload optimization, Suspense streaming, and optimistic updates.',
    confidence: 94,
    associatedNoteIds: ['note-1'],
    lastUpdated: '2026-08-25'
  },
  {
    id: 'mem-2',
    category: 'Technologies',
    title: 'AI Agent Architectures & Graph RAG',
    details: 'Understanding of multi-tier agent memory, cognitive context compression, and vector embeddings.',
    confidence: 89,
    associatedNoteIds: ['note-2'],
    lastUpdated: '2026-08-24'
  },
  {
    id: 'mem-3',
    category: 'Projects',
    title: 'Smart Notes AI Platform',
    details: 'Building the next-generation AI-powered second brain platform for students, developers, and creators.',
    confidence: 98,
    associatedNoteIds: ['note-2', 'note-4', 'note-5'],
    lastUpdated: '2026-08-25'
  },
  {
    id: 'mem-4',
    category: 'Ideas',
    title: 'Career Intelligence Platform',
    details: 'Skill graph extraction from code commits and automated reverse technical interview simulations.',
    confidence: 82,
    associatedNoteIds: ['note-3'],
    lastUpdated: '2026-08-23'
  },
  {
    id: 'mem-5',
    category: 'Research',
    title: 'Distributed In-Memory Caching Systems',
    details: 'XFetch cache stampede prevention, Redis compact memory structures, and MessagePack encoding.',
    confidence: 86,
    associatedNoteIds: ['note-6'],
    lastUpdated: '2026-08-19'
  }
];

export const INITIAL_IDEA_FUSIONS: IdeaFusionItem[] = [
  {
    id: 'fusion-1',
    title: 'Self-Synthesizing Engineering Portfolio & Resume Graph',
    synopsis: 'Combines your React 19 architecture notes with the Career Intelligence Platform concept to create a live, interactive web portfolio that automatically explains candidate depth using Graph RAG.',
    sourceNoteA: { id: 'note-1', title: 'React 19 Server Components & Render Pipeline Optimization' },
    sourceNoteB: { id: 'note-3', title: 'Career Intelligence Platform: Idea & Value Proposition' },
    potentialApplications: [
      'Interactive GitHub portfolio that answers recruiter questions using candidate notes',
      'Verified technical depth badge for LinkedIn profiles',
      'Automated technical skill audit based on open source pull requests'
    ],
    suggestedNextSteps: [
      'Create a prototype using React 19 RSC and local Markdown notes',
      'Generate candidate interview flashcards automatically from public commits'
    ]
  },
  {
    id: 'fusion-2',
    title: 'Ultra-Low Latency Agent Memory Caching Engine',
    synopsis: 'Fuses Agent Cognitive Memory hierarchy with Redis MessagePack optimizations to build an open-source high-throughput context server for LLM agents.',
    sourceNoteA: { id: 'note-2', title: 'Autonomous AI Agents: Memory Systems & Context Compression' },
    sourceNoteB: { id: 'note-6', title: 'High-Scale Distributed Caching with Redis & Memory Footprint Tuning' },
    potentialApplications: [
      'Sub-5ms context retrieval for voice-first AI agents',
      'Distributed working memory for multi-agent swarm environments'
    ],
    suggestedNextSteps: [
      'Benchmark Redis IntSet serialization vs raw SQLite vectors',
      'Draft technical blog post on KV tensor caching'
    ]
  }
];

export const INITIAL_KNOWLEDGE_GAPS: KnowledgeGapItem[] = [
  {
    id: 'gap-1',
    domain: 'Full-Stack Security & Authentication',
    knownConcepts: ['React 19 Actions', 'Redis Caching', 'PostgreSQL Schema'],
    missingConcept: 'OAuth 2.1 & PKCE Session Token Revocation',
    importance: 'critical',
    learningPlan: [
      '1. Study PKCE (Proof Key for Code Exchange) flow for Single Page Apps',
      '2. Implement refresh token rotation in HttpOnly secure cookies',
      '3. Test Redis-backed token revocation list (blocklist) patterns'
    ]
  },
  {
    id: 'gap-2',
    domain: 'AI Vector Search',
    knownConcepts: ['Vector Embeddings', 'Graph RAG', 'Cosine Similarity'],
    missingConcept: 'HNSW (Hierarchical Navigable Small World) Index Tuning',
    importance: 'recommended',
    learningPlan: [
      '1. Understand M and efConstruction hyperparameter trade-offs in pgvector',
      '2. Benchmark recall vs latency on 100k vector embeddings',
      '3. Implement dynamic filtering with pre-vector metadata predicates'
    ]
  }
];

export const INITIAL_DUPLICATES: DuplicateGroup[] = [
  {
    id: 'dup-1',
    similarityScore: 84,
    commonTopic: 'Performance Caching & Latency Optimization',
    notes: [
      { id: 'note-1', title: 'React 19 Server Components & Render Pipeline Optimization', snippet: 'Flight payload caching and Suspense streaming benchmarks' },
      { id: 'note-6', title: 'High-Scale Distributed Caching with Redis & Memory Footprint Tuning', snippet: 'XFetch cache stampede prevention and binary serialization' }
    ],
    suggestedAction: 'link_together'
  }
];
