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
      'The shared design system covers web, mobile, and connected kiosk products: 262 Storybook stories across 9 consuming packages. Lewis Rhine and Corey originally started it. Will took over leadership. Spencer Goodwine and Alex Lee continue to maintain and contribute. Will is not the sole owner.',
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
      'Read the shared React and React Native system: 262 Storybook stories, 9 consuming packages, leadership taken over by Will after Lewis Rhine and Corey started it. Spencer Goodwine and Alex Lee continue to contribute.',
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
        'On the Caregiver web application, the dedicated designer originally assigned left a week before kickoff. Will stepped in to fill that gap and built the visual and token foundation himself, alongside the frontend architecture. That is specific to Caregiver. It is not a claim that he directed visual design on older work.',
      card: {
        kind: 'caregiver',
        title: 'Caregiver app foundation',
        rows: [
          { label: 'Gap', value: 'Designer left a week before kickoff' },
          { label: 'Will’s role', value: 'Visual and token foundation, plus frontend architecture' },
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
        'Will built a Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift PRs. That work produced 27 sync PRs, and single syncs flagged 54 and 89 changed components. In July 2026 he retired the pipeline in favor of Figma Code Connect mappings for 19 components, an agent skill for Figma change triage, repo agent docs, and custom lint checks that enforce style and token boundaries.',
      card: {
        kind: 'figma-agents',
        title: 'Figma to React path',
        rows: [
          { label: 'Earlier pipeline', value: '27 sync PRs; syncs flagged 54 and 89 components' },
          { label: 'Current mapping', value: '19 Figma Code Connect component mappings' },
          { label: 'Case study', value: 'Open the Figma and agents write-up', href: '/work/figma-code-connect-agents/' },
        ],
      },
    };
  }

  if (includesAny(q, ['agent', 'ai', 'triage', 'production'])) {
    return {
      mode: 'preview',
      traces: [traces.figma, traces.designSystem],
      answer:
        'Will directs agents as part of the design-to-code workflow. After retiring the drift-sync pipeline in July 2026, the production path is Figma Code Connect, an agent skill for Figma change triage, repo agent docs, and custom lint checks for style and token boundaries. He still writes and reviews code daily, and the work runs across tools like Figma, GitHub, and Jira.',
      card: {
        kind: 'figma-agents',
        title: 'Agent workflow',
        rows: [
          { label: 'Triage skill', value: 'figma-change-triage' },
          { label: 'Guardrails', value: 'Repo agent docs and token-boundary lint checks' },
          { label: 'Human role', value: 'Will writes and reviews code daily' },
        ],
      },
    };
  }

  if (includesAny(q, ['staff', 'pitch', 'design systems role', 'hire', 'role'])) {
    return {
      mode: 'preview',
      traces: [traces.designSystem, traces.figma, traces.career],
      answer:
        'Will is a frontend architecture and design systems engineer with 15+ years in React, React Native, and frontend platforms, based in Greenwich, CT and working remote in the US. In his current role he took over leadership of a shared cross-platform design system used by web, mobile, and kiosk products, and he still writes and reviews code daily. The Staff-level case is the combination of that system leadership, the Figma-to-code path he built and then replaced with Code Connect and agent triage, and the Caregiver foundation he built when the design seat was empty a week before kickoff.',
      card: {
        kind: 'role-fit',
        title: 'Role-fit breakdown',
        rows: [
          {
            label: 'Design systems',
            value: 'Took over leadership of the shared cross-platform system',
            href: '/work/cross-platform-design-system/',
          },
          { label: 'Platform', value: 'React, React Native, web, mobile, and kiosk' },
          { label: 'Applied agents', value: 'Code Connect, triage skill, and token-boundary lint' },
        ],
      },
    };
  }

  return {
    mode: 'preview',
    traces: [traces.career, traces.designSystem],
    answer:
      'Will Smith is a frontend architecture and design systems engineer in Greenwich, CT, working remote in the US, with 15+ years in React, React Native, and frontend platforms. In his current role he writes and reviews code daily and leads the shared cross-platform design system he took over. Earlier he was a Senior Software Engineer at Resolute Digital in 2021 and a Senior Technical Producer at Weber Shandwick from April 2019 to 2021.',
    card: {
      kind: 'career',
      title: 'Career timeline',
      rows: [
        { label: 'Present', value: 'Connected Health Platform — design systems and frontend architecture' },
        { label: '2021', value: 'Resolute Digital — lead developer on seafoodfrommaine.com' },
        { label: '2019–2021', value: 'Weber Shandwick — Mars.com, Cheez-It, corporate site' },
      ],
    },
  };
}
