<div align="center">

# 🎙️ Vaani — Voice-First Student Development Platform

**Every Student's Achievement Deserves to Be Heard.**

A voice-first, AI-powered platform that enables teachers to record spoken observations about student achievements, automatically extracts structured data using Gemini AI, and creates a verified talent discovery system for Indian schools.

[Live Demo](https://vaani.veerakowshikkatam.workers.dev) · [AI Studio App](https://ai.studio/apps/e833bdce-e4fd-47ee-b109-f822d846d4fa)

</div>

---

## ✨ Features

- 🎤 **Voice-First Observation** — Teachers record voice notes; Gemini AI extracts student names, categories, and achievement details
- 🌐 **Multilingual Support** — Works with English, Hindi, Telugu, and mixed-language input
- ✅ **Teacher Verification** — Every AI-extracted observation is reviewed and approved before publishing
- 📊 **Talent Discovery Dashboard** — Visual analytics to discover hidden talents across categories
- 👨‍👩‍👧 **Parent Portal** — Parents can view verified achievements and ask AI-powered questions
- 🏫 **Multi-Role Views** — Dedicated interfaces for Teachers, Students, Parents, and Admins
- 📰 **Classroom Feed** — Social-media-style feed of student achievements with reactions
- 🔒 **Privacy-First** — All data is teacher-verified; no unreviewed AI output reaches students/parents

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS 4, Motion, Recharts, Lucide Icons |
| Backend | Express.js, Node.js |
| AI | Google Gemini 2.5 Flash (`@google/genai`) |
| Build | Vite 8, tsx |
| Deployment | Docker, Cloudflare Pages |

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
git clone https://github.com/<your-username>/vaani.git
cd vaani
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) — the app will start with mock AI data (no API key needed).

To enable real Gemini AI features, set your API key in `docker-compose.yml`:
```yaml
environment:
  - GEMINI_API_KEY=your_key_here
```

### Option 2: Local Development

**Prerequisites:** Node.js 20+

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

## 📁 Project Structure

```
vaani/
├── server.ts                  # Express API server + Vite integration
├── src/
│   ├── App.tsx                # Main app with role-based routing
│   ├── types.ts               # TypeScript type definitions
│   ├── services/api.ts        # API client functions
│   └── components/
│       ├── Navbar.tsx          # Navigation bar
│       ├── RoleSwitcher.tsx    # Role selection (Teacher/Student/Parent/Admin)
│       ├── teacher/            # Teacher views (Home, Voice Recorder, Review, History)
│       ├── student/            # Student portfolio view
│       ├── parent/             # Parent dashboard with AI chat
│       ├── feed/               # Classroom achievement feed
│       ├── insights/           # Talent discovery analytics
│       └── admin/              # Admin dashboard with audit logs
├── docker-compose.yml         # One-command Docker setup
├── Dockerfile                 # Multi-stage production build
└── .env.example               # Environment variable template
```

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | No | Google Gemini API key for AI features. App uses mock data if not set. |
| `PORT` | No | Server port (default: `3000`) |

> **Note:** The app starts and is fully functional without any API keys. AI-powered features (voice extraction, parent AI chat) will use intelligent mock responses when `GEMINI_API_KEY` is not set.

## 🏗️ How It Works

```
Teacher speaks into mic
        ↓
Browser captures audio → sends to /api/process-voice
        ↓
Gemini AI extracts: student name, category, achievement details
        ↓
Teacher reviews & verifies extracted observations
        ↓
Published to: Student Portfolio, Classroom Feed, Parent Dashboard
```

## 📄 License

Built for the Google AI Hackathon 2026.
