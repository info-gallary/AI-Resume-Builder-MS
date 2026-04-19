# 🤖 ResumeAI — AI-Powered Resume Builder

A full-stack resume builder application built with **Java Spring Boot microservices**, **Groq LLaMA AI**, and a **React** frontend.

## ✨ Features

- **AI-Powered Writing** — Generate professional summaries, enhance bullet points, and get skill suggestions powered by Groq LLaMA
- **Live Preview** — Split-pane editor with real-time resume preview
- **PDF Export** — Download professionally formatted PDF resumes
- **Microservice Architecture** — Separate Resume Service, AI Service, and API Gateway
- **Modern UI** — Dark mode, glassmorphism, gradient accents, micro-animations

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  React Frontend │────▶│   API Gateway    │────▶│ Resume Service  │
│    (port 5173)  │     │   (port 8080)    │     │  (port 8081)    │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                               │                        │
                               │                 ┌──────┴──────┐
                               │                 │  H2 Database │
                               ▼                 └─────────────┘
                        ┌──────────────────┐
                        │   AI Service     │────▶ Groq API (LLaMA)
                        │  (port 8082)     │
                        └──────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- **Java 21+** — [Download](https://www.oracle.com/java/technologies/downloads/)
- **Node.js 20+** — [Download](https://nodejs.org/)

### Setup

1. **Get a Groq API Key** (free):
   - Go to [console.groq.com](https://console.groq.com)
   - Sign up and create an API key

2. **Configure the API Key**:
   - Open `.env` in the project root
   - Replace `your-groq-api-key-here` with your actual key

3. **Run the app**:
   ```
   start.bat
   ```
   This will build all services and start everything automatically.

4. **Open** [http://localhost:5173](http://localhost:5173) in your browser

### Stop
```
stop.bat
```

## 📁 Project Structure

```
ResumeAI/
├── .env                    # Groq API key (edit this!)
├── start.bat               # One-click startup
├── stop.bat                # Stop all services
├── api-gateway/            # Spring Cloud Gateway (port 8080)
├── resume-service/         # Resume CRUD + PDF export (port 8081)
├── ai-service/             # Groq LLaMA integration (port 8082)
├── resume-frontend/        # React + Vite frontend (port 5173)
└── tools/                  # Maven (auto-included)
```

## 🔌 API Endpoints

### Resume Service (port 8081)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/resumes` | List all resumes |
| GET | `/api/resumes/{id}` | Get resume by ID |
| POST | `/api/resumes` | Create resume |
| PUT | `/api/resumes/{id}` | Update resume |
| DELETE | `/api/resumes/{id}` | Delete resume |
| GET | `/api/resumes/{id}/pdf` | Export as PDF |

### AI Service (port 8082)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-summary` | Generate professional summary |
| POST | `/api/ai/enhance-bullets` | Enhance experience bullet points |
| POST | `/api/ai/suggest-skills` | Suggest skills for target role |
| POST | `/api/ai/generate-project-description` | Generate project description |

## 🛠️ Tech Stack

- **Backend**: Java 21, Spring Boot 3.3, Spring Cloud Gateway
- **Database**: H2 (file-based, persistent)
- **AI**: Groq API with LLaMA 3.3 70B
- **Frontend**: React 18, Vite, React Router
- **PDF**: OpenPDF
