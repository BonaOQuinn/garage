export interface School {
  id: string
  name: string
  /** Image under public/. The frame shows the name until the file exists. */
  logo: string
  accent: string
  /** Where the frame hangs along the right wall (metres from the elevator, negative). */
  wallZ: number
  // Fill these in; empty fields are hidden in the popup.
  degree: string
  dates: string
  highlights: string[]
}

export const education: School[] = [
  {
    id: 'sdsu',
    name: 'San Diego State University',
    logo: '/images/sdsu.png',
    accent: '#c41230',
    wallZ: -6,
    degree: 'B.S. Computer Science, Math Minor',
    dates: '2025 – 2027 · Expected graduation May 2027',
    highlights: ['GPA: 3.5', 'Teaching assistant for CS 577: Principles of Data Science', 'Media outreach chair for AztecHacks 2027'],
  },
  {
    id: 'grossmont',
    name: 'Grossmont College',
    logo: '/images/grossmont.png',
    accent: '#00704a',
    wallZ: -9.5,
    degree: 'A.S. Computer Science',
    dates: 'Graduated May 2025',
    highlights: ["Vice President's List, Fall 2022"],
  },
]

export interface Experience {
  id: string
  company: string
  title: string
  dates: string
  overview: string
  role: string[]
  impact: string[]
  stack: string[]
  /** Optional links shown under Impact & Stack, such as a repo or a paper. */
  links?: { label: string; url: string }[]
  /** Suit model under public/models/ and the extra turn (radians) that makes it face the room. */
  suit: { model: string; turn: number }
}

/** Newest first: suits hang along the left wall in this order, starting nearest the elevator. */
export const experience: Experience[] = [
  {
    id: 'research',
    company: 'Neural Network Research',
    title: 'Undergraduate Researcher, with Salemeh Sakeh',
    dates: 'Oct 2026 - Dec 2026',
    overview:
      "Team research into whether adversarial images can manipulate what vision-language models say. We crafted attacks against the CLIP image encoder and tested them on LLaVA-1.5 and Qwen2.5-VL, comparing our results with Paredes La Torre's 2026 study, \"Adversarial attacks against Modern Vision-Language Models\".",
    role: [
      'Ran patch, pooled and spectral attacks on LLaVA and Qwen models to see whether their outputs could be manipulated.',
      'Built the CLIP embedding-disruption attack and its spectral variant, differentiable CLIP surrogate encoders, attack loss functions for Qwen2.5-VL and a differentiable preprocessing wrapper, across 7 merged pull requests.',
      'Wrote the transfer evaluation that scores clean and attacked images on both models, with a random-noise control at the same pixel budget.',
    ],
    impact: [
      'Spectral attack: 37.8% attack success on LLaVA-1.5, which shares the CLIP encoder, against 14.4% on Qwen2.5-VL (200 VQA v2 images, eps 8/255).',
      'Equal-budget random noise managed only 3.7% and 2.2%, so the damage comes from the attack, not the noise.',
      'Matches the pattern in Paredes La Torre (2026): LLaVA is far more vulnerable than Qwen2.5-VL.',
    ],
    stack: ['Python', 'PyTorch', 'CLIP ViT-L/14', 'LLaVA-1.5', 'Qwen2.5-VL', 'Hugging Face', 'VQA v2', 'GPU (JupyterHub)'],
    links: [
      { label: 'GitHub repo', url: 'https://github.com/andreimagn0/adversarial-attacks-for-vision-language-models' },
      { label: 'Related paper (arXiv)', url: 'https://arxiv.org/abs/2603.16960' },
    ],
    suit: { model: 'iron_man_nano_tech', turn: 0 },
  },
  {
    id: 'cohyric',
    company: 'Cohyric',
    title: 'Backend Engineer (Intern)',
    dates: 'Sep 2026 - Present',
    overview:
      'A Fall 2026 internship: my AI club team was brought on by Cohyric, which automates change orders for construction and landscaping companies. The goal of the system we are building is to cut the time between a change order request and the general contractor approving or denying it, because that delay feeds directly into cost overruns.',
    role: [
      'Developing a React Native and FastAPI app for contractors to document work changes with photos, route them to the office, and request client approval.',
      'Built backend endpoints for photo submission, office review, and approval decisions.',
      'Designing a retrieval-augmented generation (RAG) pipeline that uses an AI model and AWS-hosted knowledge bases to compare proposed changes with project scope and give the office context for review.',
    ],
    impact: [
      'In progress: aiming to shorten change order turnaround and reduce cost overruns.',
      'Running a Scrum/Agile rhythm to deliver consistently for weekly client meetings.',
    ],
    stack: ['React Native', 'FastAPI', 'AWS', 'Amazon Nova Pro', 'RAG', 'Scrum'],
    suit: { model: 'iron-man_mark_7', turn: 0 },
  },
  {
    id: 'wco',
    company: 'World Computing Organization (SDSU chapter)',
    title: 'Chief Technical Officer',
    dates: 'Aug 2026 - Present',
    overview:
      'This role showed me that one of my greatest strengths is connecting with people, making them comfortable, and leading them into technical innovation. I love public speaking and brainstorming with peers, and I carry that excitement all the way to production. It also taught me that I want to work closely with technical teams, stakeholders, and clients.',
    role: [
      'Collaborate with the executive board and industry professionals to design and host weekly meetings helping SDSU students use AI to be more competitive in their careers.',
      'Design and lead projects, workshops, and guest speaker lectures.',
      "Define and delegate each executive's responsibilities based on their strengths and weaknesses.",
    ],
    impact: ['Weekly meetings open to all SDSU students.', 'Agentic AI workshops, computer vision demos, and business strategy sessions.'],
    stack: ['Agentic AI', 'Computer vision', 'Business strategy', 'Public speaking', 'Leadership'],
    suit: { model: 'iron_man_suit_light__old_fortnite_asset', turn: 0 },
  },
  {
    id: 'brainstorm',
    company: 'Brainstorm.uno',
    title: 'Full Stack Engineer / AI Engineer / Agent Orchestration',
    dates: 'Jun 2026 - Present',
    overview:
      'A startup I donate my time to: a platform for entrepreneurs to connect, compete, and build together. The app rates a business idea on feasibility, marketability, and scalability, then provides a full roadmap. I build it entirely with AI agents (Claude, Codex) to get fluent in AI: not just better prompting, but running a team of agents with a good cost-to-intelligence ratio and knowing which agents and plugins suit each task.',
    role: [
      'Develop and maintain full-stack features spanning user interfaces, APIs, databases, and application security.',
      'Orchestrate parallel AI coding agents using Claude and ChatGPT to implement features, troubleshoot issues, and coordinate frontend and backend work.',
      'Integrate AI into application workflows, connecting model outputs with backend services and user-facing features.',
    ],
    impact: ['Ship an AI-powered startup ideation and collaboration platform using agent-driven development.'],
    stack: ['Claude', 'Codex', 'ChatGPT', 'APIs', 'Databases', 'Application security'],
    suit: { model: 'iron_man_suit_dark__old_fortnite_asset', turn: 0 },
  },
  {
    id: 'staysharp',
    company: 'StaySharpSD.com',
    title: 'Web Developer',
    dates: 'Dec 2025 - Feb 2026',
    overview:
      'I wanted to sell websites to small businesses nearby and found a barbershop on my own street without one. I built a front-end demo, drove down, and pitched it. I laid out a development plan with weekly meetings to show the owner new MVPs based on their feedback, and after a month I deployed StaySharpSD.com, which earns me recurring revenue.',
    role: [
      'Developed a full-stack web application for barbershop management and appointments.',
      'Created and maintain PostgreSQL tables for barbers, schedules, availability, and skills, connected to the booking interface through an Express REST API.',
    ],
    impact: ['Automating haircut appointments increased bookings by 25%.', 'Generates monthly recurring revenue.'],
    stack: ['PostgreSQL', 'Express', 'REST API', 'Full-stack web'],
    suit: { model: 'iron_man_tony_stark', turn: 0 },
  },
]

export type EnginePart = 'block' | 'battery' | 'turbo' | 'ecu'

/** What each clickable engine part reveals, in the order the panel lists them. */
export const enginePartInfo: { id: EnginePart; label: string; meaning: string }[] = [
  { id: 'block', label: 'Engine Block', meaning: 'Overview' },
  { id: 'battery', label: 'Battery', meaning: 'Motivation' },
  { id: 'turbo', label: 'Turbo', meaning: 'Tech Stack' },
  { id: 'ecu', label: 'ECU', meaning: 'Demo & Code' },
]

export interface Project {
  id: string
  name: string
  tagline: string
  /** Three or four words F.R.I.D.A.Y. says when the hood opens. */
  domain: string
  overview: string[]
  /** Why you built it. Empty shows "coming soon". */
  motivation: string
  stack: string[]
  links: { label: string; url: string }[]
  car: {
    model: string
    /** Matches the node names of the hood that opens. Empty puts the engine on a stand. */
    hood: string
    /** Matches node names to drop, such as crash-damage copies. */
    hide?: string
    /** The car has its own modelled engine: mark parts with scan zones instead of adding one. */
    ownEngine?: boolean
    /** For rigged cars: the bone that swings the hood, and which way it turns to open. */
    hoodBone?: { name: string; axis: 'x' | 'y' | 'z'; sign: 1 | -1; /** Radians to open. */ angle?: number }
  }
}

/** One car per project, parked left to right along the back of the garage. */
export const projects: Project[] = [
  {
    id: 'easychef',
    name: 'EasyChefAI',
    tagline: 'AI fitness coach for web and Android',
    domain: 'AI health and fitness',
    overview: [
      'Full-stack web and Android app where users chat with a bot to build a personalized fitness plan from their goals, weight, height, BMI, age, and dietary preferences.',
      "Used Google's Gemini API to create an AI fitness coach that strictly gives fitness and health advice.",
      'Used prompt engineering, chat summarization, and API key rotation to cut token usage by 35% and keep chats consistently efficient.',
      'Wrote unit tests that verify the health of the database endpoint and API route before deployment.',
    ],
    motivation: '',
    stack: ['Python', 'FastAPI', 'React + Vite', 'Google Gemini', 'Kotlin', 'Git'],
    links: [{ label: 'GitHub', url: 'https://github.com/BonaOQuinn/EasyDiet' }],
    car: { model: '1966_shelby_ac_cobra_427', hood: '^LOD_A_HOOD_mm', hide: 'DAMAGE|BROKEN|BONNETCAM', ownEngine: true },
  },
  {
    id: 'handles',
    name: 'Handles',
    tagline: 'Computer vision basketball skill assessment (in progress)',
    domain: 'Sports computer vision AI',
    overview: [
      'Built a dataset of 1,000+ frames from short videos covering a variety of players, environments, and basketballs, giving consistent ball tracking across frames with YOLO and ByteTrack.',
      "Applied MediaPipe pose estimation to track 33 keypoints across each player's body, improving the accuracy of AI skill feedback.",
      'Benchmarked a pretrained yolo26s.pt model, then fine-tuned it on 1,080 images with a 70/14/16 train/test/validation split. After 50 epochs it reached an average mAP50 of 97%.',
    ],
    motivation: '',
    stack: ['Python', 'OpenCV', 'Ultralytics YOLO', 'ByteTrack', 'MediaPipe'],
    links: [{ label: 'GitHub', url: 'https://github.com/BonaOQuinn/Handles' }],
    car: { model: '1957_ferrari_500_trc', hood: '^LOD_A_HOOD_mm', hide: 'DAMAGE|BROKEN', ownEngine: true },
  },
  {
    id: 'resume',
    name: 'Resume Optimization',
    tagline: 'RAG-powered resume tailoring with Claude',
    domain: 'Generative AI career tools',
    overview: [
      'Built a Python and Streamlit app that writes a resume tailored to a pasted job description, using my real experience, projects, and skills stored in SQLite.',
      'Used LangChain, a Hugging Face model, and a Chroma vector database to find my most relevant background by meaning, not just keywords (RAG).',
      "Integrated Anthropic's Claude to write the resume and fact-check it against my records, then export it as a PDF with LaTeX.",
    ],
    motivation: '',
    stack: ['Python', 'Streamlit', 'SQLite', 'LangChain', 'Hugging Face', 'Chroma', 'Claude', 'LaTeX'],
    links: [{ label: 'GitHub', url: 'https://github.com/BonaOQuinn/resume_optimization' }],
    // This model's rear lid hides a solid panel, so its engine sits on a stand instead.
    car: { model: 'low_poly_porsche_964_wide_body', hood: '' },
  },
  {
    id: 'servers',
    name: 'Linux / Unix Server Development',
    tagline: 'Multi-VM infrastructure across six operating systems',
    domain: 'Systems and network infrastructure',
    overview: [
      'Built and administered a multi-VM environment across OpenBSD, FreeBSD, AlmaLinux, Ubuntu, Solaris, and IBM AIX, integrating networking, storage, authentication, security, and application services.',
      'Engineered network and identity infrastructure with BIND9 forward/reverse DNS, LDAP centralized authentication, OpenSSL PKI/TLS certificates, SSH keys, VPN, port forwarding, and ProxyJump routing.',
      'Deployed containerized NGINX services with Docker and Docker Compose, integrating systemd, NFS shared storage, automounting, and firewall configuration.',
    ],
    motivation: '',
    stack: ['OpenBSD', 'FreeBSD', 'AlmaLinux', 'Ubuntu', 'Solaris', 'IBM AIX', 'BIND9', 'LDAP', 'OpenSSL', 'Docker', 'NGINX', 'NFS', 'systemd'],
    links: [],
    car: {
      model: '1970_dodge_charger_rt',
      // Compression dropped the part names: these are the hood's trim and paint.
      hood: '^Object_7[13]$',
      // Its hood pivots partway along, so it opens past upright to clear the blower.
      hoodBone: { name: 'Animate_Hood_7', axis: 'x', sign: -1, angle: 1.8 },
      ownEngine: true,
    },
  },
]

/** 3D models used in the garage. Their licences require this credit; all were compressed and resized for the web. */
export const credits: { title: string; author: string; license: string; url: string }[] = [
  { title: 'Iron-man Mark 7', author: '3D MODELS', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/iron-man-mark-7-7bea9b927a564c989dd261ea23862a0e' },
  { title: 'Iron Man Suit Light | Old Fortnite Asset', author: 'El_Scrubster', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/iron-man-suit-light-old-fortnite-asset-695f8c070eac43349fd62c8561469498' },
  { title: 'Iron Man Suit Dark | Old Fortnite Asset', author: 'El_Scrubster', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/iron-man-suit-dark-old-fortnite-asset-e160b3d4611e400cbae4bf9c40f9c7f6' },
  { title: 'Iron man Tony stark', author: 'DT_BRICKS', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/iron-man-tony-stark-eef3184f41474be192553696cdf288ca' },
  { title: '1966 shelby ac cobra 427', author: 'amogusstrikesback2', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/1966-shelby-ac-cobra-427-204b49d0ae284dc7a3d1f44f71139648' },
  { title: '1957 ferrari 500 trc', author: 'amogusstrikesback2', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/1957-ferrari-500-trc-60f53de5b78146f5b750a2ef458308fb' },
  { title: 'Low poly Porsche 964 Wide Body', author: 'All-Wide', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/low-poly-porsche-964-wide-body-2554786e72b14c589ea2098a3bad1525' },
  { title: '1970 Dodge Charger R/T Fast And Furious Edition', author: 'OUTPISTON', license: 'CC BY-NC-SA 4.0', url: 'https://sketchfab.com/3d-models/1970-dodge-charger-rt-fast-and-furious-edition-fd195aaa9dad4aefbace532050b7fca6' },
  { title: 'Monitoring Station', author: 'PolyPhantom', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/monitoring-station-ff50a8fa75d248ad8580b5e895ecd3d5' },
  { title: 'Chair', author: 'PolyPhantom', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/chair-f9576f11ef0f42abb5562037eccac15d' },
  { title: 'Guitar Rock Electric (TLOU Part II)', author: 'o_s_a', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/guitar-rock-electric-tlou-part-ii-51c73bdc4ec4429e9644bbfbd68c3412' },
  { title: 'Guitar Jazz Electric (TLOU Part II)', author: 'o_s_a', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/guitar-jazz-electric-tlou-part-ii-905642bf563c481eb33e44f798128054' },
  { title: 'Guitar Nylon Stringed (TLOU Part II)', author: 'o_s_a', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/guitar-nylon-stringed-tlou-part-ii-4d9264ddb2584405b26c3e1d03926f6c' },
  { title: '500 likes special Iron Man nano tech', author: '#3D $Resource$', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/500-likes-special-iron-man-nano-tech-5160141d6eaf41cd83ee692b65df20f6' },
  { title: '6 cylinder turbo-engine', author: 'La_Grekula', license: 'CC BY 4.0', url: 'https://sketchfab.com/3d-models/6-cylinder-turbo-engine-53d65ac13e474b4b97d93e7f64635c9f' },
]

/** Links on the contact workstation and in the quick view. */
export const contact: { label: string; handle: string; url: string }[] = [
  { label: 'LinkedIn', handle: 'bona-o-quinn', url: 'https://www.linkedin.com/in/bona-o-quinn-61748928a/' },
  { label: 'GitHub', handle: 'BonaOQuinn', url: 'https://github.com/BonaOQuinn' },
  { label: 'TikTok', handle: '@bonatruth', url: 'https://www.tiktok.com/@bonatruth' },
]

/** The About face of the desk hologram, and the quick view's About section. */
export const about = {
  name: "I'm Bona O'Quinn",
  tagline: 'I am a creator and collaborator',
  paragraphs: [
    "Self-starter. I thrive in intimate settings, because that's when I feel most inspired and most motivated: around like-minded entrepreneurs.",
    "Beyond my career, I'm a musician. I love playing guitar, performing, and enjoying my life for what it is.",
    'Thanks for taking the time to read :>]',
  ],
  /** Shown in turn, two seconds each. */
  photos: ['/images/about/bona-1.jpg', '/images/about/bona-2.jpg', '/images/about/bona-3.jpg', '/images/about/bona-4.jpg'],
}

/** The Resume face of the desk cube. */
export const resume = {
  pdf: '/resume/Bona_OQuinn_Resume.pdf',
  /** Picture of page 1, shown on the cube. */
  preview: '/images/resume-preview.jpg',
  highlights: ['B.S. Computer Science, SDSU (2027)', 'Full stack, AI and systems projects', 'Two pages, PDF'],
}

/** The Quote face of the desk cube, one line per row. */
export const quote = ['{ Preparation', '+ Opportunity', '= Success }']
