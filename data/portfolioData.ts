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
