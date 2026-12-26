import foodscore from '@/assets/foodscore.webp';
import nashfolio from '@/assets/nashfolio.webp';

// All the words and numbers inside the windows live here.
// Change something once and every window, and search, picks it up.

export const profile = {
  name: 'Nash Dodti',
  role: 'Senior Data Analyst @ Uber',
  city: 'Mumbai',
  country: 'India',
  timeZone: 'Asia/Kolkata',
  phone: '7020073385',
  email: 'dodtinash@gmail.com',
  handle: 'nashdodti',
  linkedin: 'https://linkedin.com/in/nashdodti/',
  github: 'https://github.com/nashdodti',
  site: 'https://nashworkos.vercel.app/',
  resumePdf: `${import.meta.env.BASE_URL}Nash-Dodti-Resume.pdf`,
};

export const summary = [
  "From leading data teams to winning startup awards, I've helped companies unlock growth through data-driven decisions, sharp insights, and love making data-driven decisions feel easy.",
  'Years of experience in Analytics & Business Strategy – Led analytics for Edtech startup & featured by Google Startup School',
  'Recognized amongst the Top Indian startups to present at Pride of India (ISC) 2023',
  'Strong communicator with proven leadership in cross-functional team environments',
];

export interface Metric {
  value: string;
  label: string;
}

export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  color: string;
  metrics: Metric[];
  achievements: string[];
  impact: string;
}

export const jobs: Job[] = [
  {
    id: 'uber',
    company: 'Uber',
    role: 'Senior Data Analyst',
    location: 'Mumbai Metropolitan Region',
    period: 'Current',
    color: '#3a3a3c, #111113',
    metrics: [],
    achievements: [
      'Partnering across functions to turn complex data into clear, actionable decisions',
      'Working across SQL, Python, Tableau and business analytics',
    ],
    impact: 'Data strategy & decision support',
  },
  {
    id: 'certify',
    company: 'Certify Inc.',
    role: 'Data Analyst | Quality Lead',
    location: 'NYC',
    period: 'Previous role',
    color: '#34c8b0, #0c8f7c',
    metrics: [
      { value: '60%', label: 'faster submissions' },
      { value: '50%', label: 'fewer bugs' },
      { value: '3.5k', label: 'daily users' },
    ],
    achievements: [
      'Built and deployed 3 web apps for Doctors in US for healthcare clients',
      'Created internal tools (Campaign Engine, CAQH Validator) saving 2 ops team time',
      'Led Playwright-based automated testing, cutting bugs by 50%',
      'Supported 3.5k daily users; application submission time cut by 60%',
    ],
    impact: '60% faster submissions, 50% fewer bugs',
  },
  {
    id: 'interviewready',
    company: 'InterviewReady Inc.',
    role: 'Lead Data Analyst',
    location: 'India',
    period: 'Sep 2022 - Aug 2023',
    color: '#7d7aff, #4240c7',
    metrics: [
      { value: '377%', label: 'ROI on Google Ads' },
      { value: '50%', label: 'less reporting time' },
      { value: '18%', label: 'more site traffic' },
    ],
    achievements: [
      'Built interactive Tableau & Looker dashboards increasing efficiency by 90%',
      'Developed advanced SQL queries, cutting reporting time by 50%',
      'Achieved 377% ROI on Google Ads from $240 budget',
      'Increased website traffic by 18%',
    ],
    impact: '377% ROI, 90% faster decisions',
  },
  {
    id: 'eaglytics',
    company: 'Eaglytics Co.',
    role: 'Business Analyst',
    location: 'Dubai',
    period: 'Jun 2021 - Sep 2022',
    color: '#ffa94d, #e0700b',
    metrics: [{ value: '30%', label: 'faster delivery' }],
    achievements: [
      'Built Looker Studio reports improving marketing campaigns',
      'Managed and trained 2 interns, boosting delivery speed by 30%',
      'Presented strategic recommendations to clients and stakeholders',
    ],
    impact: '30% faster delivery',
  },
];

export type ProjectGlyph = 'food' | 'chat' | 'line' | 'bar' | 'globe';

export interface Project {
  id: string;
  title: string;
  category: string;
  problem: string;
  approach: string;
  results: string;
  tools: string[];
  glyph: ProjectGlyph;
  color: string;
  /** The results line again, with its number pulled out to be shown large. */
  stat?: Metric;
  image?: string;
  link?: string;
}

export const projects: Project[] = [
  {
    id: 'food',
    title: 'AI Food Rating for India (Bharat)',
    category: 'AI & Health Tech',
    problem: 'Indians needed easy-to-understand health ratings for packaged foods',
    approach: 'Built AI-powered food scoring system analyzing nutritional data for Indian package food products',
    results: 'Smart food choices made simple with instant health scoring',
    tools: ['AI/ML', 'React', 'TypeScript'],
    glyph: 'food',
    color: '#37d083, #0f8f58',
    image: foodscore,
    link: 'https://foodscore.lovable.app/',
  },
  {
    id: 'ai-analyst',
    title: 'AI Data Analyst',
    category: 'AI & Analytics',
    problem: 'Data analysis needed to be more accessible and conversational',
    approach: 'Created AI-powered data analyst tool that answers questions and generates insights',
    results: 'Making data analysis conversational and accessible',
    tools: ['AI/ML', 'Python', 'Data Analytics'],
    glyph: 'chat',
    color: '#8b7fff, #4240c7',
  },
  {
    id: 'dashboards',
    title: 'Executive Dashboards',
    category: 'Data Visualization',
    problem: 'Leadership needed real-time decision-making insights',
    approach: 'Designed interactive Tableau & Looker dashboards with drill-down capabilities',
    results: '90% improvement in decision-making efficiency',
    tools: ['Tableau', 'Looker', 'SQL'],
    glyph: 'line',
    color: '#4aa8ff, #0a62c9',
    stat: { value: '90%', label: 'improvement in decision-making efficiency' },
  },
  {
    id: 'marketing',
    title: 'Marketing Analytics',
    category: 'Growth Analytics',
    problem: 'Optimize ad spend and improve marketing ROI',
    approach: 'Implemented Google Analytics tracking and A/B testing frameworks',
    results: '377% ROI on $240 Google Ads budget, 18% traffic increase',
    tools: ['Google Analytics', 'Excel', 'Python'],
    glyph: 'bar',
    color: '#ff8a5c, #d9421f',
    stat: { value: '377%', label: 'ROI on $240 Google Ads budget, 18% traffic increase' },
  },
  {
    id: 'portfolio',
    title: 'Vibe-Coded Portfolio',
    category: 'Web Development',
    problem: 'Needed a modern, interactive portfolio to showcase work',
    approach: 'Built a sleek portfolio website with modern design and smooth interactions',
    results: 'A beautiful portfolio showcasing projects and skills',
    tools: ['React', 'TypeScript', 'Lovable'],
    glyph: 'globe',
    color: '#ff7fb0, #c9306f',
    image: nashfolio,
    link: 'https://nashfolio.lovable.app/',
  },
];

export const skills = [
  'SQL', 'Excel', 'Tableau', 'Power BI', 'Python', 'R',
  'Looker', 'Google Analytics', 'AWS', 'GCP', 'Alteryx', 'A/B Testing',
];

export const education = [
  { title: 'Masters - Business Analytics', place: 'Symbiosis International University', note: '2025-2027' },
  { title: "Bachelor's Computer Science", place: 'Fr. C. Rodrigues College of Engineering', note: '8.7 GPA' },
];

export const awards = ['Google Data Analytics Professional Certification', 'Top Startup Award - Google'];

export const about = {
  toolkit:
    'Toolkit spans Excel, SQL, Tableau, Power BI, Python, R, Looker, and Google Analytics (plus a sprinkle of AI), thrives in cross-functional teams and love making data-driven decisions feel easy.',
  drives: [
    { title: 'Business Problems', text: 'Solving real-world challenges' },
    { title: 'Data-Driven Decisions', text: 'Turning insights into action' },
  ],
  offDuty:
    "You'll probably find me traveling to new places, learning something new, hitting the gym, or exploring different cuisines around the city.",
  interests: [
    { emoji: '✈️', label: 'Traveling' },
    { emoji: '📚', label: 'Learning' },
    { emoji: '💪', label: 'Working Out' },
    { emoji: '🍜', label: 'Food Explorer' },
    { emoji: '☕', label: 'Coffee' },
    { emoji: '🎵', label: 'Music' },
  ],
};

export const testimonial = {
  quote:
    'I have worked with Nash at InterviewReady. He understood our product requirements, figured out our data schema, set up data pipelines and had dashboards up in less than 2 weeks! As the above example shows, Nash is resourceful. He goes out of his way to find root causes, potential solutions and is up for learning new things. His management of our digital ads and chipping into product requirements testify his leadership abilities.',
  name: 'Gaurav Sen',
  title: 'Founder at InterviewReady, Previously at Uber',
};

/** The name shown in the title bar when one item is open. */
export function itemTitle(app: string, item: string | null | undefined) {
  if (!item) return undefined;
  if (app === 'projects') return projects.find((p) => p.id === item)?.title;
  if (app === 'experience') return jobs.find((j) => j.id === item)?.company;
  return undefined;
}
