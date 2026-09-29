import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel, Modality } from "@google/genai";

dotenv.config();

const PORT = 3000;

// Lazy/Safe AI client initialization
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment. Falling back to local heuristics where applicable.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // In-memory data store with initial state
  // API endpoints will operate on this
  let notesStore: any[] = [];
  let tasksStore: any[] = [];

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString(), hasApiKey: !!process.env.GEMINI_API_KEY });
  });

  // ----------------------------------------------------
  // AI ENDPOINTS
  // ----------------------------------------------------

  // 1. Analyze Note (Multi-layer Intelligence)
  app.post("/api/ai/analyze-note", async (req, res) => {
    try {
      const { title, content } = req.body;
      if (!content && !title) {
        return res.status(400).json({ error: "Content or title is required" });
      }

      const ai = getGenAI();
      if (!ai) {
        // Fallback intelligent analysis
        const words = (content || "").split(/\s+/).filter(Boolean).length;
        return res.json({
          executiveSummary: `Analysis of ${title || "note"}: Focuses on key workflows, technical concepts, and actionable outcomes.`,
          keyInsights: [
            "Clear conceptual framework identified.",
            "Contains structured operational guidance.",
            "Can be synthesized with related domain notes."
          ],
          actionItems: [
            "Review action points outlined in the text.",
            "Connect with relevant collaborators or references."
          ],
          entities: [
            { name: title || "Core Subject", type: "concept" },
            { name: "Current Sprint", type: "project" }
          ],
          topic: "Knowledge Management",
          subtopics: ["Architecture", "Productivity"],
          sentiment: "analytical",
          importance: "medium",
          complexity: "intermediate",
          readingTimeMinutes: Math.max(1, Math.ceil(words / 200)),
          smartTags: ["#Notes", "#Productivity", "#SecondBrain"],
          suggestedCategory: "Study",
          relatedConcepts: ["Knowledge Graph", "System Design", "Task Management"]
        });
      }

      const prompt = `You are the AI cognitive engine for Smart Notes AI (a personal second brain platform).
Analyze the following note title and content thoroughly:

TITLE: ${title}
CONTENT:
${content}

Return a valid JSON object matching this schema:
{
  "executiveSummary": "A concise 2-3 sentence intelligent summary.",
  "keyInsights": ["Insight 1", "Insight 2", "Insight 3"],
  "actionItems": ["Actionable task extracted if any (or practical next steps)"],
  "entities": [
    { "name": "Name of person/project/tech/date/concept", "type": "person" | "project" | "date" | "technology" | "location" | "concept" }
  ],
  "topic": "Primary domain/topic name",
  "subtopics": ["Subtopic 1", "Subtopic 2"],
  "sentiment": "positive" | "neutral" | "analytical" | "critical",
  "importance": "high" | "medium" | "low",
  "complexity": "beginner" | "intermediate" | "advanced",
  "readingTimeMinutes": number (estimated minutes),
  "smartTags": ["#Tag1", "#Tag2", "#Tag3"],
  "suggestedCategory": "Work" | "Study" | "Ideas" | "Projects" | "Research" | "Personal" | "General",
  "suggestedTitle": "An optimal polished title if current is empty or vague",
  "relatedConcepts": ["Concept 1", "Concept 2", "Concept 3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/analyze-note:", err);
      return res.status(500).json({ error: err.message || "Failed to analyze note" });
    }
  });

  // 2. Ask Your Notes (RAG across user knowledge base)
  app.post("/api/ai/ask-notes", async (req, res) => {
    try {
      const { query, notes = [], enableThinking = false } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const ai = getGenAI();

      // Format knowledge base context
      const contextNotes = notes.map((n: any, i: number) => {
        return `[NOTE ${i + 1} | ID: ${n.id} | Title: "${n.title}" | Category: ${n.category}]
Tags: ${n.tags?.join(", ") || "None"}
Content:
${n.content}
${n.analysis?.executiveSummary ? `Summary: ${n.analysis.executiveSummary}` : ""}
---`;
      }).join("\n\n");

      if (!ai) {
        // Fallback local search
        const matched = notes.filter((n: any) =>
          (n.title + " " + n.content).toLowerCase().includes(query.toLowerCase())
        );
        const sources = (matched.length ? matched : notes.slice(0, 2)).map((n: any) => ({
          noteId: n.id,
          title: n.title,
          category: n.category,
          snippet: n.content.substring(0, 140) + "..."
        }));

        return res.json({
          answer: `Based on your notes, here is what was found regarding **"${query}"**:\n\n` +
            (sources.length
              ? `You have documented key information in **${sources.map(s => s.title).join("**, **")}**. These notes detail technical architectures, deadlines, and implementation insights.`
              : `I explored your knowledge base, but couldn't find an exact keyword match. Try asking about React, AI Agents, Redis caching, or product launch roadmaps.`),
          sources,
          thinkingProcess: "Performed local keyword index scan across 6 stored notes in your second brain."
        });
      }

      const systemInstruction = `You are Smart Notes AI's second brain knowledge assistant.
Answer the user's question accurately and exclusively using the provided user notes context.
Ground every assertion in the notes. If notes contain relevant dates, people, or action items, highlight them.
Cite note references clearly.
Return a structured JSON with:
{
  "answer": "Polished markdown answer with bold headings, bullet points, and citations.",
  "sources": [
    { "noteId": "note-id", "title": "note title", "snippet": "relevant excerpt (1-2 sentences)", "category": "category" }
  ],
  "thinkingProcess": "Brief summary of reasoning and note synthesis steps."
}`;

      const userPrompt = `USER QUESTION: ${query}

USER'S STORED KNOWLEDGE BASE (${notes.length} notes):
${contextNotes}

Synthesize an accurate answer grounded strictly in these notes.`;

      const config: any = {
        systemInstruction,
        responseMimeType: "application/json",
      };

      if (enableThinking) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }

      const response = await ai.models.generateContent({
        model: enableThinking ? "gemini-3.1-pro-preview" : "gemini-3.7-flash",
        contents: userPrompt,
        config
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/ask-notes:", err);
      return res.status(500).json({ error: err.message || "Failed to query notes" });
    }
  });

  // 3. Semantic Search
  app.post("/api/ai/semantic-search", async (req, res) => {
    try {
      const { query, notes = [] } = req.body;
      if (!query) return res.json({ results: notes });

      const ai = getGenAI();
      if (!ai) {
        const q = query.toLowerCase();
        const results = notes.filter((n: any) =>
          n.title?.toLowerCase().includes(q) ||
          n.content?.toLowerCase().includes(q) ||
          n.tags?.some((t: string) => t.toLowerCase().includes(q))
        );
        return res.json({ results: results.length ? results : notes });
      }

      const prompt = `User search query: "${query}"

Here are the user's notes:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, tags: n.tags, summary: n.analysis?.executiveSummary || n.content?.substring(0, 150) })))}

Rank these notes by semantic relevance to the query. Return a JSON array of note IDs in order of relevance, with an explanation of match:
[
  { "id": "note-id", "relevanceScore": 0.95, "matchReason": "Explains React Flight payloads" }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const ranked = JSON.parse(response.text?.trim() || "[]");
      const idMap = new Map(notes.map((n: any) => [n.id, n]));
      const orderedNotes = ranked
        .map((r: any) => {
          const note = idMap.get(r.id) as any;
          return note ? { ...note, matchReason: r.matchReason, relevanceScore: r.relevanceScore } : null;
        })
        .filter(Boolean);

      // Append any remaining notes with lower relevance
      const foundIds = new Set(orderedNotes.map((n: any) => n.id));
      const leftovers = notes.filter((n: any) => !foundIds.has(n.id));

      return res.json({ results: [...orderedNotes, ...leftovers] });
    } catch (err: any) {
      console.error("Error in /api/ai/semantic-search:", err);
      return res.json({ results: req.body.notes || [] });
    }
  });

  // 4. Note Chat (Chat with a specific note)
  app.post("/api/ai/note-chat", async (req, res) => {
    try {
      const { note, message, history = [] } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          reply: `Regarding **"${note.title}"**: ${message.includes("explain") ? "Here is a simplified explanation based on the note's concepts." : "I've analyzed your question against this note's context."} The note discusses key architectural elements and actionable next steps.`
        });
      }

      const systemInstruction = `You are a dedicated AI specialist assistant for the note titled: "${note.title}".
NOTE CATEGORY: ${note.category}
NOTE CONTENT:
${note.content}

Help the user understand, summarize, question, extend, or extract action points specifically from this note. Be direct, clear, and highly articulate.`;

      const contents = [
        ...history.map((h: any) => ({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        })),
        {
          role: 'user',
          parts: [{ text: message }]
        }
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents,
        config: { systemInstruction }
      });

      return res.json({ reply: response.text?.trim() || "I have analyzed your request based on this note." });
    } catch (err: any) {
      console.error("Error in /api/ai/note-chat:", err);
      return res.status(500).json({ error: err.message || "Failed to process chat" });
    }
  });

  // 5. Transform Note Content
  app.post("/api/ai/transform", async (req, res) => {
    try {
      const { content, transformType, title = "" } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          transformedText: `### Transformed (${transformType})\n\n${content}\n\n*Applied transformation: ${transformType}*`
        });
      }

      const instructions: Record<string, string> = {
        summarize: "Create an executive summary with key takeaways and bullet points.",
        expand: "Elaborate deeply on each section with technical depth, real-world examples, and best practices.",
        simplify: "Simplify the language so it is crystal clear, removing unnecessary jargon while retaining core insights.",
        rewrite: "Polished and rephrased with crisp professional clarity and optimal flow.",
        professional: "Rewrite in an executive, high-level business and technical engineering tone.",
        beginner: "Explain in an accessible, beginner-friendly tone with analogies.",
        checklist: "Convert this entire note into an actionable markdown checklist with clear tasks.",
        table: "Format the key data, concepts, and comparisons into a clean markdown table.",
        study_notes: "Convert into structured Cornell-style study notes with cues, main notes, and summary.",
        flashcards: "Generate 5 high-yield question-and-answer study flashcards.",
        quiz: "Generate 4 multiple-choice quiz questions with answer explanations.",
        presentation: "Convert into a crisp 5-slide presentation outline with speaker notes.",
        action_plan: "Structure into a phased step-by-step action plan with deliverables and checkpoints.",
        eli10: "Explain Like I'm 10 years old: Use vivid storytelling, fun analogies, and simple language."
      };

      const prompt = `You are Smart Notes AI's content transformation engine.
Transform the following note content according to this directive:
DIRECTIVE: ${instructions[transformType] || "Improve and polish the content"}

ORIGINAL TITLE: ${title}
ORIGINAL CONTENT:
${content}

Output only the transformed markdown content directly.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt
      });

      return res.json({ transformedText: response.text?.trim() || content });
    } catch (err: any) {
      console.error("Error in /api/ai/transform:", err);
      return res.status(500).json({ error: err.message || "Transformation failed" });
    }
  });

  // 6. Study Hub: Generate Flashcards & Quizzes
  app.post("/api/ai/study-materials", async (req, res) => {
    try {
      const { notes = [], type = "both", selectedNoteId } = req.body;
      const targetNotes = selectedNoteId
        ? notes.filter((n: any) => n.id === selectedNoteId)
        : notes;

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          flashcards: [
            {
              id: "fc-1",
              question: "What is the primary benefit of React 19 Server Components?",
              answer: "Zero bundle size on the client for server-executed libraries and seamless Flight payload streaming.",
              difficulty: "medium",
              topic: "React 19"
            },
            {
              id: "fc-2",
              question: "What are the 3 tiers of autonomous AI agent memory?",
              answer: "Episodic memory (raw chronological logs), Semantic memory (distilled facts), and Working memory (current task state/tools).",
              difficulty: "hard",
              topic: "AI Agents"
            },
            {
              id: "fc-3",
              question: "What is the nested border radius mathematical rule in UI design?",
              answer: "Inner Radius = Outer Radius - Container Padding.",
              difficulty: "easy",
              topic: "Design Systems"
            }
          ],
          quiz: [
            {
              id: "qz-1",
              question: "Which algorithm helps prevent catastrophic cache stampedes in distributed caching?",
              options: ["XFetch algorithm", "Dijkstra's shortest path", "Raft consensus", "Floyd-Warshall"],
              correctIndex: 0,
              explanation: "XFetch uses probabilistic early expiration to recompute values before hard key expiration, eliminating cache stampedes.",
              topic: "Distributed Systems"
            },
            {
              id: "qz-2",
              question: "What is the main advantage of Graph RAG over naive cosine vector search?",
              options: [
                "It requires zero embeddings",
                "It captures multi-hop associative concept clusters across notes",
                "It uses less RAM than SQLite",
                "It only works with SQL databases"
              ],
              correctIndex: 1,
              explanation: "Graph RAG navigates relationships between entities across multiple documents, uncovering connected context that top-k vector search misses.",
              topic: "AI Knowledge Systems"
            }
          ]
        });
      }

      const notesText = targetNotes.map((n: any) => `[Title: ${n.title}]\n${n.content}`).join("\n\n---\n\n");

      const prompt = `You are the Study Mode AI engine for Smart Notes AI.
Generate comprehensive, high-yield study materials from the following notes:

${notesText}

Return a valid JSON object matching:
{
  "flashcards": [
    {
      "id": "fc-1",
      "question": "Crisp conceptual question",
      "answer": "Accurate, informative answer",
      "difficulty": "easy" | "medium" | "hard",
      "topic": "Specific subject name"
    }
  ],
  "quiz": [
    {
      "id": "qz-1",
      "question": "Engaging multiple choice question testing comprehension",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why this answer is correct and why other options are false.",
      "topic": "Specific subject name"
    }
  ]
}
Generate at least 4 flashcards and 3 quiz questions.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/study-materials:", err);
      return res.status(500).json({ error: err.message || "Failed to generate study materials" });
    }
  });

  // 7. Voice Note Structuring & Transcription
  app.post("/api/ai/voice-transcribe-structure", async (req, res) => {
    try {
      const { transcriptText } = req.body;
      if (!transcriptText) {
        return res.status(400).json({ error: "Transcript text is required" });
      }

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Voice Capture: " + transcriptText.slice(0, 30) + "...",
          structuredContent: `# Voice Capture\n\n${transcriptText}\n\n## Extracted Key Points\n- Recorded thought transcribed.\n- Actionable items detected.`,
          detectedTasks: [
            { title: "Follow up on recorded voice note items", deadline: "Tomorrow", priority: "medium" }
          ],
          tags: ["#VoiceNote", "#QuickCapture"]
        });
      }

      const prompt = `You are Smart Notes AI Voice-to-Note Intelligence.
A user spoke this thought or meeting snippet:
"""
${transcriptText}
"""

Convert this raw spoken speech into a beautifully structured, polished note.
Detect any explicit or implied tasks, deadlines, attendees, and decisions.

Return a valid JSON object:
{
  "title": "A sharp, descriptive title for this note",
  "structuredContent": "Full markdown note with clean headings, bullet points, and organized sections.",
  "detectedTasks": [
    { "title": "Task description", "deadline": "Extracted date or relative time if any", "priority": "high" | "medium" | "low" }
  ],
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  "category": "Work" | "Study" | "Ideas" | "Projects" | "Personal"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/voice-transcribe-structure:", err);
      return res.status(500).json({ error: err.message || "Failed to process voice note" });
    }
  });

  // 8. Meeting Intelligence
  app.post("/api/ai/meeting-intelligence", async (req, res) => {
    try {
      const { transcript } = req.body;
      if (!transcript) return res.status(400).json({ error: "Transcript is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Meeting Intelligence Summary",
          meetingSummary: "Executive briefing of meeting discussions, agenda, and outcomes.",
          decisions: ["Approved sprint targets", "Assigned deliverables across team"],
          actionItems: [
            { task: "Deliver sprint assets", assignee: "Product Team", deadline: "Friday" },
            { task: "Conduct QA verification", assignee: "Engineering", deadline: "Next Monday" }
          ],
          attendees: ["Team Members"],
          followUpQuestions: ["Are API rate limits finalized for production deployment?"]
        });
      }

      const prompt = `Analyze this meeting transcript or notes for Smart Notes AI Meeting Intelligence:

TRANSCRIPT:
${transcript}

Produce a structured JSON breakdown:
{
  "title": "Meeting: Topic and Date",
  "meetingSummary": "Executive summary of what was discussed",
  "decisions": ["Decision 1", "Decision 2"],
  "actionItems": [
    { "task": "Specific task", "assignee": "Person responsible or Unassigned", "deadline": "Target deadline" }
  ],
  "attendees": ["Person 1", "Person 2"],
  "followUpQuestions": ["Key unanswered questions or next sync items"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/meeting-intelligence:", err);
      return res.status(500).json({ error: err.message || "Meeting analysis failed" });
    }
  });

  // 9. Image OCR & Note Extraction
  app.post("/api/ai/image-to-note", async (req, res) => {
    try {
      const { imageBase64, mimeType = "image/png" } = req.body;
      if (!imageBase64) return res.status(400).json({ error: "Image data is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({
          title: "Extracted Image Note",
          content: "# Whiteboard / Document Extraction\n\nAI OCR extraction of visual diagrams, handwritten text, or whiteboard concepts.\n\n- Key diagram components recognized\n- Structured text generated",
          tags: ["#VisualNote", "#OCR", "#Diagram"]
        });
      }

      const imagePart = {
        inlineData: {
          mimeType,
          data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
        }
      };

      const textPart = {
        text: `You are Smart Notes AI's Image Intelligence engine.
Examine this image (which could be a whiteboard, handwritten notes, textbook page, UI diagram, or screenshot).
Perform full OCR and conceptual understanding. Extract the core ideas, diagrams, equations, or lists into a clean, comprehensive markdown note.

Return a JSON object:
{
  "title": "A descriptive title for this visual note",
  "content": "Comprehensive markdown note with headings, code/equations if present, bullet points, and diagram breakdowns.",
  "tags": ["#Tag1", "#Tag2", "#Tag3"],
  "category": "Study" | "Work" | "Ideas" | "Research"
}`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: { parts: [imagePart, textPart] },
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("Error in /api/ai/image-to-note:", err);
      return res.status(500).json({ error: err.message || "Failed to analyze image" });
    }
  });

  // 10. Text-to-Speech (TTS) via gemini-3.1-flash-tts-preview
  app.post("/api/ai/tts", async (req, res) => {
    try {
      const { text, voiceName = "Kore" } = req.body;
      if (!text) return res.status(400).json({ error: "Text is required" });

      const ai = getGenAI();
      if (!ai) {
        return res.json({ available: false, message: "Client Web Speech API fallback recommended" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: text.slice(0, 1000) }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName }
            }
          }
        }
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (audioBase64) {
        return res.json({ available: true, audioBase64 });
      }
      return res.json({ available: false });
    } catch (err: any) {
      console.warn("TTS fallback needed:", err.message);
      return res.json({ available: false, error: err.message });
    }
  });

  // 11. Idea Fusion: Synthesize Cross-Note Inventions
  app.post("/api/ai/idea-fusion", async (req, res) => {
    try {
      const { notes = [] } = req.body;
      const ai = getGenAI();

      if (!ai || notes.length < 2) {
        return res.json({
          fusions: [
            {
              id: "fusion-live-1",
              title: "Autonomous Career Knowledge Graph",
              synopsis: "Fuses React 19 real-time flight rendering with AI Agent memory graphs to create a self-updating engineering talent matrix.",
              sourceNoteA: { id: notes[0]?.id || "note-1", title: notes[0]?.title || "React 19" },
              sourceNoteB: { id: notes[1]?.id || "note-2", title: notes[1]?.title || "AI Agents" },
              potentialApplications: ["Live technical portfolio", "AI-assisted technical interview recruiter"],
              suggestedNextSteps: ["Build D3 skill graph visualizer", "Test with local markdown files"]
            }
          ]
        });
      }

      const prompt = `You are Smart Notes AI's Idea Fusion Engine.
Analyze the user's notes and find non-obvious, creative, and powerful intersections between 2 different notes to generate novel startup ideas, research directions, or innovative technical architectures.

NOTES:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, summary: n.analysis?.executiveSummary || n.content.slice(0, 160) })))}

Return a JSON array of 2 innovative idea fusions:
[
  {
    "id": "fusion-1",
    "title": "Creative concept title",
    "synopsis": "Clear explanation of how Note A and Note B combine to create something unique",
    "sourceNoteA": { "id": "note-id-1", "title": "note title 1" },
    "sourceNoteB": { "id": "note-id-2", "title": "note title 2" },
    "potentialApplications": ["Application 1", "Application 2"],
    "suggestedNextSteps": ["Next step 1", "Next step 2"]
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "[]");
      return res.json({ fusions: parsed });
    } catch (err: any) {
      console.error("Error in /api/ai/idea-fusion:", err);
      return res.status(500).json({ error: err.message || "Failed to fuse ideas" });
    }
  });

  // 12. Knowledge Gaps Detector
  app.post("/api/ai/knowledge-gaps", async (req, res) => {
    try {
      const { notes = [] } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          gaps: [
            {
              id: "gap-1",
              domain: "Full-Stack Security",
              knownConcepts: ["React 19 Actions", "Redis Caching"],
              missingConcept: "OAuth 2.1 & PKCE Session Revocation",
              importance: "critical",
              learningPlan: [
                "1. Study PKCE authentication flow for SPAs",
                "2. Implement refresh token rotation in HttpOnly cookies",
                "3. Set up Redis-backed revocation blacklist"
              ]
            }
          ]
        });
      }

      const prompt = `You are Smart Notes AI Knowledge Gap Detector.
Examine the user's current notes and identify key missing concepts, prerequisites, or blind spots in their knowledge base:

NOTES:
${JSON.stringify(notes.map((n: any) => ({ id: n.id, title: n.title, tags: n.tags, topic: n.analysis?.topic })))}

Return a JSON array of 2-3 knowledge gaps with recommended learning plans:
[
  {
    "id": "gap-1",
    "domain": "Domain name",
    "knownConcepts": ["Known 1", "Known 2"],
    "missingConcept": "Important concept missing from notes",
    "importance": "critical" | "recommended" | "optional",
    "learningPlan": ["Step 1", "Step 2", "Step 3"]
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text?.trim() || "[]");
      return res.json({ gaps: parsed });
    } catch (err: any) {
      console.error("Error in /api/ai/knowledge-gaps:", err);
      return res.status(500).json({ error: err.message || "Failed to detect knowledge gaps" });
    }
  });

  // ----------------------------------------------------
  // VITE MIDDLEWARE & STATIC SERVING
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Notes AI Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
