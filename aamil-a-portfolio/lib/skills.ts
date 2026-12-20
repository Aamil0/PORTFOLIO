export type Skill = {
  name: string;
  mark: string;
};

export type SkillCategory = {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  summary: string;
  skills: Skill[];
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    name: 'Programming Languages',
    shortName: 'Languages',
    tagline: 'Thinking in syntax, structure and logic.',
    summary:
      'The languages I use to turn an idea into working code — from low-level thinking in C to typed interfaces on the web.',
    skills: [
      { name: 'C', mark: 'C' },
      { name: 'C++', mark: 'C++' },
      { name: 'Python', mark: 'Py' },
      { name: 'Java', mark: 'Java' },
      { name: 'JavaScript', mark: 'JS' },
      { name: 'TypeScript', mark: 'TS' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend Development',
    shortName: 'Frontend',
    tagline: 'Building clear, responsive interfaces.',
    summary:
      'I care about how an interface looks, feels and responds. These are the tools I use to shape the part people see and touch.',
    skills: [
      { name: 'HTML', mark: 'H' },
      { name: 'CSS', mark: 'CSS' },
      { name: 'React', mark: 'Re' },
      { name: 'Next.js', mark: 'N' },
      { name: 'Tailwind CSS', mark: 'TW' },
    ],
  },
  {
    id: 'backend',
    name: 'Backend Development',
    shortName: 'Backend',
    tagline: 'Connecting interfaces to logic and data.',
    summary:
      'Behind every interaction is a flow of requests, rules and responses. I build the server-side pieces that make those flows work.',
    skills: [
      { name: 'Node.js', mark: 'No' },
      { name: 'Express.js', mark: 'Ex' },
      { name: 'REST APIs', mark: 'API' },
    ],
  },
  {
    id: 'databases',
    name: 'Databases',
    shortName: 'Databases',
    tagline: 'Storing, shaping and querying information.',
    summary:
      'Data has to be easy to store, find and trust. I work with relational, document and realtime data stores.',
    skills: [
      { name: 'MySQL', mark: 'My' },
      { name: 'MongoDB', mark: 'Mo' },
      { name: 'PostgreSQL', mark: 'Pg' },
      { name: 'Firebase', mark: 'Fb' },
    ],
  },
  {
    id: 'tools',
    name: 'Tools and Cloud',
    shortName: 'Tools & Cloud',
    tagline: 'Version control, collaboration and cloud foundations.',
    summary:
      'Good work needs good tools. I use version control every day and keep building on cloud fundamentals.',
    skills: [
      { name: 'Git', mark: 'Git' },
      { name: 'GitHub', mark: 'GH' },
      { name: 'AWS', mark: 'AWS' },
    ],
  },
];
