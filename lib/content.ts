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

export type CaseHighlight = {
  label: string;
  value: string;
};

export type CaseStudy = {
  slug: string;
  eyebrow: string;
  cardMetric: string;
  title: string;
  summary: string;
  role: string;
  stack: string[];
  highlights: CaseHighlight[];
  context: string[];
  approach: string[];
  outcomes: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'cross-platform-design-system',
    eyebrow: '01 // DESIGN SYSTEM',
    cardMetric: '262 stories · 9 packages',
    title: 'Cross-Platform Design System',
    summary:
      'Took over leadership of a shared React and React Native component library and token architecture powering web, mobile, and connected kiosk products (262 Storybook stories across 9 consuming packages). Lewis Rhine and Corey originally started the system; Spencer Goodwine and Alex Lee continue to maintain and contribute.',
    role: 'Frontend Architecture & Design Systems Lead',
    stack: ['React', 'React Native', 'Storybook', 'Design tokens'],
    highlights: [
      { label: 'Public catalog', value: '262 Storybook stories' },
      { label: 'Adoption', value: '9 consuming packages' },
      { label: 'Surfaces', value: 'Web, mobile & kiosk' },
      { label: 'Stewardship', value: 'Started by Lewis Rhine & Corey; led by Will; maintained by Spencer Goodwine & Alex Lee' },
    ],
    context: [
      'The product suite spans web, mobile, and connected kiosk experiences that need one shared interface language. Lewis Rhine and Corey originally started the shared React and React Native design system. Will took over leadership of that system. Spencer Goodwine and Alex Lee still maintain and contribute to it.',
      'Will writes and reviews code on this system every day. The work is frontend architecture: component contracts, token boundaries, and the path from design decisions into the packages product teams consume.',
    ],
    approach: [
      'Lead the shared library as a cross-platform system, not a web-only kit. The same component and token decisions have to hold on React web, React Native, and connected kiosk surfaces.',
      'Keep the public contract in Storybook. The library currently carries 262 Storybook stories, which is the verified catalog of states and variants the consuming teams can inspect.',
      'Treat consumption as the architecture test. Nine packages across web, mobile, and kiosk products consume the system, so a token or component change has to stay coherent outside the library repo.',
      'Share ownership in the open. Leadership sits with Will after the handoff from Lewis Rhine and Corey, and Spencer Goodwine and Alex Lee continue to maintain and contribute.',
    ],
    outcomes: [
      'The shared system covers web, mobile, and connected kiosk products.',
      '262 Storybook stories document the library.',
      '9 consuming packages use the system.',
      'Lewis Rhine and Corey started the system. Will leads it. Spencer Goodwine and Alex Lee maintain and contribute.',
    ],
  },
  {
    slug: 'figma-code-connect-agents',
    eyebrow: '02 // DESIGN-TO-CODE & AGENTS',
    cardMetric: '27 sync PRs → 19 Code Connect mappings',
    title: 'Figma Drift Detection → Code Connect & Agent Triage',
    summary:
      'Built an automated Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift PRs (27 sync PRs; single syncs flagged 54 and 89 changed components), then retired it in July 2026 in favor of Figma Code Connect mappings (19 component mappings), an agent skill for Figma change triage, repo agent docs, and custom lint rules enforcing style and token boundaries.',
    role: 'Design-to-code tooling and agent workflows',
    stack: ['Figma', 'Figma Code Connect', 'GitHub', 'Jira', 'Custom lint'],
    highlights: [
      { label: 'Retired pipeline', value: '27 sync PRs (54 & 89 components in single syncs)' },
      { label: 'Transitioned', value: 'Retired July 2026' },
      { label: 'Code Connect', value: '19 component mappings' },
      { label: 'Guardrails', value: 'figma-change-triage skill, repo agent docs & custom lint' },
    ],
    context: [
      'The shared library and the published Figma library can drift. Will built an automated Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift pull requests when the two disagreed.',
      'That pipeline did its job, and it also showed the cost of treating every visual delta as a sync event. In July 2026 Will retired the pipeline and replaced it with a tighter path: Code Connect mappings, an agent skill, repo agent docs, and lint checks.',
    ],
    approach: [
      'Build the sync pipeline first. It compared the published Figma library with the implementation and opened pull requests for the drift it found. The pipeline produced 27 sync PRs. Single syncs flagged 54 and 89 changed components.',
      'Retire the pipeline in July 2026. The replacement is Figma Code Connect, with 19 component mappings that bind design components to the code components teams actually ship.',
      'Direct agents against that mapping. The figma-change-triage agent skill reads a Figma change and checks whether the code path, token boundary, and mapping still hold. Repo agent docs give those agents the same constraints a reviewer would use.',
      'Enforce the boundary in the repo. Custom lint checks flag style and token violations so a raw value cannot quietly replace a semantic token. The workflow runs across tools like Figma, GitHub, and Jira, and Will still writes and reviews the code.',
    ],
    outcomes: [
      '27 sync PRs came out of the automated drift pipeline.',
      'Single syncs flagged 54 and 89 changed components.',
      'The pipeline was retired in July 2026.',
      'The current path is 19 Figma Code Connect mappings, the figma-change-triage agent skill, repo agent docs, and custom lint checks for style and token boundaries.',
    ],
  },
  {
    slug: 'caregiver-app-foundation',
    eyebrow: '03 // PRODUCT FOUNDATION',
    cardMetric: 'Visual & token foundation + React architecture',
    title: 'Caregiver App Visual & Token Foundation',
    summary:
      'Stepped in to build the visual and token foundation for a caregiver web application alongside its frontend architecture after the dedicated designer left a week before kickoff.',
    role: 'Frontend architecture, plus the visual and token foundation',
    stack: ['React', 'Design tokens', 'Visual foundation'],
    highlights: [
      { label: 'Kickoff context', value: 'Dedicated designer left 1 week before kickoff' },
      { label: 'Visual & tokens', value: 'Built directly by Will to unblock kickoff' },
      { label: 'Frontend', value: 'Caregiver React architecture' },
      { label: 'Scope note', value: 'Specific to Caregiver — not older visual direction' },
    ],
    context: [
      'The caregiver application had a dedicated designer assigned to the project. That designer left a week before kickoff, which left the product without the visual and token foundation the build needed.',
      'Will stepped in to fill that gap. He built the visual and token design foundation himself, alongside the frontend architecture. This is specific to the caregiver application. It is not a claim that he directed visual design on older work, and it is not a designer-first framing of his role.',
    ],
    approach: [
      'Cover the empty design seat without pretending the original plan held. The assigned designer was gone a week before kickoff, so the foundation had to be built in time for the frontend work to start from real tokens and visual rules.',
      'Build the visual foundation and the token foundation together. Color, type, and component decisions needed names and boundaries the implementation could consume, not a one-off screen pass.',
      'Keep the architecture work in the same pass. Will’s role on Caregiver is frontend architecture plus the visual and token foundation he built when the design seat was empty.',
      'Keep the scope honest. He writes and reviews code daily in his current role. Caregiver is the project where he also built the visual and token foundation because the assigned designer left before kickoff.',
    ],
    outcomes: [
      'The dedicated designer left a week before kickoff.',
      'Will built the visual and token design foundation for the caregiver app himself.',
      'He did that alongside the frontend architecture for the app.',
      'The Caregiver foundation is a specific response to that gap, not a general claim about visual design ownership.',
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
  'Earlier: Technical Producer/PM at Architectural Systems for 2 years, including a legacy eCommerce rewrite; Software Engineer at PrePlay, later Crossfield Digital / FanVision, on a Rails API and marketing and conversion sites with rich UI animations; General Assembly student and paid teaching assistant / Expert in Residence; and a Kenyon College BA in English.';
