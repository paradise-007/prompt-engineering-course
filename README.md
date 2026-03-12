<div align="center">

<img src="https://raw.githubusercontent.com/twitter/twemoji/master/assets/svg/1f9e0.svg" width="80" height="80" alt="Brain emoji"/>

# PromptCraft — Interactive Prompt Engineering Course

**Learn to communicate with AI like a pro. Free. Interactive. Live AI feedback.**

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_Site-FF6B35?style=for-the-badge)](https://prompt-engineering-course.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-B06EFF?style=for-the-badge)](LICENSE)
[![Built With](https://img.shields.io/badge/Built_With-React_+_Vite-00D9FF?style=for-the-badge)](https://vitejs.dev)
[![AI Powered](https://img.shields.io/badge/AI-Groq_/_Llama_3-34D399?style=for-the-badge)](https://console.groq.com)

</div>

---

## ✨ What Is This?

**PromptCraft** is a fully interactive, web-based course that teaches you prompt engineering from scratch — the skill of getting the best possible results from AI models like ChatGPT, Claude, and Gemini.

Instead of just reading theory, you **write real prompts**, **run them against a live AI**, and **get instant instructor feedback** — all inside the browser.

> 🆓 100% free to run using the Groq API (14,400 requests/day, no credit card needed)

---

## 🎓 Course Modules

| # | Module | What You'll Learn |
|---|--------|-------------------|
| 🧠 1 | **What Is Prompt Engineering?** | Why prompt quality directly shapes output quality |
| 🎭 2 | **Role & Context Setting** | How to assign personas and frame situations |
| 🎯 3 | **Few-Shot Examples** | Teaching AI with input→output demonstrations |
| ⛓️ 4 | **Chain of Thought** | Forcing step-by-step reasoning for complex tasks |
| 📐 5 | **Output Formatting** | Controlling structure, length, tone, and format |
| 🔄 6 | **Iterative Refinement** | Treating prompting as a feedback loop |

Each module includes:
- 📖 A clear concept explanation
- ⚡ Side-by-side weak vs strong prompt comparison
- 💡 A distilled key lesson
- ✏️ A **live exercise** where you write prompts, run them, and get AI feedback

---

## 🖥️ Features

- 🔐 **Login system** — multi-user auth with role-based access (admin / user)
- 👑 **Admin panel** — add and manage users directly in the app
- ⭐ **XP & Level system** — earn 100 XP per completed module
- 🎉 **Confetti bursts** — celebrate every module completion
- 🌌 **Cosmic UI** — animated nebula background, floating emoji particles, glassmorphism cards
- 🔔 **Toast notifications** — real-time feedback for every action
- 📊 **Progress tracking** — visual progress bar across all modules
- 🤖 **Live AI exercises** — powered by Groq's Llama 3 (free tier)
- 🎓 **Instructor feedback** — AI evaluates your prompt against specific learning criteria
- 📱 **Responsive** — works on desktop and mobile

---

## 🚀 Quick Start (3 minutes)

### Prerequisites
- [Node.js 18+](https://nodejs.org) — download the LTS version
- A free [Groq API key](https://console.groq.com) — no credit card needed

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/prompt-engineering-course.git
cd prompt-engineering-course
```

### 2. Set up your free API key
```bash
# Rename the example env file
cp .env.example .env
```
Then open `.env` and paste your Groq key:
```env
VITE_GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
```
> Get your free key at **[console.groq.com](https://console.groq.com)** → API Keys → Create API Key

### 3. Install and run
```bash
npm install
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser 🎉

---

## 🔑 Default Login Credentials

| Avatar | Username | Password | Role |
|--------|----------|----------|------|
| 👑 | `admin` | `Admin@123` | Admin — can add users |
| 🦊 | `alice` | `Alice@456` | User |
| 🐻 | `bob` | `Bob@789` | User |
| 🦋 | `carol` | `Carol@321` | User |

> The admin account can add new users via the **👑 Users** button in the top navbar after logging in.

---

## 🌐 Deploy to Vercel (Free)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
3. Add environment variable:
   - **Name:** `VITE_GROQ_API_KEY`
   - **Value:** your Groq API key
4. Click **Deploy** — you get a free public URL in ~60 seconds

Your site auto-redeploys every time you `git push`. 🔄

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite 5 |
| **Styling** | Pure CSS-in-JS with custom animations |
| **Fonts** | Syne · DM Serif Display · JetBrains Mono |
| **AI** | Groq API (Llama 3.1 8B Instant) |
| **Auth** | In-memory role-based auth system |
| **Hosting** | Vercel (free tier) |

---

## 📁 Project Structure

```
prompt-engineering-course/
├── src/
│   ├── App.jsx          ← entire app (components, logic, styles)
│   └── main.jsx         ← React entry point
├── .env.example         ← rename to .env and add your API key
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 💡 Groq Free Tier

| | |
|-|-|
| 💰 Cost | **Free** — no credit card ever required |
| 📊 Daily Limit | **14,400 requests/day** (resets every 24 hours) |
| ⚡ Speed | Ultra-fast — responses in under 1 second |
| 🤖 Model | `llama-3.1-8b-instant` |

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- 🐛 Open an issue for bugs
- 💡 Suggest new course modules
- 🔧 Submit a pull request

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

Built with ❤️ using React, Vite, and Groq

⭐ **Star this repo if you found it useful!**

</div>
