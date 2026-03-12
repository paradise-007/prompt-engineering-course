import { useState, useEffect, useRef, useCallback } from "react";

// ─── CSS ──────────────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Serif+Display:ital@0;1&family=JetBrains+Mono:wght@400;500;700&display=swap');
:root {
  --coral:#FF6B35; --teal:#00D9FF; --violet:#B06EFF; --gold:#FFD700; --green:#34D399;
  --bg:#050508; --bg2:#0c0c14; --bg3:#12121e;
  --border:rgba(255,255,255,0.07); --text:#e8e8f0; --muted:#6b6b80;
}
*{box-sizing:border-box;margin:0;padding:0;}
body{background:var(--bg);color:var(--text);font-family:'DM Serif Display',Georgia,serif;overflow-x:hidden;}
::-webkit-scrollbar{width:5px;}
::-webkit-scrollbar-track{background:var(--bg);}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--coral),var(--violet));border-radius:3px;}

@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes scaleIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}
@keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-16px) rotate(6deg)}}
@keyframes floatUp{0%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(-100px) scale(0.4);opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shimmer{0%{background-position:200% center}100%{background-position:-200% center}}
@keyframes glowPulse{0%,100%{box-shadow:0 0 20px rgba(255,107,53,0.3)}50%{box-shadow:0 0 50px rgba(255,107,53,0.6),0 0 80px rgba(176,110,255,0.3)}}
@keyframes nebula{0%,100%{opacity:0.4;transform:scale(1)}50%{opacity:0.65;transform:scale(1.08)}}
@keyframes confettiFall{0%{transform:translateY(-10px) rotate(0deg) scale(1);opacity:1}100%{transform:translateY(110vh) rotate(720deg) scale(0.5);opacity:0}}
@keyframes toastIn{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
@keyframes toastOut{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(80px)}}
@keyframes popIn{0%{transform:scale(0) rotate(-20deg)}70%{transform:scale(1.2) rotate(5deg)}100%{transform:scale(1) rotate(0)}}
@keyframes bounceIn{0%{transform:scale(0.3) translateY(30px);opacity:0}60%{transform:scale(1.1);opacity:1}80%{transform:scale(0.95)}100%{transform:scale(1)}}
@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}
@keyframes borderGlow{0%,100%{opacity:0.5}50%{opacity:1}}

.grad-text{background:linear-gradient(135deg,var(--coral),var(--violet),var(--teal));background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear infinite;}
.grad-text-gold{background:linear-gradient(135deg,#FFD700,#FF8C00,#FFD700);background-size:200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 3s linear infinite;}
.glass{background:rgba(12,12,20,0.75);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.08);}
.glow-btn{position:relative;transition:all 0.3s ease;overflow:hidden;}
.glow-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.15),transparent);opacity:0;transition:opacity 0.3s;}
.glow-btn:hover::before{opacity:1;}
.glow-btn:hover{transform:translateY(-2px);}
.glow-btn:active{transform:translateY(0);}
.mod-card{transition:all 0.25s ease;position:relative;}
.mod-card:hover{transform:translateX(5px);}
.fancy-input{transition:all 0.3s ease;background:rgba(255,255,255,0.04)!important;}
.fancy-input:focus{border-color:var(--coral)!important;box-shadow:0 0 0 3px rgba(255,107,53,0.15)!important;}
.tooltip-wrap{position:relative;}
.tooltip-wrap .tooltip{visibility:hidden;opacity:0;position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#1a1a2e;color:#ddd;font-size:11px;padding:5px 10px;border-radius:6px;white-space:nowrap;pointer-events:none;transition:opacity 0.2s;font-family:'JetBrains Mono',monospace;border:1px solid rgba(255,255,255,0.1);}
.tooltip-wrap:hover .tooltip{visibility:visible;opacity:1;}
`;

// ─── Users ────────────────────────────────────────────────────────────────────
const DEFAULT_USERS = [
  { username:"admin", password:"Admin@123", role:"admin", name:"Administrator",  avatar:"👑", xp:600 },
  { username:"alice", password:"Alice@456", role:"user",  name:"Alice Johnson",   avatar:"🦊", xp:240 },
  { username:"bob",   password:"Bob@789",   role:"user",  name:"Bob Smith",       avatar:"🐻", xp:120 },
  { username:"carol", password:"Carol@321", role:"user",  name:"Carol Williams",  avatar:"🦋", xp:360 },
];
const XP_PER_MODULE = 100;
const CELEBRATE = ["🎉","✨","🚀","💫","🌟","🎊","🔥","⚡","💥","🎯"];

// ─── Groq API (FREE — 14,400 req/day) ────────────────────────────────────────
// Get your free key at: https://console.groq.com → API Keys → Create
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;
async function callAI(msg, sys) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      max_tokens: 1000,
      messages: [
        { role: "system", content: sys },
        { role: "user", content: msg },
      ],
    }),
  });
  if (!r.ok) { const e = await r.json(); throw new Error(e?.error?.message || "API error"); }
  const d = await r.json();
  return d.choices?.[0]?.message?.content || "No response.";
}

// ─── Modules ──────────────────────────────────────────────────────────────────
const MODULES=[
  {id:1,title:"What Is Prompt Engineering?",emoji:"🧠",duration:"5 min",color:"#FF6B35",glow:"rgba(255,107,53,0.4)",
   concept:`Prompt engineering is the craft of communicating with AI models effectively. Think of it like learning a new language — but instead of grammar rules, you're learning how to structure your thoughts so an AI understands your intent precisely.\n\nA prompt is simply your input to the model. The model's output quality is directly shaped by the quality of your prompt. Better prompts → better results. Always.\n\n**The core insight:** AI models are next-token predictors. They complete patterns. Your job is to set up a pattern that naturally leads to the output you want.`,
   badPrompt:"Write something about climate change.",
   goodPrompt:"Write a 3-paragraph explainer for a 10-year-old about why climate change matters, using a relatable analogy in the first paragraph and ending with one concrete action they can take.",
   lesson:"Vague prompts get vague answers. Specific prompts get specific answers.",
   exercise:{task:"You want a recipe for a healthy dinner. Transform this vague prompt into a specific one.",starterPrompt:"Give me a dinner recipe.",hint:"Think: dietary needs, time constraints, skill level, number of people, cuisine type...",evalCriteria:"The prompt should be more specific. Look for details like dietary preferences, time, servings, cuisine, or skill level."}},
  {id:2,title:"Role & Context Setting",emoji:"🎭",duration:"6 min",color:"#00D9FF",glow:"rgba(0,217,255,0.4)",
   concept:`One of the most powerful techniques is giving the AI a **role** and **context** before your request. This primes the model to respond from a specific perspective, with the appropriate tone, depth, and vocabulary.\n\n**Role** = Who is the AI? (e.g., "You are a senior UX designer...")\n**Context** = What's the situation? (e.g., "You're reviewing a startup's onboarding flow...")\n**Audience** = Who is this for? (e.g., "...for a non-technical founder.")\n\nWhen you define these three elements, the model's entire framing shifts. It stops being a generic assistant and becomes a specialized one.`,
   badPrompt:"Explain machine learning.",
   goodPrompt:"You are a patient teacher explaining concepts to curious beginners. A high school student with no math background just asked: 'What is machine learning?' Give a friendly, intuitive explanation using only everyday analogies — no equations or jargon.",
   lesson:"Roles + context dramatically narrow the space of possible responses, steering the model toward exactly what you need.",
   exercise:{task:"You need feedback on a business email you wrote. Write a prompt that sets up the right role and context.",starterPrompt:"Review my email.",hint:"Think: What expert should review it? What's the email for? What specific feedback do you need?",evalCriteria:"Assigns a role, gives context about what the email is for, and specifies the kind of feedback needed."}},
  {id:3,title:"Few-Shot Examples",emoji:"🎯",duration:"7 min",color:"#B06EFF",glow:"rgba(176,110,255,0.4)",
   concept:`**Few-shot prompting** means showing the model examples of the input-output pattern you want, before giving it your actual request. Instead of *describing* what you want, you *demonstrate* it.\n\nThis is incredibly powerful because:\n- It eliminates ambiguity about format\n- It calibrates tone, length, and style\n- It communicates nuances that are hard to put into words\n\nYou're essentially teaching the model your personal style guide by example.\n\n**Structure:**\nInput: [example] → Output: [example]\nInput: [your input] → Output: ← model fills this in`,
   badPrompt:"Write product descriptions for my store.",
   goodPrompt:`Write product descriptions in this style:\n\nProduct: Wool Blanket\nDescription: Wrap yourself in something that feels like a hug from your childhood. Hand-loomed from 100% Merino wool — it looks better with every wash.\n\nProduct: Ceramic Mug\nDescription: This isn't your office mug. It's the one you reach for on slow Sunday mornings. Wheel-thrown. Imperfectly perfect.\n\nNow write a description for: Leather Journal`,
   lesson:"Examples do more than words. Show, don't just tell.",
   exercise:{task:"You want tweet-length summaries of news articles in a punchy, witty style. Write a few-shot prompt.",starterPrompt:"Summarize news articles as tweets.",hint:"Provide 2 example input→output pairs in the desired style, then give your actual article.",evalCriteria:"Includes at least one example of input→output in the desired style before the actual request."}},
  {id:4,title:"Chain of Thought",emoji:"⛓️",duration:"8 min",color:"#34D399",glow:"rgba(52,211,153,0.4)",
   concept:`**Chain-of-thought (CoT) prompting** asks the model to reason step-by-step before giving a final answer. This dramatically improves performance on complex tasks — math, logic, multi-step analysis, decision-making.\n\nWhy it works: When a model is forced to show its reasoning, it catches its own errors mid-stream. It's like the difference between blurting out an answer vs. working through a problem on paper.\n\n**How to activate it:**\n- "Think step by step..."\n- "Walk me through your reasoning..."\n- "Before answering, break this down into steps..."\n- "First identify what kind of problem this is. Then..."`,
   badPrompt:"Should I accept this job offer?",
   goodPrompt:`I have a job offer to consider. Think through this step by step before giving a recommendation.\n\nOffer: 20% salary increase, longer commute, more senior title at a smaller company, new tech stack to learn. Current job: stable, good team, limited growth.\n\nStep 1: List key trade-offs across career, finances, lifestyle, and risk.\nStep 2: Identify which factors matter most for long-term satisfaction.\nStep 3: Note what information is missing.\nStep 4: Give a nuanced recommendation.`,
   lesson:"For complex decisions, force reasoning before conclusions. The process improves the outcome.",
   exercise:{task:"You want help debugging why your Python script is slow. Write a CoT prompt that forces systematic diagnosis.",starterPrompt:"Why is my Python script slow?",hint:"Ask the model to reason through potential causes methodically — I/O, loops, data structures, libraries.",evalCriteria:"Explicitly asks for step-by-step reasoning or a structured thought process before a conclusion."}},
  {id:5,title:"Output Formatting",emoji:"📐",duration:"5 min",color:"#FFD700",glow:"rgba(255,215,0,0.4)",
   concept:`AI models default to their best guess about format. But you can (and should) specify exactly what you want. Being explicit about structure saves editing time and makes outputs drop-in ready.\n\n**Format control techniques:**\n\n**Length:** "In exactly 3 sentences..." / "In under 100 words..."\n\n**Structure:** "Use these headers: [X, Y, Z]" / "Return as a numbered list" / "Respond as JSON with keys: title, summary, tags"\n\n**Tone:** "Casual and conversational" / "Formal, like a legal brief"\n\n**Constraints:** "Do not use bullet points" / "Avoid jargon" / "No disclaimers"`,
   badPrompt:"Summarize this meeting.",
   goodPrompt:`Summarize this meeting using exactly this structure:\n\n**TL;DR** (1 sentence — the single most important takeaway)\n\n**Decisions Made** (bullet list, each starting with an action verb)\n\n**Action Items** (table: Owner | Task | Deadline)\n\n**Open Questions** (numbered list of unresolved issues)\n\nKeep the entire summary under 250 words. Be specific — avoid vague phrases like "discussed X".`,
   lesson:"Define the shape of your output as precisely as the content.",
   exercise:{task:"You want to analyze a competitor's website. Write a prompt that specifies a structured, useful output format.",starterPrompt:"Analyze this competitor website.",hint:"What sections would be most useful? Headers? A scoring system? A comparison table?",evalCriteria:"Specifies a concrete output format — headers, sections, a table, specific fields, or length constraints."}},
  {id:6,title:"Iterative Refinement",emoji:"🔄",duration:"6 min",color:"#FF4DA6",glow:"rgba(255,77,166,0.4)",
   concept:`Prompt engineering is rarely one-shot. The best practitioners treat prompting as a **feedback loop**: run → evaluate → refine → repeat.\n\n**The refinement mindset:**\n- First output is a draft, not a final answer\n- Ask yourself: *What specifically is wrong or missing?*\n- Add constraints to fix each flaw\n- Use the output to improve the prompt, not just re-run it\n\n**Power techniques:**\n- **Self-critique:** "Now review your answer and improve the weakest part."\n- **Dial a dimension:** "Make this 50% more concise while keeping all key points."\n- **Contrast prompt:** "Give me the same analysis from a skeptic's perspective."\n- **Zoom in:** "Expand point #3 into a full paragraph."`,
   badPrompt:"(Running the same prompt over and over hoping for a different result)",
   goodPrompt:`[After receiving a first draft...]\n\nThis is a good start. Now refine it:\n1. The opening is too generic — rewrite it with a specific hook or surprising fact\n2. Point 2 is vague — add a concrete example or data point\n3. The conclusion feels rushed — expand it to 2 actionable sentences\n4. Make the tone slightly more conversational — less "report", more "smart friend"`,
   lesson:"Prompting is a conversation, not a transaction. Each exchange is data for the next.",
   exercise:{task:"Below is a mediocre AI output. Write a refinement prompt that improves it without starting over.",starterPrompt:`[AI wrote]: "Social media is important for businesses. It helps them reach customers and build their brand. Companies should post regularly and engage with followers. This can lead to more sales and better customer relationships."`,hint:"Be specific about what's weak (generic, no data, no examples). Tell it exactly how to fix each issue.",evalCriteria:"Identifies specific weaknesses and gives targeted instructions to fix them — not just 'make it better.'"}}
];

// ─── Floating Particles ───────────────────────────────────────────────────────
function FloatingParticles({emojis=["✨","💡","🔥","⚡","🧠","🎯","💫","🚀"],count=16}) {
  const p=useRef(Array.from({length:count},(_,i)=>({id:i,emoji:emojis[i%emojis.length],left:Math.random()*100,top:Math.random()*100,size:12+Math.random()*18,delay:Math.random()*5,dur:4+Math.random()*4,op:0.08+Math.random()*0.14}))).current;
  return(
    <div style={{position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:0}}>
      {p.map(x=>(
        <div key={x.id} style={{position:"absolute",left:`${x.left}%`,top:`${x.top}%`,fontSize:x.size,opacity:x.op,animation:`float ${x.dur}s ease-in-out ${x.delay}s infinite`,filter:"blur(0.5px)"}}>{x.emoji}</div>
      ))}
    </div>
  );
}

// ─── Confetti Burst ───────────────────────────────────────────────────────────
function ConfettiBurst({active,onDone}) {
  const pieces=useRef(Array.from({length:45},(_,i)=>({id:i,emoji:CELEBRATE[i%CELEBRATE.length],left:15+Math.random()*70,delay:Math.random()*0.9,size:14+Math.random()*22}))).current;
  useEffect(()=>{if(active){const t=setTimeout(onDone,3200);return()=>clearTimeout(t);}},[active,onDone]);
  if(!active)return null;
  return(
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:999,overflow:"hidden"}}>
      {pieces.map(p=>(
        <div key={p.id} style={{position:"absolute",left:`${p.left}%`,top:"-20px",fontSize:p.size,animation:`confettiFall ${1.4+Math.random()}s ease-in ${p.delay}s forwards`}}>{p.emoji}</div>
      ))}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({toasts,removeToast}) {
  const colors={success:"#34D399",error:"#ff4444",xp:"#FFD700",info:"#B06EFF"};
  const bgs={success:"linear-gradient(135deg,#0d2a1a,#0a1a0d)",error:"linear-gradient(135deg,#2a0d0d,#1a0808)",xp:"linear-gradient(135deg,#1a1200,#2a1e00)",info:"linear-gradient(135deg,#0d0d2a,#12122a)"};
  return(
    <div style={{position:"fixed",top:72,right:16,zIndex:998,display:"flex",flexDirection:"column",gap:8}}>
      {toasts.map(t=>(
        <div key={t.id} onClick={()=>removeToast(t.id)} style={{
          display:"flex",alignItems:"center",gap:10,background:bgs[t.type]||bgs.info,
          border:`1px solid ${colors[t.type]||colors.info}44`,
          borderRadius:14,padding:"12px 16px",cursor:"pointer",maxWidth:300,backdropFilter:"blur(20px)",
          animation:t.leaving?"toastOut 0.3s ease forwards":"toastIn 0.3s ease",
          boxShadow:`0 8px 32px rgba(0,0,0,0.4)`,
        }}>
          <span style={{fontSize:22}}>{t.icon}</span>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:"'Syne',sans-serif"}}>{t.title}</div>
            {t.msg&&<div style={{fontSize:11,color:"#aaa",marginTop:2,fontFamily:"'JetBrains Mono',monospace"}}>{t.msg}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts,setToasts]=useState([]);
  const add=useCallback(t=>{
    const id=Date.now();
    setToasts(p=>[...p,{id,...t}]);
    setTimeout(()=>setToasts(p=>p.map(x=>x.id===id?{...x,leaving:true}:x)),2700);
    setTimeout(()=>setToasts(p=>p.filter(x=>x.id!==id)),3000);
  },[]);
  const remove=useCallback(id=>setToasts(p=>p.filter(x=>x.id!==id)),[]);
  return{toasts,add,remove};
}

// ─── XP Bar ───────────────────────────────────────────────────────────────────
function XPBar({xp,maxXp=600}) {
  const pct=Math.min(100,(xp/maxXp)*100);
  const level=Math.floor(xp/100)+1;
  return(
    <div className="tooltip-wrap" style={{display:"flex",alignItems:"center",gap:7}}>
      <span className="tooltip">Level {level} · {xp}/{maxXp} XP</span>
      <span style={{fontSize:10,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>Lv.{level}</span>
      <div style={{width:68,height:5,background:"rgba(255,255,255,0.08)",borderRadius:3,overflow:"hidden"}}>
        <div style={{height:"100%",borderRadius:3,background:"linear-gradient(90deg,#FFD700,#FF8C00)",width:`${pct}%`,transition:"width 1s ease",boxShadow:"0 0 8px rgba(255,215,0,0.6)"}}/>
      </div>
      <span style={{fontSize:10,color:"#555",fontFamily:"'JetBrains Mono',monospace"}}>{xp}xp</span>
    </div>
  );
}

// ─── Nebula BG ────────────────────────────────────────────────────────────────
function NebulaBackground() {
  return(
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
      {[{w:600,h:600,c:"rgba(176,110,255,0.12)",t:"-200px",r:"-100px",d:"8s"},{w:500,h:500,c:"rgba(255,107,53,0.1)",b:"-150px",l:"-100px",d:"10s"},{w:400,h:400,c:"rgba(0,217,255,0.07)",top:"40%",left:"30%",d:"12s"}].map((n,i)=>(
        <div key={i} style={{position:"absolute",width:n.w,height:n.h,borderRadius:"50%",background:`radial-gradient(circle,${n.c} 0%,transparent 70%)`,top:n.t||n.top,bottom:n.b,right:n.r,left:n.l||n.left,animation:`nebula ${n.d} ease-in-out ${i*2}s infinite`}}/>
      ))}
    </div>
  );
}

// ─── Reusable InputField (must be top-level — never nested inside another component) ──
function InputField({ label, type, value, onChange, placeholder, icon, rightEl, mb = 16, onEnter }) {
  return (
    <div style={{ marginBottom: mb }}>
      <label style={{ fontSize:10, color:"var(--muted)", fontFamily:"'JetBrains Mono',monospace", letterSpacing:2, display:"block", marginBottom:7, textTransform:"uppercase" }}>{label}</label>
      <div style={{ position:"relative" }}>
        <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:16 }}>{icon}</span>
        <input
          className="fancy-input"
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && onEnter) onEnter(); }}
          placeholder={placeholder}
          style={{ width:"100%", padding:"11px 38px 11px 38px", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"#eee", fontFamily:"'JetBrains Mono',monospace", fontSize:13, outline:"none" }}
        />
        {rightEl && <div style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)" }}>{rightEl}</div>}
      </div>
    </div>
  );
}

// ─── Login & Signup ──────────────────────────────────────────────────────────
const AVATARS_POOL = ["🦊","🐻","🦋","🐉","🦁","🐺","🦅","🐸","🐼","🦄","🐯","🦉","🐲","🦚","🐬"];

function AuthScreen({users, onLogin, onSignup}) {
  const [tab, setTab]             = useState("login");   // "login" | "signup"
  // login fields
  const [username,  setUsername]  = useState("");
  const [password,  setPassword]  = useState("");
  // signup fields
  const [fullName,  setFullName]  = useState("");
  const [newUser,   setNewUser]   = useState("");
  const [newPw,     setNewPw]     = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  // ui state
  const [showPw,    setShowPw]    = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [error,     setError]     = useState("");
  const [success,   setSuccess]   = useState("");
  const [shaking,   setShaking]   = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [sparkles,  setSparkles]  = useState([]);

  const shake = () => { setShaking(true); setTimeout(() => setShaking(false), 600); };

  const switchTab = (t) => {
    setTab(t); setError(""); setSuccess("");
    setUsername(""); setPassword("");
    setFullName(""); setNewUser(""); setNewPw(""); setConfirmPw("");
  };

  // ── Login ──
  const handleLogin = async () => {
    if (!username.trim() || !password) { setError("Please fill in all fields."); shake(); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 420));
    const match = users.find(u => u.username === username.trim() && u.password === password);
    if (match) { setError(""); onLogin(match); }
    else { setError("Incorrect username or password."); shake(); }
    setLoading(false);
  };

  // ── Sign Up ──
  const handleSignup = async () => {
    setError(""); setSuccess("");
    if (!fullName.trim() || !newUser.trim() || !newPw || !confirmPw) {
      setError("All fields are required."); shake(); return;
    }
    if (newUser.trim().length < 3) {
      setError("Username must be at least 3 characters."); shake(); return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(newUser.trim())) {
      setError("Username may only contain letters, numbers and underscores."); shake(); return;
    }
    if (users.find(u => u.username === newUser.trim())) {
      setError(`Username "${newUser.trim()}" is already taken.`); shake(); return;
    }
    if (newPw.length < 6) {
      setError("Password must be at least 6 characters."); shake(); return;
    }
    if (newPw !== confirmPw) {
      setError("Passwords do not match."); shake(); return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const avatar = AVATARS_POOL[users.length % AVATARS_POOL.length];
    const created = { name: fullName.trim(), username: newUser.trim(), password: newPw, role: "user", avatar, xp: 0 };
    onSignup(created);
    setSuccess("Account created! You can now sign in.");
    setLoading(false);
    setTimeout(() => switchTab("login"), 1400);
  };

  const spawnSparkle = e => {
    const id = Date.now() + Math.random();
    const emoji = ["✨","💫","⚡","🔥","🚀"][Math.floor(Math.random() * 5)];
    setSparkles(p => [...p, { id, emoji, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY }]);
    setTimeout(() => setSparkles(p => p.filter(s => s.id !== id)), 900);
  };

  // password strength computed inline (no nested component)
  const strength = (() => {
    if (!newPw || tab !== "signup") return null;
    let score = 0;
    if (newPw.length >= 6)  score++;
    if (newPw.length >= 10) score++;
    if (/[A-Z]/.test(newPw)) score++;
    if (/[0-9]/.test(newPw)) score++;
    if (/[^a-zA-Z0-9]/.test(newPw)) score++;
    const labels = ["Weak","Fair","Good","Strong","Very Strong"];
    const colors = ["#ff4444","#ff8c00","#FFD700","#34D399","#00D9FF"];
    return { score, label: labels[Math.min(score-1,4)], color: colors[Math.min(score-1,4)] };
  })();

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", padding:24, position:"relative", overflow:"hidden" }}>
      <style>{GLOBAL_CSS}</style>
      <NebulaBackground/>
      <FloatingParticles/>

      <div style={{ width:"100%", maxWidth:420, position:"relative", zIndex:1, animation:"scaleIn 0.5s ease" }}>

        {/* Header */}
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:60, marginBottom:8, display:"inline-block", animation:"float 3s ease-in-out infinite", filter:"drop-shadow(0 0 24px rgba(255,107,53,0.65))" }}>🧠</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, marginBottom:5 }}>
            <span className="grad-text">PromptCraft</span>
          </h1>
          <p style={{ color:"var(--muted)", fontSize:12, fontFamily:"'JetBrains Mono',monospace" }}>
            {tab === "login" ? "Sign in to continue your journey" : "Create your free account"}
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{ display:"flex", background:"rgba(255,255,255,0.04)", border:"1px solid var(--border)", borderRadius:12, padding:4, marginBottom:20 }}>
          {[["login","🔑 Sign In"],["signup","✨ Sign Up"]].map(([t, label]) => (
            <button key={t} onClick={() => switchTab(t)} style={{
              flex:1, padding:"9px", border:"none", borderRadius:9, cursor:"pointer",
              fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, letterSpacing:0.3,
              transition:"all 0.25s ease",
              background: tab === t ? "linear-gradient(135deg,#FF6B35,#B06EFF)" : "transparent",
              color: tab === t ? "#fff" : "var(--muted)",
              boxShadow: tab === t ? "0 4px 16px rgba(255,107,53,0.35)" : "none",
            }}>{label}</button>
          ))}
        </div>

        {/* Card */}
        <div className="glass" style={{
          borderRadius:20, padding:28,
          animation: shaking ? "shake 0.5s ease" : "none",
          boxShadow:"0 24px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}>

          {/* ── LOGIN FORM ── */}
          {tab === "login" && (
            <>
              <InputField label="Username" type="text"     value={username} onChange={setUsername} placeholder="Your username" icon="👤" onEnter={handleLogin} />
              <InputField label="Password" type={showPw ? "text" : "password"} value={password}  onChange={setPassword}  placeholder="••••••••" icon="🔒" mb={20} onEnter={handleLogin}
                rightEl={<button onClick={() => setShowPw(s=>!s)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:15 }}>{showPw ? "🙈" : "👁️"}</button>}
              />
            </>
          )}

          {/* ── SIGNUP FORM ── */}
          {tab === "signup" && (
            <>
              <InputField label="Full Name" type="text" value={fullName} onChange={setFullName} placeholder="e.g. Jane Smith" icon="✏️" onEnter={handleSignup} />
              <InputField label="Username"  type="text" value={newUser}  onChange={setNewUser}  placeholder="e.g. jane_smith (letters, numbers, _)" icon="👤" onEnter={handleSignup} />
              <div style={{ marginBottom: 8 }}>
                <InputField label="Password" type={showNewPw ? "text" : "password"} value={newPw} onChange={setNewPw} placeholder="Min 6 characters" icon="🔒" mb={0} onEnter={handleSignup}
                  rightEl={<button onClick={() => setShowNewPw(s=>!s)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:15 }}>{showNewPw ? "🙈" : "👁️"}</button>}
                />
                {/* Password strength */}
                {strength && (
                  <div style={{ marginTop:7, display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ flex:1, height:3, background:"rgba(255,255,255,0.08)", borderRadius:2, overflow:"hidden" }}>
                      <div style={{ height:"100%", borderRadius:2, width:`${(strength.score/5)*100}%`, background:strength.color, transition:"all 0.4s ease" }}/>
                    </div>
                    <span style={{ fontSize:10, color:strength.color, fontFamily:"'JetBrains Mono',monospace", minWidth:70 }}>{strength.label}</span>
                  </div>
                )}
              </div>
              <InputField label="Confirm Password" type="password" value={confirmPw} onChange={setConfirmPw} placeholder="Re-enter password" icon="🔐" mb={20} onEnter={handleSignup} />
            </>
          )}

          {/* Error / Success messages */}
          {error && (
            <div style={{ background:"rgba(255,68,68,0.1)", border:"1px solid rgba(255,68,68,0.3)", borderRadius:10, padding:"10px 14px", marginBottom:14, fontSize:12, color:"#ff8888", fontFamily:"'JetBrains Mono',monospace", display:"flex", alignItems:"center", gap:8, animation:"fadeIn 0.3s ease" }}>
              <span>⚠️</span>{error}
            </div>
          )}
          {success && (
            <div style={{ background:"rgba(52,211,153,0.1)", border:"1px solid rgba(52,211,153,0.3)", borderRadius:10, padding:"10px 14px", marginBottom:14, fontSize:12, color:"#34D399", fontFamily:"'JetBrains Mono',monospace", display:"flex", alignItems:"center", gap:8, animation:"fadeIn 0.3s ease" }}>
              <span>✅</span>{success}
            </div>
          )}

          {/* Submit button */}
          <div style={{ position:"relative", overflow:"visible" }} onClick={spawnSparkle}>
            {sparkles.map(s => (
              <div key={s.id} style={{ position:"absolute", left:s.x, top:s.y, fontSize:18, pointerEvents:"none", animation:"floatUp 0.9s ease forwards", zIndex:10 }}>{s.emoji}</div>
            ))}
            <button className="glow-btn"
              onClick={tab === "login" ? handleLogin : handleSignup}
              disabled={loading}
              style={{ width:"100%", padding:"13px", cursor:loading ? "wait" : "pointer", background:"linear-gradient(135deg,#FF6B35,#B06EFF)", color:"#fff", border:"none", borderRadius:10, fontWeight:700, fontSize:14, fontFamily:"'Syne',sans-serif", letterSpacing:1, boxShadow:"0 4px 20px rgba(255,107,53,0.4)", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              {loading
                ? <><span style={{ animation:"spin 0.8s linear infinite", display:"inline-block" }}>⚙️</span>{tab === "login" ? "Signing in..." : "Creating account..."}</>
                : tab === "login" ? "Sign In →" : "Create Account →"
              }
            </button>
          </div>

          {/* Switch hint */}
          <p style={{ textAlign:"center", marginTop:16, fontSize:12, color:"var(--muted)", fontFamily:"'JetBrains Mono',monospace" }}>
            {tab === "login"
              ? <>New here?{" "}<span onClick={() => switchTab("signup")} style={{ color:"var(--coral)", cursor:"pointer", textDecoration:"underline" }}>Create an account</span></>
              : <>Already have an account?{" "}<span onClick={() => switchTab("login")} style={{ color:"var(--coral)", cursor:"pointer", textDecoration:"underline" }}>Sign in</span></>
            }
          </p>
        </div>

        {/* Demo accounts — usernames only, no passwords */}
        <div style={{ marginTop:14, background:"rgba(176,110,255,0.06)", border:"1px solid rgba(176,110,255,0.18)", borderRadius:14, padding:"14px 16px", backdropFilter:"blur(10px)" }}>
          <div style={{ fontSize:10, color:"#B06EFF", fontFamily:"'JetBrains Mono',monospace", letterSpacing:2, marginBottom:10, textTransform:"uppercase", display:"flex", alignItems:"center", gap:6 }}>
            <span>👥</span> Demo Accounts
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
            {DEFAULT_USERS.map(u => (
              <div key={u.username}
                onClick={() => { switchTab("login"); setUsername(u.username); }}
                style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer", padding:"7px 10px", borderRadius:8, transition:"background 0.2s", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.05)" }}
                onMouseEnter={e => e.currentTarget.style.background="rgba(176,110,255,0.1)"}
                onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,0.02)"}
              >
                <span style={{ fontSize:20 }}>{u.avatar}</span>
                <div>
                  <div style={{ color:"#ccc", fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{u.username}</div>
                  <div style={{ fontSize:9, color: u.role === "admin" ? "#FF6B35" : "#555", fontFamily:"'JetBrains Mono',monospace", textTransform:"uppercase", letterSpacing:1 }}>{u.role}</div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop:10, fontSize:10, color:"#444", fontFamily:"'JetBrains Mono',monospace", textAlign:"center" }}>
            Click to fill username · ask admin for password
          </p>
        </div>
      </div>
    </div>
  );
}


// ─── Admin Panel ──────────────────────────────────────────────────────────────
function AdminPanel({users,onAddUser,onClose,addToast}) {
  const [nm,setNm]=useState("");const [un,setUn]=useState("");const [pw,setPw]=useState("");const [role,setRole]=useState("user");
  const avatars=["🦊","🐻","🦋","🐉","🦁","🐺","🦅","🐸","🐼","🦄"];

  const handleAdd=()=>{
    if(!nm.trim()||!un.trim()||!pw.trim()){addToast({type:"error",icon:"⚠️",title:"Missing fields",msg:"All fields are required."});return;}
    if(users.find(u=>u.username===un.trim())){addToast({type:"error",icon:"❌",title:"Username taken",msg:`"${un}" already exists.`});return;}
    if(pw.length<6){addToast({type:"error",icon:"🔒",title:"Weak password",msg:"Minimum 6 characters required."});return;}
    onAddUser({name:nm.trim(),username:un.trim(),password:pw,role,avatar:avatars[users.length%avatars.length],xp:0});
    addToast({type:"success",icon:"✅",title:"User created!",msg:`${nm} has been added.`});
    setNm("");setUn("");setPw("");setRole("user");
  };

  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.78)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:24,backdropFilter:"blur(12px)",animation:"fadeIn 0.2s ease"}}>
      <div className="glass" style={{borderRadius:20,padding:28,width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto",animation:"scaleIn 0.3s ease",boxShadow:"0 40px 100px rgba(0,0,0,0.6)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <div>
            <h2 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:20,marginBottom:3}}><span className="grad-text-gold">👑 Admin Panel</span></h2>
            <p style={{fontSize:11,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace"}}>Manage course users</p>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",color:"#aaa",cursor:"pointer",width:36,height:36,borderRadius:10,fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(255,68,68,0.2)"}
            onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.06)"}
          >✕</button>
        </div>

        <div style={{marginBottom:22}}>
          <div style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>Active Users ({users.length})</div>
          <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:200,overflowY:"auto"}}>
            {users.map(u=>(
              <div key={u.username} style={{display:"flex",alignItems:"center",gap:10,background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 14px",border:"1px solid rgba(255,255,255,0.05)"}}>
                <span style={{fontSize:22}}>{u.avatar}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,color:"#ddd",fontFamily:"'Syne',sans-serif",fontWeight:600}}>{u.name}</div>
                  <div style={{fontSize:11,color:"#555",fontFamily:"'JetBrains Mono',monospace"}}>@{u.username}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:9,padding:"3px 9px",borderRadius:20,fontFamily:"'JetBrains Mono',monospace",background:u.role==="admin"?"rgba(255,107,53,0.15)":"rgba(255,255,255,0.05)",color:u.role==="admin"?"#FF6B35":"#888",border:`1px solid ${u.role==="admin"?"rgba(255,107,53,0.3)":"rgba(255,255,255,0.08)"}`}}>{u.role==="admin"?"👑 admin":"👤 user"}</div>
                  <div style={{fontSize:10,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>⭐ {u.xp} xp</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{borderTop:"1px solid var(--border)",paddingTop:20}}>
          <div style={{fontSize:10,color:"var(--coral)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>➕ New User</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
            {[["Full Name",nm,setNm,"e.g. Jane Doe"],["Username",un,setUn,"e.g. jane"]].map(([l,v,s,p])=>(
              <div key={l}>
                <label style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,display:"block",marginBottom:5,textTransform:"uppercase"}}>{l}</label>
                <input className="fancy-input" value={v} onChange={e=>s(e.target.value)} placeholder={p} style={{width:"100%",padding:"9px 12px",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,color:"#eee",fontFamily:"'JetBrains Mono',monospace",fontSize:12,outline:"none"}}/>
              </div>
            ))}
          </div>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,display:"block",marginBottom:5,textTransform:"uppercase"}}>Password</label>
            <input className="fancy-input" type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Min 6 characters" style={{width:"100%",padding:"9px 12px",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,color:"#eee",fontFamily:"'JetBrains Mono',monospace",fontSize:12,outline:"none"}}/>
          </div>
          <div style={{marginBottom:16}}>
            <label style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,display:"block",marginBottom:8,textTransform:"uppercase"}}>Role</label>
            <div style={{display:"flex",gap:8}}>
              {[["user","👤 User","#888"],["admin","👑 Admin","#FF6B35"]].map(([r,label,col])=>(
                <button key={r} onClick={()=>setRole(r)} style={{flex:1,padding:"9px",borderRadius:8,cursor:"pointer",fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:600,transition:"all 0.2s",border:role===r?`1px solid ${col}`:"1px solid rgba(255,255,255,0.1)",background:role===r?`${col}22`:"transparent",color:role===r?col:"#555"}}>{label}</button>
              ))}
            </div>
          </div>
          <button className="glow-btn" onClick={handleAdd} style={{width:"100%",padding:"11px",background:"linear-gradient(135deg,#FF6B35,#B06EFF)",color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13,fontFamily:"'Syne',sans-serif",letterSpacing:1}}>➕ Add User</button>
        </div>
      </div>
    </div>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({currentUser,onLogout,onOpenAdmin,showBack,onBack,moduleNum}) {
  return(
    <div style={{padding:"12px 22px",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,background:"rgba(5,5,8,0.88)",zIndex:50,backdropFilter:"blur(20px)"}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        {showBack
          ?<button onClick={onBack} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"#aaa",cursor:"pointer",padding:"6px 12px",borderRadius:8,fontSize:12,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.2s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.05)"}>← Map</button>
          :<div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:20}}>🧠</span><span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:14}} className="grad-text">PromptCraft</span></div>
        }
        {moduleNum&&<span style={{fontSize:11,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",background:"rgba(255,255,255,0.05)",padding:"3px 8px",borderRadius:6}}>Module {moduleNum}/{MODULES.length}</span>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <XPBar xp={currentUser.xp}/>
        <div style={{width:1,height:18,background:"rgba(255,255,255,0.07)"}}/>
        <div style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:20,padding:"5px 12px"}}>
          <span style={{fontSize:18}}>{currentUser.avatar}</span>
          <span style={{fontSize:12,color:"#ccc",fontFamily:"'JetBrains Mono',monospace"}}>{currentUser.username}</span>
          {currentUser.role==="admin"&&<span style={{fontSize:9,color:"#FF6B35",fontFamily:"'JetBrains Mono',monospace",background:"rgba(255,107,53,0.15)",padding:"1px 6px",borderRadius:10,border:"1px solid rgba(255,107,53,0.3)"}}>ADMIN</span>}
        </div>
        {currentUser.role==="admin"&&<button className="glow-btn" onClick={onOpenAdmin} style={{padding:"6px 13px",background:"rgba(255,215,0,0.08)",color:"#FFD700",border:"1px solid rgba(255,215,0,0.25)",borderRadius:10,cursor:"pointer",fontSize:11,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>👑 Users</button>}
        <button onClick={onLogout} style={{padding:"6px 12px",background:"transparent",color:"var(--muted)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,cursor:"pointer",fontSize:11,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.2s"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,68,68,0.1)";e.currentTarget.style.color="#ff8888";}} onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="var(--muted)";}}>Sign out</button>
      </div>
    </div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({current,total}) {
  return(
    <div style={{display:"flex",gap:5}}>
      {Array.from({length:total}).map((_,i)=>(
        <div key={i} style={{height:4,flex:1,borderRadius:2,background:i<current?"linear-gradient(90deg,var(--coral),var(--violet))":"rgba(255,255,255,0.08)",transition:"background 0.5s ease",boxShadow:i<current?"0 0 8px rgba(255,107,53,0.5)":"none"}}/>
      ))}
    </div>
  );
}

// ─── Module Card ──────────────────────────────────────────────────────────────
function ModuleCard({mod,isCompleted,isCurrent,onClick,index}) {
  const [hov,setHov]=useState(false);
  return(
    <div className="mod-card" onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{padding:"16px 20px",borderRadius:14,cursor:"pointer",border:isCurrent?`1px solid ${mod.color}55`:isCompleted?"1px solid rgba(52,211,153,0.2)":"1px solid var(--border)",background:isCurrent?`linear-gradient(135deg,${mod.color}12,${mod.color}05)`:isCompleted?"rgba(52,211,153,0.05)":"rgba(255,255,255,0.02)",opacity:!isCompleted&&!isCurrent?0.52:1,boxShadow:hov&&isCurrent?`0 8px 30px ${mod.glow}`:"none",animation:`fadeUp 0.4s ease ${index*0.06}s both`}}>
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <div style={{width:44,height:44,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,background:isCompleted?"linear-gradient(135deg,rgba(52,211,153,0.2),rgba(52,211,153,0.1))":`${mod.color}18`,border:isCompleted?"1px solid rgba(52,211,153,0.4)":`1px solid ${mod.color}33`,boxShadow:isCurrent?`0 0 20px ${mod.glow}`:"none",transition:"all 0.3s"}}>
          {isCompleted?<span style={{animation:"popIn 0.4s ease",display:"inline-block"}}>✅</span>:mod.emoji}
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:14,fontWeight:700,fontFamily:"'Syne',sans-serif",color:isCurrent?mod.color:isCompleted?"#34D399":"#888",marginBottom:4}}>{mod.title}</div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:11,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace"}}>⏱ {mod.duration}</span>
            <span style={{fontSize:11,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace"}}>+{XP_PER_MODULE} XP</span>
            {isCompleted&&<span style={{fontSize:10,color:"#34D399",fontFamily:"'JetBrains Mono',monospace",background:"rgba(52,211,153,0.1)",padding:"1px 7px",borderRadius:10}}>Done ✓</span>}
          </div>
        </div>
        <div style={{fontSize:20,color:isCurrent?mod.color:"#333",transition:"transform 0.2s",transform:hov?"translateX(5px)":"none"}}>→</div>
      </div>
    </div>
  );
}

// ─── Compare Panel ────────────────────────────────────────────────────────────
function ComparePanel({bad,good,color}) {
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,margin:"20px 0"}}>
      {[{label:"❌ Weak",text:bad,bg:"linear-gradient(135deg,#1e0a0a,#150606)",border:"rgba(255,68,68,0.3)"},{label:"✅ Strong",text:good,bg:`linear-gradient(135deg,${color}12,${color}06)`,border:`${color}44`}].map(({label,text,bg,border})=>(
        <div key={label} style={{background:bg,border:`1px solid ${border}`,borderRadius:12,padding:16,transition:"transform 0.2s,box-shadow 0.2s"}} onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.02)";e.currentTarget.style.boxShadow=`0 8px 24px ${border}`;}} onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="none";}}>
          <div style={{fontSize:10,fontWeight:700,color:label.includes("Weak")?"#ff6666":color,marginBottom:10,letterSpacing:1.5,textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace"}}>{label}</div>
          <div style={{fontSize:13,color:"#bbb",lineHeight:1.65,fontFamily:"'DM Serif Display',serif",fontStyle:"italic",whiteSpace:"pre-wrap"}}>"{text}"</div>
        </div>
      ))}
    </div>
  );
}

// ─── Exercise Panel ───────────────────────────────────────────────────────────
function ExercisePanel({exercise,color,addToast}) {
  const [prompt,setPrompt]=useState(exercise.starterPrompt);
  const [response,setResponse]=useState("");
  const [feedback,setFeedback]=useState("");
  const [loading,setLoading]=useState(false);
  const [fbLoading,setFbLoading]=useState(false);
  const [hint,setHint]=useState(false);
  const [visible,setVisible]=useState(false);

  const run=async()=>{
    if(!GROQ_KEY||GROQ_KEY==="your_groq_api_key_here"){addToast({type:"error",icon:"🔑",title:"API key missing",msg:"Add your Groq key to .env — free at console.groq.com"});return;}
    setLoading(true);setResponse("");setFeedback("");setVisible(false);
    try{const r=await callAI(prompt,"You are a helpful AI assistant. Respond naturally and helpfully.");setResponse(r);setTimeout(()=>setVisible(true),80);}
    catch(e){addToast({type:"error",icon:"💥",title:"API Error",msg:e.message});}
    setLoading(false);
  };

  const getFb=async()=>{
    setFbLoading(true);
    try{
      const fb=await callAI(`You are a prompt engineering instructor.\n\nEXERCISE: ${exercise.task}\nSTARTER: "${exercise.starterPrompt}"\nSTUDENT'S PROMPT: "${prompt}"\nAI RESPONSE: "${response}"\nCRITERIA: ${exercise.evalCriteria}\n\nGive 3-4 sentences of specific, encouraging feedback: 1) What improved vs the starter, 2) How well it meets the criteria, 3) One concrete suggestion to improve further.`,"You are an expert prompt engineering coach. Be encouraging, specific, and constructive.");
      setFeedback(fb);
      addToast({type:"success",icon:"🎓",title:"Feedback ready!",msg:"See the instructor's notes below."});
    }catch(e){addToast({type:"error",icon:"💥",title:"Error",msg:e.message});}
    setFbLoading(false);
  };

  return(
    <div style={{marginTop:24,borderRadius:16,overflow:"hidden",border:`1px solid ${color}33`,background:`linear-gradient(135deg,${color}08,transparent)`}}>
      <div style={{padding:"14px 18px",borderBottom:`1px solid ${color}22`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:20}}>✏️</span>
          <div>
            <div style={{fontSize:12,fontWeight:700,color,fontFamily:"'Syne',sans-serif"}}>Live Exercise</div>
            <div style={{fontSize:11,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace"}}>Write and test your prompt</div>
          </div>
        </div>
        <button onClick={()=>setHint(s=>!s)} style={{padding:"5px 12px",background:hint?"rgba(255,215,0,0.15)":"rgba(255,255,255,0.05)",border:`1px solid ${hint?"rgba(255,215,0,0.4)":"rgba(255,255,255,0.1)"}`,color:hint?"#FFD700":"#666",borderRadius:8,cursor:"pointer",fontSize:11,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.2s"}}>💡 {hint?"Hide":"Hint"}</button>
      </div>
      <div style={{padding:18}}>
        <div style={{fontSize:14,color:"#ddd",marginBottom:8,fontFamily:"'DM Serif Display',serif",lineHeight:1.6}}>{exercise.task}</div>
        {hint&&<div style={{background:"rgba(255,215,0,0.07)",border:"1px solid rgba(255,215,0,0.2)",borderRadius:10,padding:"10px 14px",marginBottom:12,fontSize:12,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace",lineHeight:1.6,animation:"fadeIn 0.3s ease"}}>💡 {exercise.hint}</div>}

        <div style={{position:"relative"}}>
          <textarea value={prompt} onChange={e=>setPrompt(e.target.value)}
            style={{width:"100%",minHeight:110,background:"rgba(0,0,0,0.4)",border:`1px solid ${color}33`,borderRadius:10,color:"#eee",fontFamily:"'JetBrains Mono',monospace",fontSize:13,padding:"12px 14px",resize:"vertical",outline:"none",lineHeight:1.65,transition:"border-color 0.3s,box-shadow 0.3s"}}
            onFocus={e=>{e.target.style.borderColor=color;e.target.style.boxShadow=`0 0 0 3px ${color}22`;}}
            onBlur={e=>{e.target.style.borderColor=`${color}33`;e.target.style.boxShadow="none";}}
          />
          <div style={{position:"absolute",bottom:10,right:12,fontSize:10,color:"#333",fontFamily:"'JetBrains Mono',monospace"}}>{prompt.length}c</div>
        </div>

        <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
          <button className="glow-btn" onClick={run} disabled={loading||!prompt.trim()} style={{padding:"9px 20px",background:`linear-gradient(135deg,${color},${color}99)`,color:"#000",border:"none",borderRadius:9,cursor:loading?"wait":"pointer",fontWeight:700,fontSize:12,fontFamily:"'Syne',sans-serif",opacity:loading?0.7:1,display:"flex",alignItems:"center",gap:6}}>
            {loading?<><span style={{animation:"spin 0.8s linear infinite",display:"inline-block"}}>⚙️</span>Running...</>:"▶ Run Prompt"}
          </button>
          {response&&<button className="glow-btn" onClick={getFb} disabled={fbLoading} style={{padding:"9px 18px",background:"transparent",color,border:`1px solid ${color}55`,borderRadius:9,cursor:fbLoading?"wait":"pointer",fontWeight:700,fontSize:12,fontFamily:"'Syne',sans-serif",opacity:fbLoading?0.7:1,display:"flex",alignItems:"center",gap:6}}>
            {fbLoading?<><span style={{animation:"spin 0.8s linear infinite",display:"inline-block"}}>🌀</span>Evaluating...</>:feedback?"♻️ Re-evaluate":"🎓 Get Feedback"}
          </button>}
          <button onClick={()=>{setPrompt(exercise.starterPrompt);setResponse("");setFeedback("");}} style={{padding:"9px 14px",background:"transparent",color:"#444",border:"1px solid rgba(255,255,255,0.07)",borderRadius:9,cursor:"pointer",fontSize:11,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.2s"}} onMouseEnter={e=>e.currentTarget.style.color="#aaa"} onMouseLeave={e=>e.currentTarget.style.color="#444"}>↺ Reset</button>
        </div>

        {(loading||response)&&(
          <div style={{marginTop:16,background:"rgba(0,0,0,0.5)",borderRadius:12,border:"1px solid rgba(255,255,255,0.06)",overflow:"hidden",animation:"fadeUp 0.3s ease"}}>
            <div style={{padding:"9px 14px",borderBottom:"1px solid rgba(255,255,255,0.05)",display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:14}}>🤖</span>
              <span style={{fontSize:10,color:"#555",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,textTransform:"uppercase"}}>AI Response</span>
              {loading&&<span style={{marginLeft:"auto",fontSize:11,color:"#444",fontFamily:"'JetBrains Mono',monospace"}}>thinking…</span>}
            </div>
            <div style={{padding:14,fontSize:13,color:"#bbb",lineHeight:1.75,fontFamily:"'DM Serif Display',serif",whiteSpace:"pre-wrap",opacity:visible?1:0,transition:"opacity 0.5s ease"}}>
              {loading?"…":response}
            </div>
          </div>
        )}

        {feedback&&(
          <div style={{marginTop:12,background:`${color}0a`,borderRadius:12,border:`1px solid ${color}33`,overflow:"hidden",animation:"fadeUp 0.3s ease"}}>
            <div style={{padding:"9px 14px",borderBottom:`1px solid ${color}22`,display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:16}}>🎓</span>
              <span style={{fontSize:10,color,fontFamily:"'JetBrains Mono',monospace",letterSpacing:1,textTransform:"uppercase",fontWeight:700}}>Instructor Feedback</span>
              <span style={{marginLeft:"auto",fontSize:12,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace"}}>+10 XP</span>
            </div>
            <div style={{padding:14,fontSize:13.5,color:"#ccc",lineHeight:1.8,fontFamily:"'DM Serif Display',serif",whiteSpace:"pre-wrap"}}>{feedback}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Markdown ─────────────────────────────────────────────────────────────────
function parseMarkdown(text) {
  return text.split("\n\n").map((p,i)=>{
    const f=p.replace(/\*\*(.*?)\*\*/g,"<strong style='color:#fff;font-family:Syne,sans-serif'>$1</strong>").replace(/\*(.*?)\*/g,"<em style='color:#ccc'>$1</em>").replace(/^- (.+)$/gm,`<span style='display:block;padding-left:16px;margin-top:5px'><span style='color:var(--coral);margin-right:6px'>▸</span>$1</span>`);
    return `<p key=${i} style="margin:0 0 14px 0;line-height:1.85">${f}</p>`;
  }).join("");
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [users,setUsers]=useState(DEFAULT_USERS);
  const [currentUser,setCurrentUser]=useState(null);
  const [showAdmin,setShowAdmin]=useState(false);
  const [currentModule,setCurrentModule]=useState(0);
  const [completedModules,setCompletedModules]=useState([]);
  const [view,setView]=useState("home");
  const [confetti,setConfetti]=useState(false);
  const {toasts,add:addToast,remove:removeToast}=useToast();
  const mod=MODULES[currentModule];

  const handleLogin=user=>{setCurrentUser(user);addToast({type:"success",icon:user.avatar,title:`Welcome, ${user.name.split(" ")[0]}!`,msg:`${user.xp} XP · Keep learning 🚀`});};
  const handleLogout=()=>{setCurrentUser(null);setView("home");setCompletedModules([]);setCurrentModule(0);};
  const handleAddUser=u=>setUsers(p=>[...p,u]);
  const handleSignup=u=>{setUsers(p=>[...p,u]);};
  const goToModule=idx=>{setCurrentModule(idx);setView("lesson");window.scrollTo(0,0);};
  const completeAndNext=()=>{
    if(!completedModules.includes(currentModule)){
      setCompletedModules(p=>[...p,currentModule]);
      setCurrentUser(p=>({...p,xp:p.xp+XP_PER_MODULE}));
      setUsers(p=>p.map(u=>u.username===currentUser.username?{...u,xp:u.xp+XP_PER_MODULE}:u));
      setConfetti(true);
      addToast({type:"xp",icon:"⭐",title:`+${XP_PER_MODULE} XP earned!`,msg:mod.title});
    }
    if(currentModule<MODULES.length-1){setCurrentModule(currentModule+1);window.scrollTo(0,0);}
    else setView("complete");
  };

  if(!currentUser)return<AuthScreen users={users} onLogin={handleLogin} onSignup={handleSignup}/>;

  // ── Complete ──
  if(view==="complete") return(
    <div style={{minHeight:"100vh",background:"var(--bg)",position:"relative",overflow:"hidden"}}>
      <style>{GLOBAL_CSS}</style><NebulaBackground/><Toast toasts={toasts} removeToast={removeToast}/><ConfettiBurst active={confetti} onDone={()=>setConfetti(false)}/>
      <Navbar currentUser={currentUser} onLogout={handleLogout} onOpenAdmin={()=>setShowAdmin(true)}/>
      {showAdmin&&<AdminPanel users={users} onAddUser={handleAddUser} onClose={()=>setShowAdmin(false)} addToast={addToast}/>}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"calc(100vh - 56px)",padding:40,position:"relative",zIndex:1}}>
        <div style={{textAlign:"center",maxWidth:520,animation:"bounceIn 0.6s ease"}}>
          <div style={{fontSize:80,marginBottom:16,display:"inline-block",animation:"float 3s ease-in-out infinite",filter:"drop-shadow(0 0 30px rgba(255,215,0,0.5))"}}>🏆</div>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:34,marginBottom:10}}><span className="grad-text-gold">Course Complete!</span></h1>
          <p style={{fontSize:17,color:"#666",fontFamily:"'Syne',sans-serif",marginBottom:24}}>Outstanding work, {currentUser.name.split(" ")[0]}!</p>
          <div style={{display:"flex",justifyContent:"center",gap:14,marginBottom:28}}>
            {[["🧠","6 Modules","Mastered"],["⭐",`${currentUser.xp} XP`,"Earned"],["🎯","100%","Complete"]].map(([icon,v,l])=>(
              <div key={l} className="glass" style={{borderRadius:14,padding:"16px 18px",border:"1px solid rgba(255,215,0,0.15)",textAlign:"center",minWidth:100}}>
                <div style={{fontSize:26,marginBottom:6}}>{icon}</div>
                <div style={{fontSize:17,fontWeight:700,color:"#FFD700",fontFamily:"'Syne',sans-serif"}}>{v}</div>
                <div style={{fontSize:9,color:"#555",fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:1,marginTop:3}}>{l}</div>
              </div>
            ))}
          </div>
          <p style={{color:"#555",fontSize:14,lineHeight:1.7,fontFamily:"'DM Serif Display',serif",maxWidth:400,margin:"0 auto 28px"}}>Real mastery comes from practice — every AI interaction is an opportunity to sharpen your craft.</p>
          <button className="glow-btn" onClick={()=>{setCurrentModule(0);setView("home");}} style={{padding:"13px 32px",background:"linear-gradient(135deg,#FF6B35,#B06EFF)",color:"#fff",border:"none",borderRadius:12,cursor:"pointer",fontWeight:700,fontSize:15,fontFamily:"'Syne',sans-serif",letterSpacing:1}}>← Back to Course Map</button>
        </div>
      </div>
    </div>
  );

  // ── Lesson ──
  if(view==="lesson") return(
    <div style={{minHeight:"100vh",background:"var(--bg)",position:"relative"}}>
      <style>{GLOBAL_CSS}</style><NebulaBackground/><Toast toasts={toasts} removeToast={removeToast}/><ConfettiBurst active={confetti} onDone={()=>setConfetti(false)}/>
      <Navbar currentUser={currentUser} onLogout={handleLogout} onOpenAdmin={()=>setShowAdmin(true)} showBack onBack={()=>setView("home")} moduleNum={currentModule+1}/>
      {showAdmin&&<AdminPanel users={users} onAddUser={handleAddUser} onClose={()=>setShowAdmin(false)} addToast={addToast}/>}

      {/* Reading progress stripe */}
      <div style={{position:"fixed",top:55,left:0,right:0,height:2,zIndex:49,background:"rgba(255,255,255,0.04)"}}>
        <div style={{height:"100%",background:`linear-gradient(90deg,${mod.color},${mod.color}77)`,width:`${((currentModule)/MODULES.length)*100}%`,transition:"width 0.5s ease",boxShadow:`0 0 10px ${mod.glow}`}}/>
      </div>

      <div style={{maxWidth:740,margin:"0 auto",padding:"44px 24px 70px",position:"relative",zIndex:1,animation:"fadeUp 0.4s ease"}}>
        {/* Header */}
        <div style={{marginBottom:30}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{fontSize:10,color:mod.color,fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,textTransform:"uppercase",background:`${mod.color}15`,padding:"3px 10px",borderRadius:20,border:`1px solid ${mod.color}33`}}>Module {mod.id} · {mod.duration}</div>
            <div style={{fontSize:10,color:"#FFD700",fontFamily:"'JetBrains Mono',monospace",background:"rgba(255,215,0,0.08)",padding:"3px 10px",borderRadius:20,border:"1px solid rgba(255,215,0,0.2)"}}>+{XP_PER_MODULE} XP</div>
          </div>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:36,lineHeight:1.15,color:"#fff"}}>
            <span style={{marginRight:12}}>{mod.emoji}</span>{mod.title}
          </h1>
        </div>

        {/* Concept */}
        <div className="glass" style={{borderRadius:16,padding:24,border:`1px solid ${mod.color}22`,marginBottom:24,boxShadow:`inset 0 0 40px ${mod.color}08`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:3,height:18,background:`linear-gradient(180deg,${mod.color},transparent)`,borderRadius:2}}/>
            <span style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,textTransform:"uppercase"}}>The Concept</span>
          </div>
          <div style={{fontSize:15,color:"#c4c4d4",lineHeight:1.85,fontFamily:"'DM Serif Display',serif"}} dangerouslySetInnerHTML={{__html:parseMarkdown(mod.concept)}}/>
        </div>

        {/* Diff */}
        <div style={{fontSize:10,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",letterSpacing:2,textTransform:"uppercase",marginBottom:10,display:"flex",alignItems:"center",gap:8}}><span>⚡</span>See The Difference</div>
        <ComparePanel bad={mod.badPrompt} good={mod.goodPrompt} color={mod.color}/>

        {/* Lesson callout */}
        <div style={{background:`linear-gradient(135deg,${mod.color}18,${mod.color}08)`,border:`1px solid ${mod.color}44`,borderRadius:14,padding:"16px 20px",margin:"24px 0",display:"flex",gap:14,alignItems:"center",boxShadow:`0 8px 32px ${mod.glow}`}}>
          <div style={{fontSize:28,filter:`drop-shadow(0 0 10px ${mod.color})`}}>💡</div>
          <div style={{fontSize:15,color:mod.color,fontFamily:"'DM Serif Display',serif",fontStyle:"italic",lineHeight:1.65}}>{mod.lesson}</div>
        </div>

        {/* Exercise */}
        <ExercisePanel key={mod.id} exercise={mod.exercise} color={mod.color} addToast={addToast}/>

        {/* Nav */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:40,paddingTop:24,borderTop:"1px solid var(--border)"}}>
          <button onClick={()=>currentModule>0&&goToModule(currentModule-1)} disabled={currentModule===0}
            style={{padding:"10px 20px",background:"rgba(255,255,255,0.04)",color:currentModule>0?"#aaa":"#333",border:"1px solid var(--border)",borderRadius:10,cursor:currentModule>0?"pointer":"not-allowed",fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:600,transition:"all 0.2s"}}
            onMouseEnter={e=>{if(currentModule>0){e.currentTarget.style.background="rgba(255,255,255,0.08)";e.currentTarget.style.color="#fff";}}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";e.currentTarget.style.color=currentModule>0?"#aaa":"#333";}}
          >← Previous</button>
          {/* Dot nav */}
          <div style={{display:"flex",gap:6}}>
            {MODULES.map((_,i)=>(
              <div key={i} onClick={()=>goToModule(i)} style={{width:i===currentModule?20:7,height:7,borderRadius:4,cursor:"pointer",background:i===currentModule?`linear-gradient(90deg,${mod.color},${mod.color}88)`:completedModules.includes(i)?"#34D399":"rgba(255,255,255,0.13)",transition:"all 0.3s",boxShadow:i===currentModule?`0 0 10px ${mod.glow}`:"none"}}/>
            ))}
          </div>
          <button className="glow-btn" onClick={completeAndNext} style={{padding:"10px 24px",background:`linear-gradient(135deg,${mod.color},${mod.color}88)`,color:"#000",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:13,fontFamily:"'Syne',sans-serif"}}>
            {currentModule<MODULES.length-1?"Complete & Continue →":"Finish Course 🎓"}
          </button>
        </div>
      </div>
    </div>
  );

  // ── Home ──
  return(
    <div style={{minHeight:"100vh",background:"var(--bg)",position:"relative"}}>
      <style>{GLOBAL_CSS}</style><NebulaBackground/><FloatingParticles count={12}/><Toast toasts={toasts} removeToast={removeToast}/><ConfettiBurst active={confetti} onDone={()=>setConfetti(false)}/>
      <Navbar currentUser={currentUser} onLogout={handleLogout} onOpenAdmin={()=>setShowAdmin(true)}/>
      {showAdmin&&<AdminPanel users={users} onAddUser={handleAddUser} onClose={()=>setShowAdmin(false)} addToast={addToast}/>}

      <div style={{maxWidth:680,margin:"0 auto",padding:"48px 24px 80px",position:"relative",zIndex:1}}>

        {/* Welcome banner */}
        <div className="glass" style={{borderRadius:16,padding:"18px 22px",marginBottom:34,border:"1px solid rgba(255,255,255,0.06)",animation:"fadeUp 0.4s ease",background:"linear-gradient(135deg,rgba(255,107,53,0.08),rgba(176,110,255,0.05))",boxShadow:"0 8px 40px rgba(255,107,53,0.08)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:50,height:50,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,background:"rgba(255,107,53,0.1)",border:"1px solid rgba(255,107,53,0.2)",boxShadow:"0 0 20px rgba(255,107,53,0.15)",animation:"float 4s ease-in-out infinite"}}>{currentUser.avatar}</div>
            <div>
              <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:16,color:"#fff"}}>Welcome back, <span className="grad-text">{currentUser.name.split(" ")[0]}</span>!</div>
              <div style={{fontSize:12,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{completedModules.length===0?"Ready to start? Your journey begins below 🚀":`${completedModules.length}/${MODULES.length} complete · ${currentUser.xp} XP earned`}</div>
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:26,fontWeight:800,color:"#FFD700",fontFamily:"'Syne',sans-serif"}}>{currentUser.xp}</div>
            <div style={{fontSize:9,color:"#555",fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:1}}>XP Points</div>
          </div>
        </div>

        {/* Hero */}
        <div style={{textAlign:"center",marginBottom:38,animation:"fadeUp 0.5s ease 0.1s both"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,107,53,0.1)",border:"1px solid rgba(255,107,53,0.22)",borderRadius:20,padding:"5px 16px",fontSize:11,color:"#FF6B35",fontFamily:"'JetBrains Mono',monospace",letterSpacing:1.5,textTransform:"uppercase",marginBottom:16}}>
            <span style={{animation:"float 2s ease-in-out infinite",display:"inline-block"}}>✨</span>Interactive Course — Free
          </div>
          <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:42,lineHeight:1.1,letterSpacing:-1,marginBottom:14}}>
            The Art of<br/><span className="grad-text">Prompt Engineering</span>
          </h1>
          <p style={{color:"var(--muted)",fontSize:15,lineHeight:1.75,fontFamily:"'DM Serif Display',serif",maxWidth:420,margin:"0 auto"}}>Six modules, hands-on exercises, and live AI feedback on every prompt you write.</p>

          {/* Stats row */}
          <div style={{display:"flex",justifyContent:"center",gap:0,marginTop:22,background:"rgba(255,255,255,0.02)",border:"1px solid var(--border)",borderRadius:14,overflow:"hidden",maxWidth:380,margin:"22px auto 0"}}>
            {[["6","Modules","📚"],["Live","AI Feedback","🤖"],["~37","Minutes","⏱"],["600","XP Total","⭐"]].map(([v,l,icon],i)=>(
              <div key={l} style={{flex:1,padding:"13px 6px",textAlign:"center",borderRight:i<3?"1px solid var(--border)":"none"}}>
                <div style={{fontSize:9,marginBottom:3}}>{icon}</div>
                <div style={{fontSize:16,fontWeight:700,color:"#FF6B35",fontFamily:"'Syne',sans-serif"}}>{v}</div>
                <div style={{fontSize:9,color:"#444",fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:0.5,marginTop:1}}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* API warning */}
        {(!GROQ_KEY||GROQ_KEY==="your_groq_api_key_here")&&(
          <div style={{background:"rgba(255,165,0,0.06)",border:"1px solid rgba(255,165,0,0.22)",borderRadius:14,padding:"13px 17px",marginBottom:22,fontSize:12,color:"#FFA500",fontFamily:"'JetBrains Mono',monospace",lineHeight:1.7,display:"flex",gap:10,alignItems:"flex-start",animation:"fadeUp 0.4s ease 0.2s both"}}>
            <span style={{fontSize:17,flexShrink:0}}>⚠️</span>
            <div><strong>API key needed.</strong> Get your FREE Groq key at <strong>console.groq.com</strong> → API Keys → Create Key → rename <code>.env.example</code> → <code>.env</code> → paste key.</div>
          </div>
        )}

        {/* Progress */}
        {completedModules.length>0&&(
          <div className="glass" style={{borderRadius:14,padding:"15px 19px",marginBottom:20,border:"1px solid rgba(255,255,255,0.06)",animation:"fadeUp 0.4s ease 0.15s both"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:9}}>
              <span style={{fontSize:12,color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace"}}>Overall Progress</span>
              <span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace"}}><span style={{color:"#FF6B35"}}>{completedModules.length}</span><span style={{color:"#333"}}>/{MODULES.length} modules</span></span>
            </div>
            <ProgressBar current={completedModules.length} total={MODULES.length}/>
          </div>
        )}

        {/* Modules */}
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:30}}>
          {MODULES.map((m,i)=>(
            <ModuleCard key={m.id} mod={m} index={i}
              isCompleted={completedModules.includes(i)}
              isCurrent={i===Math.min(completedModules.length,MODULES.length-1)}
              onClick={()=>goToModule(i)}
            />
          ))}
        </div>

        {/* CTA */}
        <div style={{textAlign:"center",animation:"fadeUp 0.4s ease 0.35s both"}}>
          <button className="glow-btn" onClick={()=>goToModule(Math.min(completedModules.length,MODULES.length-1))} style={{
            padding:"15px 40px",
            background:"linear-gradient(135deg,#FF6B35,#B06EFF,#00D9FF)",backgroundSize:"200%",
            color:"#fff",border:"none",borderRadius:14,cursor:"pointer",fontWeight:800,fontSize:16,
            fontFamily:"'Syne',sans-serif",letterSpacing:0.5,
            animation:"shimmer 3s linear infinite,glowPulse 2.5s ease-in-out infinite",
            boxShadow:"0 8px 40px rgba(255,107,53,0.3)",
          }}>
            {completedModules.length===0?"🚀 Begin Module 1":completedModules.length<MODULES.length?`▶ Continue → Module ${completedModules.length+1}`:"✅ Review Course"}
          </button>
          {completedModules.length===0&&<p style={{marginTop:10,fontSize:11,color:"#333",fontFamily:"'JetBrains Mono',monospace"}}>~37 minutes · 600 XP available · No cost</p>}
        </div>
      </div>
    </div>
  );
}
