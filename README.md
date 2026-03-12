# 🧠 Prompt Engineering Course

An interactive, AI-powered course to learn prompt engineering — completely free using Groq.

---

## ⚡ Quick Setup (3 minutes)

### Step 1 — Install Node.js
Download from https://nodejs.org (pick the LTS version)

### Step 2 — Get your FREE Groq API Key
1. Go to **https://console.groq.com**
2. Sign up (free, no credit card needed)
3. Click **"API Keys"** in the left sidebar
4. Click **"Create API Key"**, name it anything, copy the key

### Step 3 — Configure your key
- Rename `.env.example` → `.env`
- Open `.env` and replace `your_groq_api_key_here` with your actual key:
  ```
  VITE_GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
  ```

### Step 4 — Install & Run
Open a terminal/PowerShell in this folder and run:
```bash
npm install
npm run dev
```

Then open your browser to: **http://localhost:5173** 🎉

---

## 🌐 Deploy Free on Vercel

1. Push this project to a GitHub repo
2. Go to https://vercel.com → sign in with GitHub
3. Import your repo (Vite is auto-detected, no config needed)
4. Go to **Settings → Environment Variables**, add:
   - Key: `VITE_GROQ_API_KEY`
   - Value: your Groq API key
5. Click **Deploy** → get a free public URL!

---

## 📚 Course Modules

1. 🧠 What Is Prompt Engineering?
2. 🎭 Role & Context Setting
3. 🎯 Few-Shot Examples
4. ⛓️ Chain of Thought
5. 📐 Output Formatting
6. 🔄 Iterative Refinement

Each module has a concept, weak vs strong prompt comparison, a key lesson, and a **live exercise** with real AI feedback.

---

## 🔑 Default Login Credentials

| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | Admin@123 | 👑 Admin |
| alice    | Alice@456 | 👤 User  |
| bob      | Bob@789   | 👤 User  |
| carol    | Carol@321 | 👤 User  |

Admin users can add new users from the top navbar after logging in.

---

## 💡 Groq Free Tier Limits
- **14,400 requests/day** — more than enough for learning
- **No credit card required**
- Model: Llama 3 8B (fast and capable)
