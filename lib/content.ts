export const site = {
  name: 'Will Smith',
  title: 'Will Smith · Frontend Architecture & Design Systems',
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
  'Frontend Architecture & Design Systems: React, React Native, design-to-code tooling, and agent workflows.';

export const intro =
  'I have 15+ years in frontend engineering and I am based in Greenwich, CT. I build design systems, cross-platform UI architecture, and design-to-code workflows, writing and reviewing code every day alongside product designers.';

export type CaseApproachItem = {
  title: string;
  body: string;
};

export type CaseStudy = {
  slug: string;
  eyebrow: string;
  cardMetric: string;
  title: string;
  summary: string;
  role: string;
  stack: string[];
  context: string[];
  approach: CaseApproachItem[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'cross-platform-design-system',
    eyebrow: 'DESIGN SYSTEM',
    cardMetric: '262 stories · 9 packages',
    title: 'Cross-Platform Design System',
    summary:
      'Shared React and React Native component library used across web, mobile, and connected kiosk products. Earlier teammates started it; I took over leadership and continue maintaining it with fellow engineers.',
    role: 'Frontend Architecture & Design Systems Lead',
    stack: ['React', 'React Native', 'Storybook', 'Design tokens'],
    context: [
      'A single library change ships to web apps, native mobile clients, and touch-first kiosk screens at once. I write and review code on this system every day, keeping component APIs, semantic tokens, and upgrades predictable for the product teams that depend on it.',
    ],
    approach: [
      {
        title: 'Built for web, mobile, and kiosk together',
        body: 'Components and semantic tokens are designed from the start to work across React web, React Native, and touch-first kiosk screens.',
      },
      {
        title: 'Storybook as the shared reference',
        body: 'Product teams check component states, accessibility behavior, and edge cases in Storybook before pulling updates into their apps.',
      },
      {
        title: 'Judged by real upgrades',
        body: 'Every token and API change is weighed by how smoothly product teams can adopt it outside the library repo.',
      },
    ],
  },
  {
    slug: 'figma-code-connect-agents',
    eyebrow: 'DESIGN-TO-CODE & AGENTS',
    cardMetric: '27 sync PRs → 19 Code Connect',
    title: 'Figma Drift Detection → Code Connect & Agent Triage',
    summary:
      'Built an automated Figma-to-code sync pipeline, then replaced it with Figma Code Connect, an agent triage skill, repo agent docs, and custom style and token lint rules.',
    role: 'Design-to-code tooling & agent workflows',
    stack: ['Figma', 'Figma Code Connect', 'GitHub', 'Jira', 'Custom lint'],
    context: [
      'Component libraries and Figma files drift fast when design updates outpace manual review. Automated diffs caught those mismatches, but turning every library update into a bulk pull request produced huge diffs that were painful to review.',
    ],
    approach: [
      {
        title: 'Link Figma straight to shipped components',
        body: 'Figma Code Connect ties published Figma components directly to the production components teams import, replacing bulk sync PRs.',
      },
      {
        title: 'Give agents clear review rules',
        body: 'When a Figma update lands, I direct agents with the figma-change-triage skill and repo agent docs to check mappings, token usage, and cross-platform parity across Figma, GitHub, and Jira.',
      },
      {
        title: 'Catch raw values in CI',
        body: 'Custom lint rules flag hardcoded colors and inline style overrides before merge, while I continue writing and reviewing code every day.',
      },
    ],
  },
  {
    slug: 'caregiver-app-foundation',
    eyebrow: 'PRODUCT FOUNDATION',
    cardMetric: 'Designer left 1 week before kickoff',
    title: 'Caregiver App Visual & Token Foundation',
    summary:
      'Stepped in to build the visual foundation and semantic tokens alongside the React web architecture so the team could start from reusable components.',
    role: 'Frontend Architecture & Kickoff Foundation',
    stack: ['React', 'Design tokens', 'Visual foundation'],
    context: [
      'The designer assigned to the caregiver web app left right before kickoff, leaving engineering without visual direction or design tokens. I stepped in to build the visual and token foundation myself alongside the React frontend architecture.',
    ],
    approach: [
      {
        title: 'Set up reusable foundations first',
        body: 'Defining typography, color roles, spacing, and surface styles upfront gave the codebase shared components from the start.',
      },
      {
        title: 'Build tokens and React components together',
        body: 'Writing the semantic tokens and application components in the same pass kept naming, props, and state styles aligned from day one.',
      },
      {
        title: 'Engineering first',
        body: 'My day-to-day work is frontend architecture, writing and reviewing code every day. Stepping into Caregiver’s visual foundation was a direct response to an open seat at kickoff.',
      },
    ],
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
    org: 'Connected Health Platform',
    role: 'Senior Software Engineer / Frontend Architecture & Design Systems Lead',
    period: 'Present',
    current: true,
    body: 'Write and review code every day. Lead the shared React and React Native design system, design-to-code tooling, and agent workflows across Figma, GitHub, and Jira.',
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
  'Earlier: Technical Producer/PM at Architectural Systems for 2 years, including a legacy eCommerce rewrite; Software Engineer at PrePlay, later Crossfield Digital / FanVision, on a Rails API and marketing and conversion sites with rich UI animations; General Assembly student and paid teaching assistant / Expert in Residence; and a Kenyon College BA in English.';
