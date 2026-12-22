export const site = {
  name: 'Will Smith',
  title: 'Will Smith — Frontend Architecture & Design Systems',
  description:
    'Will Smith is a frontend architecture and design systems engineer in Greenwich, CT. React, React Native, design-to-code tooling, and agent workflows.',
  url: 'https://www.lwilsonsmith.com',
  ogImage: 'https://www.lwilsonsmith.com/static/img/willsmith.jpg',
  location: 'Greenwich, CT',
  email: 'lwilsonsmith@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/lwilsonsmith',
    github: 'https://github.com/Fprince333',
    email: 'mailto:lwilsonsmith@gmail.com',
  },
} as const;

export const positioning =
  'Frontend Architecture & Design Systems — React, React Native, design-to-code tooling, and agent workflows.';

export const intro =
  'I have 15+ years in frontend engineering and I am based in Greenwich, CT. I build design systems, cross-platform UI architecture, and design-to-code workflows—writing and reviewing code every day while partnering closely with product designers.';

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'higi-design-system',
    title: 'Higi Cross-Platform Design System',
    summary:
      'Took over leadership of the shared React and React Native component library and token architecture powering web, mobile, and connected kiosk products (262 Storybook stories across 9 consuming packages). Lewis Rhine and Corey originally started the system; Spencer Goodwine and Alex Lee continue to maintain and contribute.',
  },
  {
    slug: 'figma-code-connect-agents',
    title: 'Figma Drift Detection → Code Connect & Agent Triage',
    summary:
      'Built an automated Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift PRs (27 sync PRs; single syncs flagged 54 and 89 changed components), then retired it in July 2026 in favor of Figma Code Connect mappings (19 component mappings), an agent skill for Figma change triage, repo agent docs, and custom lint rules enforcing style and token boundaries.',
  },
  {
    slug: 'higi-caregiver',
    title: 'Higi Caregiver Visual & Token Foundation',
    summary:
      'Stepped in to build the visual and token foundation for the Higi Caregiver app alongside its frontend architecture after the dedicated designer left a week before kickoff.',
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((study) => study.slug === slug);
}

export type ExperienceItem = {
  org: string;
  role: string;
  period: string;
  current?: boolean;
  body: string;
};

export const experience: ExperienceItem[] = [
  {
    org: 'Higi (Modivcare)',
    role: 'Senior Software Engineer / Frontend Architecture & Design Systems Lead',
    period: 'Present',
    current: true,
    body: 'Writes and reviews code daily. Leads the shared React and React Native design system, design-to-code tooling, and agent workflows across tools like Figma, GitHub, and Jira.',
  },
  {
    org: 'Resolute Digital (Weber Shandwick)',
    role: 'Senior Software Engineer',
    period: '2021',
    body: 'Lead developer on seafoodfrommaine.com and full-stack/frontend product delivery.',
  },
  {
    org: 'Weber Shandwick',
    role: 'Senior Technical Producer',
    period: 'Apr 2019–2021',
    body: 'Rebuilt the Mars.com corporate homepage and design system, led the Cheez-It fan avatar builder interactive experience, and owned the Weber Shandwick corporate site refresh.',
  },
];

export const earlierCareer =
  'Earlier: Technical Producer/PM at Architectural Systems for 2 years, Software Engineer at PrePlay (later Crossfield Digital / FanVision), General Assembly student and paid teaching assistant / Expert in Residence, and a Kenyon College BA in English.';
