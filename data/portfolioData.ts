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
    highlights: ['GPA: 3.5'],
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
  /** Suit model under public/models/ and the extra turn (radians) that makes it face the room. */
  suit: { model: string; turn: number }
}

/** Newest first: suits hang along the left wall in this order, starting nearest the elevator. */
export const experience: Experience[] = [
  {
    id: 'cohyric',
    company: 'Cohyric',
    title: 'Backend Engineer (Intern)',
    dates: 'Sep 2026 - Present',
    overview:
      'An unpaid Fall 2026 internship: my AI club team was brought on by Cohyric, which automates change orders for construction and landscaping companies. The goal of the system we are building is to cut the time between a change order request and the general contractor approving or denying it, because that delay feeds directly into cost overruns.',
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
