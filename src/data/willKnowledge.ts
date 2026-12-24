export type AgentCardKind = 'role-fit' | 'design-system' | 'career' | 'figma-agents' | 'caregiver';

export type AgentTrace = {
  id: string;
  label: string;
  detail: string;
};

export type AgentCard = {
  kind: AgentCardKind;
  title: string;
  rows: { label: string; value: string; href?: string }[];
};

export type AgentPayload = {
  traces: AgentTrace[];
  answer: string;
  card: AgentCard | null;
  mode: 'live' | 'preview';
};

export const starterPrompts = [
  'How does Will bridge Figma and React?',
  'Pitch Will for a Staff Design Systems role',
  'Walk me through the Caregiver app architecture',
  'How does Will direct AI agents in production?',
] as const;

export const willKnowledge = {
  identity: {
    name: 'Will Smith',
    legalName: 'Leigh Wilson Smith',
    location: 'Greenwich, CT',
    workMode: 'Remote US',
    experience: '15+ years in frontend engineering across React, React Native, and frontend platforms.',
  },
  currentRole: {
    org: 'Connected Health Platform',
    role: 'Senior Software Engineer / Frontend Architecture & Design Systems Lead',
    present:
      'Will writes and reviews code daily. He leads the shared React and React Native design system, design-to-code tooling, and agent workflows across tools like Figma, GitHub, and Jira.',
    designSystem:
      'The shared design system covers web, mobile, and connected kiosk products: 262 Storybook stories across 9 consuming packages. Earlier teammates originally started it. Will took over leadership, and fellow engineers continue to maintain and contribute. Will is not the sole owner.',
  },
  figma: {
    pipeline:
      'Will built an automated Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift PRs. There were 27 sync PRs. Single syncs flagged 54 and 89 changed components.',
    retirement:
      'He retired that pipeline in July 2026 in favor of Figma Code Connect mappings (19 component mappings), an agent skill for Figma change triage named figma-change-triage, repo agent docs, and custom lint checks for style and token boundaries.',
  },
  caregiver:
    'On the Caregiver web application, the dedicated designer originally assigned left a week before kickoff. Will stepped in to fill the gap and built the visual and token design foundation himself, alongside the frontend architecture. This does not mean he directed visual design on older work.',
  past: [
    'Senior Software Engineer at Resolute Digital (Weber Shandwick), 2021. Lead developer on seafoodfrommaine.com and full-stack/frontend product delivery.',
    'Senior Technical Producer at Weber Shandwick, April 2019–2021. Rebuilt the Mars.com corporate homepage and design system, led the Cheez-It fan avatar builder, and owned the Weber Shandwick corporate site refresh.',
    'Technical Producer/PM at Architectural Systems for 2 years, including a legacy eCommerce rewrite.',
    'Software Engineer at PrePlay, later Crossfield Digital / FanVision, building a Rails API and marketing and conversion sites with rich UI animations.',
    'General Assembly student and paid teaching assistant / Expert in Residence.',
    'Kenyon College BA in English.',
  ],
} as const;

export function knowledgeDocument() {
  return [
    `Name: ${willKnowledge.identity.name} (${willKnowledge.identity.legalName}).`,
    `Location: ${willKnowledge.identity.location}. ${willKnowledge.identity.workMode}.`,
    willKnowledge.identity.experience,
    `${willKnowledge.currentRole.org}: ${willKnowledge.currentRole.role}. ${willKnowledge.currentRole.present}`,
    willKnowledge.currentRole.designSystem,
    willKnowledge.figma.pipeline,
    willKnowledge.figma.retirement,
    willKnowledge.caregiver,
    ...willKnowledge.past,
    'Describe AI work as directing agents. Do not name a specific coding-agent product.',
    'Keep Will’s current employer generic as a connected health platform rather than naming a company.',
    'Do not invent metrics, time savings, or claims that are not in this document.',
  ].join('\n');
}

const traces = {
  designSystem: {
    id: 'ds',
    label: 'Querying Cross-Platform Design System',
    detail:
      'Read the shared React and React Native system: 262 Storybook stories, 9 consuming packages, leadership taken over by Will after earlier teammates started it, with fellow engineers continuing to maintain and contribute.',
  },
  figma: {
    id: 'figma',
    label: 'Inspecting Figma Code Connect',
    detail:
      'Read the July 2026 shift from the drift-sync pipeline (27 sync PRs) to 19 Code Connect mappings, the figma-change-triage agent skill, repo agent docs, and token-boundary lint checks.',
  },
  career: {
    id: 'career',
    label: 'Checking Career Timeline',
    detail:
      'Read present frontend architecture and design systems work, Resolute Digital in 2021, Weber Shandwick from April 2019–2021, and earlier roles at Architectural Systems, PrePlay, General Assembly, and Kenyon College.',
  },
  caregiver: {
    id: 'caregiver',
    label: 'Reading Caregiver App notes',
    detail:
      'Read that the assigned designer left a week before kickoff, and Will stepped in to build the visual and token foundation alongside the frontend architecture.',
  },
} as const;

function includesAny(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

export function answerLocally(question: string): AgentPayload {
  const q = question.toLowerCase();

  if (includesAny(q, ['caregiver', 'kickoff', 'token foundation'])) {
    return {
      mode: 'preview',
      traces: [traces.caregiver, traces.designSystem],
      answer:
        'On the Caregiver web application, Will stepped in after the assigned designer departed unexpectedly and built the visual and token foundation himself alongside the React frontend architecture. That was specific to Caregiver rather than a claim of visual design direction on older work.',
      card: {
        kind: 'caregiver',
        title: 'Caregiver app foundation',
        rows: [
          { label: 'Kickoff gap', value: 'Dedicated designer left 1 week before kickoff' },
          { label: 'Deliverables', value: 'Visual & token foundation + React architecture' },
          { label: 'Case study', value: 'Open the Caregiver write-up', href: '/work/caregiver-app-foundation/' },
        ],
      },
    };
  }

  if (includesAny(q, ['figma', 'code connect', 'bridge', 'drift', 'sync'])) {
    return {
      mode: 'preview',
      traces: [traces.figma, traces.designSystem],
      answer:
        'Will first built an automated Figma-to-code pipeline that diffed the published Figma library against the repo and opened drift PRs. When bulk library shifts made diff-driven PRs too noisy, he retired the pipeline in July 2026 and moved to Figma Code Connect, the figma-change-triage agent skill, repo agent docs, and custom lint checks enforcing style and token boundaries.',
      card: {
        kind: 'figma-agents',
        title: 'Figma to React path',
        rows: [
          { label: 'Retired pipeline', value: '27 sync PRs (54 & 89 components in single syncs)' },
          { label: 'Active mapping', value: '19 Figma Code Connect component mappings' },
          { label: 'Case study', value: 'Open the Figma & agents write-up', href: '/work/figma-code-connect-agents/' },
        ],
      },
    };
  }

  if (includesAny(q, ['agent', 'ai', 'triage', 'production'])) {
    return {
      mode: 'preview',
      traces: [traces.figma, traces.designSystem],
      answer:
        'Will directs agents across tools like Figma, GitHub, and Jira while continuing to write and review code daily. After retiring the drift-sync pipeline in July 2026, agents triage Figma changes against Code Connect mappings and repo guidelines while lint rules enforce semantic token boundaries.',
      card: {
        kind: 'figma-agents',
        title: 'Agent workflow',
        rows: [
          { label: 'Triage skill', value: 'figma-change-triage' },
          { label: 'Guardrails', value: 'Repo agent docs & token-boundary lint' },
          { label: 'Case study', value: 'Open the Figma & agents write-up', href: '/work/figma-code-connect-agents/' },
        ],
      },
    };
  }

  if (includesAny(q, ['staff', 'pitch', 'design systems role', 'hire', 'role'])) {
    return {
      mode: 'preview',
      traces: [traces.designSystem, traces.figma, traces.career],
      answer:
        'Will brings 15+ years in frontend engineering across React, React Native, and platform architecture, working remote in the US from Greenwich, CT. He writes and reviews code daily while leading a shared cross-platform design system, evolving Figma-to-code agent workflows, and stepping up on product foundations when teams hit a kickoff gap.',
      card: {
        kind: 'role-fit',
        title: 'Role-fit breakdown',
        rows: [
          {
            label: 'Design system',
            value: '262 Storybook stories across 9 consuming packages',
            href: '/work/cross-platform-design-system/',
          },
          {
            label: 'Design-to-code',
            value: '19 Code Connect mappings, agent triage & token lint',
            href: '/work/figma-code-connect-agents/',
          },
          {
            label: 'Product foundation',
            value: 'Caregiver visual, token & React architecture',
            href: '/work/caregiver-app-foundation/',
          },
        ],
      },
    };
  }

  return {
    mode: 'preview',
    traces: [traces.career, traces.designSystem],
    answer:
      'Will Smith is a frontend architecture and design systems engineer in Greenwich, CT (remote US) with 15+ years across React, React Native, and frontend platforms. He currently writes and reviews code daily while leading a shared cross-platform design system and design-to-code workflows.',
    card: {
      kind: 'career',
      title: 'Career timeline',
      rows: [
        { label: 'Present', value: 'Connected Health Platform — Frontend Architecture & Design Systems Lead' },
        { label: '2021', value: 'Resolute Digital — lead developer on seafoodfrommaine.com' },
        { label: '2019–2021', value: 'Weber Shandwick — Mars.com, Cheez-It, corporate site' },
      ],
    },
  };
}
