import { NoteTemplate } from '../types';

export const PREDEFINED_TEMPLATES: NoteTemplate[] = [
  {
    id: 'daily-meeting',
    name: 'Daily Meeting & Standup',
    description: 'Structure sprint syncs, daily standups, blocker escalations, and actionable commitments.',
    category: 'Work',
    tags: ['meeting', 'standup', 'daily-sync', 'team'],
    icon: 'Calendar',
    defaultTitle: 'Daily Meeting - {{DATE}}',
    content: `# Daily Meeting & Standup — {{DATE}}

> **Sync Facilitator:** [Name]  
> **Attendees:** @Team, @Engineering, @Product  
> **Sprint Focus:** [Sprint Sprint Goal / Week Focus]  
> **Status Indicator:** 🟢 On Track | 🟡 Minor Delay | 🔴 Critical Blocker

---

## 🚀 1. What was accomplished yesterday?
- [x] Completed component modularization for core engine
- [x] Reviewed and merged PR #142 for data pipeline
- [ ] Investigated edge case latency in vector search

---

## 🎯 2. What is committed for today?
- [ ] Finalize responsive Bento Grid layout implementation
- [ ] Connect template generation modal to state store
- [ ] Complete end-to-end integration tests

---

## ⚠️ 3. Blockers, Risks & Impediments
| Blocker Description | Impact Level | Owner | Mitigation / Escalation Path |
| :--- | :---: | :---: | :--- |
| API rate limit on staging cluster | High | @DevOps | Provision dedicated sandbox tier |
| Pending design signoff on mobile menu | Low | @Design | Async Figma review by 2 PM |

---

## 💡 4. Key Decisions & Architecture Consensus
1. **Decision 1:** Decided to store custom templates in persistent local storage with cloud sync readiness.
2. **Decision 2:** Kept single-click template preview prior to note creation to prevent accidental overwrites.

---

## ✅ 5. Action Items & Assignees
- [ ] **@Alex** — Verify cross-browser font consistency (Due: EOD)
- [ ] **@Sarah** — Review database schema migrations (Due: Tomorrow 10 AM)
- [ ] **@Jordan** — Publish staging deployment build log (Due: EOD)
`
  },
  {
    id: 'project-plan',
    name: 'Project Plan & Roadmap',
    description: 'Comprehensive project blueprint with executive summary, OKRs, milestones, tech stack, and risk matrix.',
    category: 'Projects',
    tags: ['project-plan', 'roadmap', 'milestones', 'strategy'],
    icon: 'Briefcase',
    defaultTitle: 'Project Plan: [Project Name]',
    content: `# Project Plan: [Project Name]

> **Owner / Project Lead:** [Your Name]  
> **Target Release Date:** [Target Quarter / Date]  
> **Current Status:** [Draft / In Review / Active / Complete]  
> **Confidence Level:** 90%

---

## 📌 1. Executive Summary & Problem Statement
### The Problem
What friction, inefficiency, or market gap does this initiative solve? Provide concrete context and user testimonials.

### The Proposed Solution
What are we building, how does it address the core root causes, and what makes this approach unique?

---

## 🎯 2. Objectives & Key Results (OKRs)
* **Objective:** Deliver a zero-latency, high-delight knowledge synthesis system.
  * **KR 1:** Reduce time-to-first-note creation by 45% using pre-defined Bento templates.
  * **KR 2:** Maintain 99.9% client-side uptime with offline-first local caching.
  * **KR 3:** Attain an NPS score > 65 from initial beta cohort.

---

## 🗺️ 3. Execution Milestones & Phases
\`\`\`
[Phase 1: Discovery & Specs] ──▶ [Phase 2: MVP Core Dev] ──▶ [Phase 3: QA & Polish] ──▶ [Phase 4: Launch]
\`\`\`

### Phase 1: Specifications & Architecture (Weeks 1-2)
- [ ] Requirements gathering and stakeholder sign-off
- [ ] UX wireframing and Bento layout prototyping
- [ ] Data models and TypeScript interface contracts

### Phase 2: Core Engineering (Weeks 3-5)
- [ ] Implement template catalog & custom template builder
- [ ] Hook up markdown preview & live keyword extraction
- [ ] Build keyboard shortcuts (Ctrl/Cmd+N template launcher)

### Phase 3: Testing & Hardening (Week 6)
- [ ] Cross-browser responsive audit (Mobile / Tablet / 4K)
- [ ] Unit & integration test suites
- [ ] Accessibility & color contrast pass

---

## 🛠️ 4. Tech Stack & Architecture Notes
- **Frontend:** React 19 + TypeScript + Tailwind CSS (Bento Grid Obsidian aesthetic)
- **State Management:** Reactive hooks with persistent offline storage
- **AI Engine:** Google Gemini API for deep note synthesis & semantic tagging

---

## 🛡️ 5. Risk Assessment & Mitigations
| Risk Factor | Probability | Impact | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| Scope creep on custom template editor | Medium | High | Lock v1 to pre-defined + markdown clone |
| LocalStorage quota limits with large notes | Low | Medium | Implement data compression & export warning |
`
  },
  {
    id: 'book-review',
    name: 'Book Review & Synthesis',
    description: 'Extract core thesis, memorable quotes, transformative takeaways, and personal life applications.',
    category: 'Study',
    tags: ['book-review', 'reading', 'synthesis', 'mental-models'],
    icon: 'BookOpen',
    defaultTitle: 'Book Review: [Book Title] by [Author]',
    content: `# Book Review: [Book Title]

> **Author:** [Author Name]  
> **Genre / Field:** [e.g., Psychology / Systems Thinking / Economics]  
> **Date Finished:** {{DATE}}  
> **Rating:** ⭐⭐⭐⭐⭐ (5/5)  
> **Recommended For:** [Who should read this book and why?]

---

## 💡 1. The Core Thesis (The One Big Idea)
*In 2–3 sentences, what is the central argument or mental model the author is presenting to the world?*

> "[Insert the single most memorable and profound quote from the author here that encapsulates the book's essence.]"

---

## 🧠 2. Top 3 Transformative Insights
1. **Insight 1: [Catchy Name]**  
   Detailed explanation of the concept. Why was this surprising or counter-intuitive? How does it invert traditional wisdom?

2. **Insight 2: [Catchy Name]**  
   Detailed explanation. How does this connect to other systems or disciplines (e.g., biology, engineering, philosophy)?

3. **Insight 3: [Catchy Name]**  
   Detailed explanation. What mental trap does this help you identify and avoid?

---

## 📝 3. Chapter-by-Chapter Key Takeaways
- **Part I: Foundations**  
  - Concept A: Description and real-world example
  - Concept B: Key empirical evidence cited
- **Part II: Practical Mechanisms**  
  - Principle C: The operational framework
  - Principle D: Case studies and failure modes
- **Part III: Mastery & Scale**  
  - Synthesis of advanced techniques

---

## 🛠️ 4. Actionable Life & Work Applications
How will I alter my behavior, workflow, or decision-making process based on what I learned?
- [ ] **Habit / Behavior Change:** [Specific daily or weekly habit]
- [ ] **Tool / System Implementation:** [Specific workflow to set up]
- [ ] **Mental Check:** [Question to ask myself before making high-stakes decisions]

---

## ⚖️ 5. Critical Evaluation & Weaknesses
- What arguments felt weak, unsupported, or over-generalized?
- What edge cases did the author ignore?
`
  },
  {
    id: 'one-on-one',
    name: '1-on-1 Sync Meeting',
    description: 'Empathetic coaching, career alignment, pulse checks, roadblocks, and two-way feedback structure.',
    category: 'Work',
    tags: ['one-on-one', 'coaching', 'feedback', 'management'],
    icon: 'Users',
    defaultTitle: '1-on-1 Sync: [Participant] - {{DATE}}',
    content: `# 1-on-1 Sync: [Participant Name] — {{DATE}}

> **Participants:** [Manager / Peer] & [Direct / Collaborator]  
> **Energy / Sentiment Pulse:** 🟢 High Energy (8/10)  
> **Cadence:** Bi-weekly / 45 Minutes

---

## 🩺 1. Pulse Check & Human Connection
- How are things feeling outside of pure ticket throughput?
- What gave you the most energy over the past 2 weeks?
- What drained your battery the most?

---

## 🏆 2. Recent Wins & Accomplishments
- Highlight 1: Successfully shipped the critical feature ahead of deadline
- Highlight 2: Great collaboration with design team during sprint planning

---

## 🚧 3. Roadblocks, Ambiguities & Support Needed
- *Where are you feeling stuck or blocked by external dependencies?*
- *Are there any organizational processes getting in your way?*
- *Action items for lead/manager to unblock immediately:*
  - [ ] Escalate cross-team dependency review
  - [ ] Provide budget clearance for needed dev tooling

---

## 🔄 4. Mutual Feedback (Two-Way)
### For Collaborator
- What is working brilliantly: [Specific praise with concrete example]
- Opportunity for growth: [Actionable stretch suggestion]

### For Lead / Manager
- What can I start doing, stop doing, or do differently to better support you?

---

## 🚀 5. Long-term Career & Growth Topics
- Progress toward [Quarterly Goal / Senior Promotion Track]:
- Learning resources / conferences / skills to sponsor:

---

## ✅ 6. Agreed Next Steps & Commitments
- [ ] **[Manager]:** Follow up with DevOps on cluster quotas by Thursday
- [ ] **[Collaborator]:** Draft technical specification for review by next Tuesday
`
  },
  {
    id: 'technical-rfc',
    name: 'Technical Architecture RFC',
    description: 'Request for Comments (RFC / ADR) for software engineering design, APIs, trade-offs, and migrations.',
    category: 'Research',
    tags: ['rfc', 'architecture', 'engineering', 'adr', 'design-doc'],
    icon: 'Cpu',
    defaultTitle: 'RFC: [System or Architecture Name]',
    content: `# RFC: [Feature / Architecture Component Name]

> **Author(s):** [Your Name / Team]  
> **Status:** Draft / Under Review / Approved / Superseded  
> **Reviewers:** @TechLead, @Security, @Architecture  
> **Target Merge Date:** {{DATE}}

---

## 📋 1. Context & Motivation
Explain the background of the problem. Why is the existing solution no longer sufficient? Include benchmarks, error rates, or architectural debt metrics.

---

## 🎯 2. Requirements & Constraints
### Functional Requirements
- Must allow users to filter, preview, and apply templates in < 50ms.
- Must persist user-generated custom templates across browser restarts.

### Non-Functional Requirements (SLAs)
- **Latency:** Zero synchronous network dependencies on creation.
- **Bundle Size:** Zero new heavy runtime dependencies.
- **Security:** Strict markdown sanitization to prevent XSS.

---

## 📐 3. Proposed Architecture & System Design
\`\`\`
[Client UI Event] ──▶ [Template Engine Parser] ──▶ [State Store Update]
                              │
                              ▼
                     [Local Cache / Cloud Sync]
\`\`\`

### Data Model Definition
\`\`\`typescript
interface NoteTemplate {
  id: string;
  name: string;
  description: string;
  category: NoteCategory;
  tags: string[];
  content: string;
  defaultTitle: string;
}
\`\`\`

---

## ⚖️ 4. Alternatives Considered & Trade-offs
| Proposed Solution | Pros | Cons | Verdict |
| :--- | :--- | :--- | :---: |
| **Option A: Static client-side templates** | Instant load, zero network latency, works offline | Harder to dynamically push updates without re-deploy | **Selected** |
| **Option B: Pure backend API fetch** | Dynamic remote updates | Latency penalty, breaks offline mode | Rejected |

---

## 🚀 5. Rollout, Migration & Rollback Strategy
1. **Canary Phase:** Deploy behind internal developer flag.
2. **Beta Phase:** Enable for 10% active power users.
3. **General Availability:** 100% rollout with telemetry monitoring.
`
  },
  {
    id: 'weekly-review',
    name: 'Weekly Review & Reflection',
    description: 'High-leverage weekly audit: wins, metric scorecard, key learnings, and top 3 upcoming priorities.',
    category: 'Personal',
    tags: ['weekly-review', 'reflection', 'productivity', 'habits'],
    icon: 'Sun',
    defaultTitle: 'Weekly Review - Week {{WEEK}}, {{YEAR}}',
    content: `# Weekly Review & Reflection — Week {{WEEK}}, {{YEAR}}

> **Period:** [Monday Date] – [Sunday Date]  
> **Overall Week Rating:** ⭐⭐⭐⭐☆ (8.5/10)  
> **Dominant Theme:** [e.g., High Execution Velocity & Focus]

---

## 🏆 1. Top 3 Breakthroughs & Wins
1. **Win 1:** Shipped complete redesign on schedule.
2. **Win 2:** Maintained deep work streak of 4 hours daily.
3. **Win 3:** Solved long-standing performance bottleneck.

---

## 📊 2. Habit & Output Scorecard
| Metric / Habit | Target | Actual | Met? |
| :--- | :---: | :---: | :---: |
| Deep Work Hours | 20 hrs | 22 hrs | ✅ Yes |
| Exercise / Workout Days | 4 days | 4 days | ✅ Yes |
| Reading / Study Time | 5 hrs | 6 hrs | ✅ Yes |
| Inbox Zero Maintained | Daily | 4/5 days | 🟡 Partial |

---

## 🧠 3. Key Learnings & Mental Upgrades
- What worked exceptionally well that I should double down on?
- What was my biggest distraction or time-sink, and what system will prevent it next week?
- Core quote or idea of the week:

---

## 🎯 4. Top 3 Non-Negotiable Priorities for Next Week
1. [ ] **Priority 1 (The Most Critical):** [Description and definition of done]
2. [ ] **Priority 2:** [Description and definition of done]
3. [ ] **Priority 3:** [Description and definition of done]

---

## 🙏 5. Gratitude & Mindset Check
- *Three people or circumstances I am deeply grateful for this week:*
  1. 
  2. 
  3. 
`
  },
  {
    id: 'brainstorming-canvas',
    name: 'Brainstorming & Idea Canvas',
    description: 'Divergent thinking canvas with impact vs effort triage, hypothesis formulation, and rapid prototype specs.',
    category: 'Ideas',
    tags: ['brainstorm', 'ideation', 'innovation', 'creative'],
    icon: 'Sparkles',
    defaultTitle: 'Idea Canvas: [Topic or Challenge]',
    content: `# Brainstorming & Idea Canvas: [Topic Name]

> **Challenge Statement:** "How might we [achieve specific outcome] without [facing specific drawback]?"  
> **Brainstorm Mode:** 🚀 Unconstrained Divergent Ideation  
> **Date:** {{DATE}}

---

## 🌌 1. Wild Ideas & Unfiltered Thoughts (Quantity Phase)
*Write without editing or self-censoring for 10 minutes:*
- What if this app ran completely autonomously using local background workers?
- What if notes self-organized into visual constellation clusters based on semantic similarity?
- What if flashcards generated themselves automatically as you type markdown headers?
- What if the editor had a zen mode that blurred everything except the active sentence?

---

## 🧩 2. Thematic Clusters
### Cluster A: Automation & Self-Organization
- Auto-tagging based on keyword density
- Automated relation linking between disparate notes

### Cluster B: Focus & Flow State
- Ambient soundscapes
- Minimalist distraction-free canvas

---

## ⚖️ 3. Impact vs. Effort Prioritization Matrix
| Effort / Impact | High Impact | Low Impact |
| :--- | :--- | :--- |
| **Low Effort** | ⭐ **Quick Wins:** Pre-defined templates, hotkey switcher | **Fill-ins:** Color theme tweaks |
| **High Effort** | 🏆 **Major Bets:** Real-time collaborative canvas, local embeddings | 🛑 **Thankless Sinks:** Custom WYSIWYG rich text parser rewrite |

---

## 🔬 4. Selected Prototype Concept & First Experiment
- **Hypothesis:** "Providing ready-to-use Bento templates will increase user daily active retention by 30%."
- **Smallest Testable Version (MVP):** Add modal selector with 6 structured templates.
- **Success Criteria:** Over 40% of newly created notes utilize a template.
`
  },
  {
    id: 'research-deep-dive',
    name: 'Research Deep Dive & Paper Summary',
    description: 'Academic literature analysis with hypothesis evaluation, methodology, empirical findings, and critique.',
    category: 'Research',
    tags: ['research', 'paper-summary', 'literature-review', 'science'],
    icon: 'Layers',
    defaultTitle: 'Research Deep Dive: [Paper / Topic Name]',
    content: `# Research Deep Dive: [Paper Title / Research Topic]

> **Authors / Institution:** [Researchers, University or Lab]  
> **Published In:** [Conference / Journal / arXiv ID]  
> **Source Link / DOI:** [URL]  
> **Date Synthesized:** {{DATE}}

---

## 🎯 1. Primary Research Question & Hypothesis
What specific scientific or empirical question is this paper answering? What was the prevailing consensus prior to this study?

---

## 🧪 2. Methodology & Experimental Setup
- **Dataset / Sample Size:** [Description of data, volume, demographics]
- **Control vs. Experimental Group:** [How was confounding controlled?]
- **Evaluation Metrics:** [F1-score, latency, p-value, sample variance]

---

## 📊 3. Key Findings & Empirical Data
- **Finding 1:** [Concrete discovery with numeric backing]
- **Finding 2:** [Observation regarding failure cases]
- **Finding 3:** [Unexpected correlation discovered]

---

## 🔍 4. Limitations & Gaps in the Research
- Did the experimental environment resemble noisy real-world conditions?
- Are there biases in the training or observation corpus?
- What questions did the authors leave unanswered?

---

## 💡 5. Synthesis & Cross-Pollination
How does this paper alter our system's architecture or mental models?
- [ ] Connect with existing note on vector similarity indexes
- [ ] Explore implementing their normalization formula in our ranking pipeline
`
  }
];

export function getStoredCustomTemplates(): NoteTemplate[] {
  try {
    const raw = localStorage.getItem('smart_custom_templates');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load custom templates', e);
    return [];
  }
}

export function saveCustomTemplate(template: NoteTemplate): void {
  try {
    const existing = getStoredCustomTemplates();
    const updated = [template, ...existing.filter((t) => t.id !== template.id)];
    localStorage.setItem('smart_custom_templates', JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save custom template', e);
  }
}

export function deleteCustomTemplate(templateId: string): void {
  try {
    const existing = getStoredCustomTemplates();
    const updated = existing.filter((t) => t.id !== templateId);
    localStorage.setItem('smart_custom_templates', JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to delete custom template', e);
  }
}

export function getAllTemplates(): NoteTemplate[] {
  const custom = getStoredCustomTemplates();
  return [...custom, ...PREDEFINED_TEMPLATES];
}

export function processTemplatePlaceholders(content: string, defaultTitle: string): { title: string; content: string } {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const yearStr = String(now.getFullYear());
  
  // Calculate current week number
  const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
  const pastDaysOfYear = (now.getTime() - firstDayOfYear.getTime()) / 86400000;
  const weekNum = String(Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7));

  const replacePlaceholders = (text: string) => {
    return text
      .replace(/{{DATE}}/g, dateStr)
      .replace(/{{YEAR}}/g, yearStr)
      .replace(/{{WEEK}}/g, weekNum);
  };

  return {
    title: replacePlaceholders(defaultTitle),
    content: replacePlaceholders(content),
  };
}
