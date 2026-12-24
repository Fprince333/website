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
      'Shared React and React Native component library and token architecture powering web, mobile, and connected kiosk products. Started by earlier teammates; I took over leadership and continue maintaining it alongside fellow engineers.',
    role: 'Frontend Architecture & Design Systems Lead',
    stack: ['React', 'React Native', 'Storybook', 'Design tokens'],
    context: [
      'Shipping one interface language across browser apps, native mobile clients, and touch-first kiosk hardware means library changes carry real downstream blast radius. I write and review code on this system every day, focusing on component APIs, semantic token boundaries, and safe adoption across product teams.',
    ],
    approach: [
      {
        title: 'Cross-platform contracts by default',
        body: 'Primitives and token boundaries are designed to hold across React web, React Native, and connected kiosk hardware rather than treating mobile or hardware as afterthoughts.',
      },
      {
        title: 'Storybook as the public contract',
        body: 'Consuming teams inspect component states, accessibility behavior, and edge cases in Storybook before pulling library updates into production packages.',
      },
      {
        title: 'Downstream consumption as the test',
        body: 'Token adjustments and component API changes are evaluated by how cleanly multiple product teams can absorb them outside the library repository.',
      },
    ],
  },
  {
    slug: 'figma-code-connect-agents',
    eyebrow: 'DESIGN-TO-CODE & AGENTS',
    cardMetric: '27 sync PRs → 19 Code Connect',
    title: 'Figma Drift Detection → Code Connect & Agent Triage',
    summary:
      'Built an automated Figma-to-code drift pipeline, then replaced it with Figma Code Connect, an agent triage skill, repo agent docs, and custom lint rules enforcing style and token boundaries.',
    role: 'Design-to-code tooling & agent workflows',
    stack: ['Figma', 'Figma Code Connect', 'GitHub', 'Jira', 'Custom lint'],
    context: [
      'Shared component libraries and published Figma files drift quickly when design iterations move faster than manual reviews. Automated library diffs surfaced that divergence reliably, but turning every visual delta into a bulk sync pull request created review fatigue whenever upstream libraries shifted in batches.',
    ],
    approach: [
      {
        title: 'Retire bulk syncs for explicit bindings',
        body: 'Moving to Figma Code Connect shifted the workflow from periodic diff chasing to direct links between published Figma components and the production code teams ship.',
      },
      {
        title: 'Direct agents with reviewer-grade constraints',
        body: 'When a Figma change lands, I direct agents using the figma-change-triage skill and repo agent docs so they verify mappings, token boundaries, and parity across Figma, GitHub, and Jira.',
      },
      {
        title: 'Enforce token boundaries in CI',
        body: 'Custom lint checks flag raw style and color values automatically so semantic tokens cannot be bypassed quietly during fast iteration, while I continue writing and reviewing code daily.',
      },
    ],
  },
  {
    slug: 'caregiver-app-foundation',
    eyebrow: 'PRODUCT FOUNDATION',
    cardMetric: 'Designer left 1 week before kickoff',
    title: 'Caregiver App Visual & Token Foundation',
    summary:
      'Stepped in to author the visual language and semantic token system alongside the React web architecture so engineering could start from real design contracts.',
    role: 'Frontend Architecture & Kickoff Foundation',
    stack: ['React', 'Design tokens', 'Visual foundation'],
    context: [
      'When the assigned designer departed unexpectedly right before build kickoff, the caregiver web application lacked the visual rules and token contracts needed to begin implementation cleanly. Rather than stall or hardcode throwaway screens, I stepped in to build the foundation alongside the frontend architecture.',
    ],
    approach: [
      {
        title: 'Start from systems, not static screens',
        body: 'Defining typography, color roles, spacing, and surface contracts upfront gave the codebase reusable primitives instead of ad-hoc CSS overrides.',
      },
      {
        title: 'Co-design tokens with React architecture',
        body: 'Authoring the semantic tokens and application components in the same pass kept naming, prop APIs, and state styling aligned from day one.',
      },
      {
        title: 'Keep scope grounded in engineering',
        body: 'My day-to-day work remains frontend architecture—writing and reviewing code daily—stepping into visual foundations here specifically to unblock the kickoff gap.',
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
    body: 'Write and review code daily. Lead the shared React and React Native design system, design-to-code tooling, and agent workflows across Figma, GitHub, and Jira.',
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
