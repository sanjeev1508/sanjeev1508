// Portfolio content. Sourced from the existing site and the resume; nothing here is invented.

export const EXPERIENCE = [
  {
    id: 'neogov', house: 'NeoGov', initial: 'N', role: 'SDE Intern', period: 'Nov 2026 – Present', color: '#8a1f1f',
    highlights: [
      'Diagnosed governance gaps in an AI coding agent and closed them with new rules and automated pre-commit checks.',
      'Built a self-improving feedback loop that scores PR rework and promotes recurring mistakes into validated rules.',
    ],
    domains: ['Agentic SDLC', 'Governance Rules', 'AI Agent Evaluation', 'PR Rework Scoring', 'Automated Code Review'],
  },
  {
    id: 'bgsw', house: 'BGSW', full: 'Bosch Global Software Technologies', initial: 'B', role: 'Student Trainee (AI Intern)', period: 'Jun 2026 – Oct 2026', color: '#3c5a54',
    highlights: [
      'Built a multi-agent pipeline with deterministic checks to classify static-analysis AOOB alarms in automotive C code.',
      'Built an n8n orchestration workflow that schedules and sends Outlook reminders for pending work items.',
    ],
    domains: ['Functional Safety', 'Static Analysis', 'Multi-Agent Triage', 'Automotive C Code', 'n8n Workflow Orchestration'],
  },
  {
    id: 'sq1', house: 'SQ1 Security', full: 'SQ1 Security Private Limited', link: 'https://sq1.security/', initial: 'S', role: 'AI & CyberSecurity Intern', period: 'May 2025 – Dec 2025 · 8 months', color: '#2f3f6a',
    highlights: [
      'Built RAG pipelines to analyze software vulnerabilities and map clinical entities to ICD diagnosis codes.',
      'Built MCP server integrations (tool wrappers) to orchestrate multiple AI tools through a unified LLM interface.',
    ],
    domains: ['RAG Systems', 'MCP Servers', 'Agentic Pipelines', 'CVE Intelligence', 'Biomedical NER → ICD Coding', 'Vector Search'],
  },
];

export const PROJECTS = [
  {
    id: 'model-deviation', title: 'Edge Extension — Model Deviation Summarizer', short: 'Model Deviation Summarizer', badge: 'LLM Alignment', cat: 'llm',
    problem: 'AI models drift away from what the user actually asked for as a conversation goes on.',
    desc: 'A local-first Edge browser extension with a FastAPI backend that analyzes AI conversations using vector alignment metrics and reconstructs optimized expert prompts to correct model deviation from user intent. Detects semantic drift across conversation turns and auto-generates corrective prompts.',
    flow: ['User Intent', 'Vector Alignment Engine', 'Drift Score', 'Corrective Prompt'],
    tags: ['JavaScript', 'FastAPI', 'Vector Alignment', 'LLM Tooling'],
    links: [{ label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/Model-Deviation-Summarizer' }],
  },
  {
    id: 'agentic-rag', title: 'Agentic RAG System', short: 'Agentic RAG System', badge: 'Agentic RAG', cat: 'llm',
    problem: 'Answering questions over uploaded documents, with orchestration kept separate from reasoning.',
    desc: 'A modular multi-agent RAG system where a Controller agent orchestrates a Reasoning agent to answer queries over uploaded documents — FAISS-based semantic search, SentenceTransformers embeddings, and a Streamlit UI, pluggable across NVIDIA and Groq LLM backends.',
    flow: ['Document Upload', 'Chunk + Embed (FAISS)', 'Controller Agent', 'Reasoning Agent'],
    tags: ['Python', 'Multi-Agent', 'FAISS', 'RAG', 'Streamlit'],
    links: [{ label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/agentic-rag-system' }],
  },
  {
    id: 'zeroday-soc', title: 'AI-Driven ZeroDay SOC Monitoring Tool', short: 'ZeroDay SOC Monitoring', badge: 'AI × Security', cat: 'sec',
    problem: 'Spotting zero-day patterns by matching incoming alerts semantically against stored threat embeddings.',
    desc: '4-agent modular SOC system: Log Collector → Threat Intel Scraper → Synthetic Attacker Generator → Alert Manager. Stores threat embeddings in Qdrant for real-time semantic alert matching and zero-day pattern detection.',
    flow: ['Log Collector', 'Threat Intel', 'Synthetic Attacker', 'Alert Manager'],
    tags: ['Multi-Agent', 'Qdrant', 'FastAPI', 'Python', 'LLM'],
    links: [{ label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/AI-Driven-ZeroDay-SOC-Monitoring-Tool' }],
  },
  {
    id: 'promptmasker', title: 'PromptMasker', short: 'PromptMasker', badge: 'PyPI Package', cat: 'sec',
    problem: 'Sensitive data leaking from raw text into LLM prompts, logs, or external services.',
    desc: "A prompt-sanitization utility that heuristically detects and masks sensitive data in raw text before it's sent to LLMs, logs, or external services — published on PyPI.",
    flow: null,
    tags: ['Python', 'PyPI', 'LLM Safety', 'Redaction'],
    links: [
      { label: 'PyPI', icon: 'fa-brands fa-python', href: 'https://pypi.org/project/promptmasker/' },
      { label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/promptmasker' },
    ],
  },
  {
    id: 'yara-dsl', title: 'yara-dsl', short: 'yara-dsl', badge: 'PyPI Package', cat: 'sec',
    problem: 'Producing YARA malware-detection rules that are guaranteed valid at construction time.',
    desc: 'A pure-Python DSL for building guaranteed-valid YARA malware-detection rules — construction-time semantic validation, cross-reference checking, and domain knowledge about PE/ELF files, with zero external dependencies. Published on PyPI.',
    flow: null,
    tags: ['Python', 'PyPI', 'YARA', 'Malware Detection'],
    links: [
      { label: 'PyPI', icon: 'fa-brands fa-python', href: 'https://pypi.org/project/yara-dsl/' },
      { label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/Yara-dsl' },
    ],
  },
  {
    id: 'td3', title: 'TD3-Based PI Gain Tuning', short: 'TD3 PI Gain Tuning', badge: 'RL × Control', cat: 'rl',
    problem: 'Tuning PI controller gains without exposing plant parameters to the learning agent.',
    desc: 'Applied Twin Delayed Deep Deterministic Policy Gradient (TD3) to auto-tune PI controller gains on a 2nd-order hydraulic actuator, without exposing plant parameters to the agent. Achieved 35% reduction in overshoot and 37% improvement in ITAE.',
    flow: null,
    metrics: [{ v: '35%', l: 'reduction in overshoot' }, { v: '37%', l: 'improvement in ITAE' }],
    tags: ['Python', 'PyTorch', 'Stable-Baselines3', 'Gymnasium'],
    links: [{ label: 'Code', icon: 'fa-brands fa-github', href: 'https://github.com/sanjeev1508/TD3-Based-PI-Gain-Tuning' }],
  },
];

// Skills regrouped from the existing inventory into the brief's categories.
export const VAULTS = [
  { id: 'ai', name: 'AI & Machine Learning', icon: 'fa-solid fa-brain', skills: ['Model Finetuning', 'NLP', 'GenAI', 'Prompt Engineering', 'Ollama'] },
  { id: 'agents', name: 'LLMs & Agentic Systems', icon: 'fa-solid fa-robot', skills: ['Agentic-AI', 'LangGraph', 'A2A Protocol', 'Multi-Agent Orchestration'] },
  { id: 'rag', name: 'RAG & Vector Databases', icon: 'fa-solid fa-layer-group', skills: ['RAG', 'Qdrant', 'pgvector', 'FAISS'] },
  { id: 'mcp', name: 'MCP & Tool Integrations', icon: 'fa-solid fa-puzzle-piece', skills: ['MCP', 'OAuth2 / REST', 'FastAPI', 'n8n'] },
  { id: 'sec', name: 'AI Security', icon: 'fa-solid fa-shield-halved', skills: ['LLM Safety', 'Prompt Redaction', 'YARA Rules', 'SOC Threat Detection'] },
  { id: 'lang', name: 'Programming Languages', icon: 'fa-solid fa-code', skills: ['Python', 'C', 'JavaScript', 'SQL'] },
  { id: 'cloud', name: 'Cloud, DevOps & Data Engineering', icon: 'fa-solid fa-cloud', skills: ['Docker', 'AWS', 'Git', 'CI/CD', 'Apache Kafka', 'PowerBI'] },
  { id: 'db', name: 'Databases & Infrastructure', icon: 'fa-solid fa-database', skills: ['MySQL', 'PostgreSQL', 'Firebase', 'Ontologies (OWL/RDF)'] },
];

export const EDUCATION = [
  {
    id: 'msc', tome: 'Tome I', degree: 'Integrated M.Sc. — Artificial Intelligence & Machine Learning',
    school: 'Coimbatore Institute of Technology', link: 'https://www.cit.edu.in/',
    period: '2022 — Present', status: 'Pursuing', facts: [['CGPA', '8.62 / 10'], ['Progress', 'Semester 8 of 10']],
  },
  {
    id: 'hsc', tome: 'Tome II', degree: 'Higher Secondary Education',
    school: 'Mahendra Matric Hr Sec School, Namakkal', link: 'https://mahendra.org/schools/mmhss_ka.html',
    period: '2021 — 2022', status: 'Completed', facts: [['Score', '89.4%']],
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'techstars', medal: 'gold', title: 'First Prize — TechStars Startup Weekend Sustainability', year: '2024', detail: 'First prize at the TechStars Startup Weekend, Sustainability edition.',
    link: 'https://www.linkedin.com/posts/sanjeevikumar-s-737951282_techstars-startupweekend-sustainability-activity-7142482068285865984-F1Vr?utm_source=share&utm_medium=member_desktop&rcm=ACoAAETW69sBcJHj5iMO27tws30WTqWk3NQYSoQ',
  },
  {
    id: 'impairathon', medal: 'gold', title: 'First Place — Impairathon 2024 by StartupTN', year: '2024', detail: 'First place at Impairathon 2024 by StartupTN, competing against 360+ teams nationally.',
    link: 'https://www.linkedin.com/posts/m-sc-artificial-intelligence-and-machine-learning-cit_mscaiml-studentachievement-proudmoment-ugcPost-7252703614400438272-xLOS?utm_source=share&utm_medium=member_desktop&rcm=ACoAAETW69sBcJHj5iMO27tws30WTqWk3NQYSoQ',
  },
  { id: 'shaastra', medal: 'silver', title: 'Finalist — Shaastra Programming Contest 2025', year: '2025', detail: 'Finalist in the Shaastra Programming Contest 2025 at IIT Madras.', link: null },
  { id: 'amazon', medal: 'gold', title: 'Selected & Completed — Amazon ML Summer School', year: '2026', detail: 'Selected for, and completed, the Amazon ML Summer School.', link: null },
];

export const STATS = [
  { n: 2, suffix: '', label: 'PyPI packages published', icon: 'fa-brands fa-python' },
  { n: 2, suffix: '', label: 'National wins', icon: 'fa-solid fa-trophy' },
  { n: 4, suffix: '+', label: 'AI security projects', icon: 'fa-solid fa-shield-halved' },
  { n: 14, suffix: '+', label: 'Months of experience', icon: 'fa-solid fa-hourglass-half' },
];

export const LEDGER = `sanjeev = {
  "shipped": [
    "2 PyPI packages",
    "Browser extension",
    "Multi-agent SOC tool"
  ],
  "wins": [
    "TechStars 2024",
    "Impairathon 2024 (360+ teams)"
  ],
  "reading_now": "Agent evaluation & governance papers",
  "open_to": "Full-time AI/ML + Agentic Systems roles"
}`;

export const CONTACT = {
  email: 'sanjeevikumar15@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sanjeevikumar-s-737951282/',
  github: 'https://github.com/sanjeev1508',
  resume: 'Sanjeevikumar_S_Resume.pdf',
};
