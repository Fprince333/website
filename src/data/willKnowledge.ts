export type AgentCardKind =
  | 'role-fit'
  | 'design-system'
  | 'career'
  | 'figma-agents'
  | 'caregiver'
  | 'contact';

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

export type AgentHistoryTurn = {
  question: string;
  answer: string;
};

export type AgentPayload = {
  traces: AgentTrace[];
  answer: string;
  card: AgentCard | null;
  followUps?: string[];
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
    experience: '15+ years in frontend engineering across React, React Native, and frontend architecture.',
    email: 'lwilsonsmith@gmail.com',
    linkedin: 'https://www.linkedin.com/in/lwilsonsmith',
    github: 'https://github.com/Fprince333',
  },
  currentRole: {
    org: 'Connected Health Platform',
    role: 'Senior Software Engineer / Frontend Architecture & Design Systems Lead',
    present:
      'Will writes and reviews code every day. He leads the shared React and React Native design system, design-to-code tooling, and agent workflows across Figma, GitHub, and Jira.',
    designSystem:
      'The shared design system covers web apps, native mobile apps, and touch-first connected kiosk screens (including 44px minimum kiosk tap targets and WCAG AA 4.5:1 contrast): 262 Storybook stories across 9 consuming packages. Teams inspect component states, accessibility behavior, and edge cases in Storybook before upgrading. Earlier teammates originally started it. Will took over leadership, and fellow engineers continue to maintain and contribute. Will is not the sole owner.',
  },
  figma: {
    pipeline:
      'Will built an automated Figma-to-code sync pipeline that diffed the published Figma library against the repo and opened drift PRs. There were 27 automated sync PRs across its run. Single syncs flagged 54 and 89 changed components, which created noisy bulk diffs that were painful to review.',
    retirement:
      'He retired that pipeline in July 2026 in favor of Figma Code Connect mappings (19 component mappings linking Figma components straight to shipped code), an agent skill for Figma change triage named figma-change-triage, repo agent docs, and custom lint checks catching hardcoded colors and inline style overrides in CI.',
  },
  caregiver:
    'On the Caregiver web app, the assigned designer left 1 week before kickoff, leaving engineering without visual direction or design tokens. Will stepped in to fill the gap and built the visual foundation (typography, color roles, spacing, surfaces) and semantic tokens himself in the same pass as the React web frontend architecture. That work was specific to Caregiver and does not mean he directed visual design on older work.',
  past: [
    'Senior Software Engineer at Resolute Digital (Weber Shandwick), 2021. Lead developer on seafoodfrommaine.com and full-stack/frontend product delivery.',
    'Senior Technical Producer at Weber Shandwick, April 2019–2021. Rebuilt the Mars.com corporate homepage and design system, led the Cheez-It fan avatar builder interactive experience, and owned the Weber Shandwick corporate site refresh.',
    'Technical Producer/PM at Architectural Systems for 2 years, including a legacy eCommerce rewrite.',
    'Software Engineer at PrePlay, later Crossfield Digital / FanVision, building a Rails API and marketing and conversion sites with rich UI animations.',
    'General Assembly student and paid teaching assistant / Expert in Residence.',
    'Kenyon College BA in English.',
  ],
} as const;

export function knowledgeDocument() {
  return [
    `Name: ${willKnowledge.identity.name} (${willKnowledge.identity.legalName}).`,
    `Location: ${willKnowledge.identity.location}. Work mode: ${willKnowledge.identity.workMode}.`,
    `Contact: Email ${willKnowledge.identity.email}, LinkedIn ${willKnowledge.identity.linkedin}, GitHub ${willKnowledge.identity.github}.`,
    willKnowledge.identity.experience,
    `${willKnowledge.currentRole.org}: ${willKnowledge.currentRole.role}. ${willKnowledge.currentRole.present}`,
    willKnowledge.currentRole.designSystem,
    willKnowledge.figma.pipeline,
    willKnowledge.figma.retirement,
    willKnowledge.caregiver,
    ...willKnowledge.past,
    'Case studies on this portfolio: /work/cross-platform-design-system/, /work/figma-code-connect-agents/, /work/caregiver-app-foundation/.',
    'This portfolio also includes Figma Lab (an interactive demo of figma-change-triage checking Code Connect, token lint, WCAG contrast, and 44px kiosk tap targets) and a playable Trench Run game.',
    'Describe AI work as directing agents. Do not name a specific coding-agent product.',
    'Keep Will’s current employer generic as a connected health platform rather than naming a company.',
    'Do not invent metrics, time savings, technologies, or ownership claims that are not in this document.',
  ].join('\n');
}

const traces = {
  designSystem: {
    id: 'ds',
    label: 'Querying Cross-Platform Design System',
    detail:
      'Read the shared React and React Native system: 262 Storybook stories, 9 consuming packages, web/mobile/kiosk support, leadership taken over by Will after earlier teammates started it, with fellow engineers continuing to maintain it.',
  },
  figma: {
    id: 'figma',
    label: 'Inspecting Figma Code Connect',
    detail:
      'Read the July 2026 shift from the drift-sync pipeline (27 sync PRs; 54 & 89 components in single syncs) to 19 Code Connect mappings, the figma-change-triage agent skill, repo agent docs, and CI token lint checks.',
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
      'Read that the assigned designer left 1 week before kickoff, and Will stepped in to build the visual and token foundation alongside the React frontend architecture.',
  },
  contact: {
    id: 'contact',
    label: 'Checking Contact Details',
    detail: 'Read verified profile details: Greenwich, CT (Remote US), email, LinkedIn, and GitHub.',
  },
} as const;

type Topic =
  | 'greeting'
  | 'contact'
  | 'location'
  | 'daily-coding'
  | 'design-system'
  | 'figma-retired'
  | 'figma-bridge'
  | 'agents-ai'
  | 'caregiver'
  | 'stack'
  | 'past-mars'
  | 'past-resolute'
  | 'past-earlier'
  | 'education'
  | 'career'
  | 'role-fit'
  | 'portfolio-site'
  | 'unknown';

const contactCard: AgentCard = {
  kind: 'contact',
  title: 'Get in touch',
  rows: [
    { label: 'Location', value: 'Greenwich, CT (Remote US)' },
    { label: 'Email', value: willKnowledge.identity.email, href: `mailto:${willKnowledge.identity.email}` },
    { label: 'LinkedIn', value: 'linkedin.com/in/lwilsonsmith', href: willKnowledge.identity.linkedin },
    { label: 'GitHub', value: 'github.com/Fprince333', href: willKnowledge.identity.github },
  ],
};

const designSystemCard: AgentCard = {
  kind: 'design-system',
  title: 'Cross-Platform Design System',
  rows: [
    { label: 'Coverage', value: '262 Storybook stories across 9 consuming packages' },
    { label: 'Targets', value: 'React web, React Native mobile & connected kiosks' },
    { label: 'Case study', value: 'Open the Design System write-up', href: '/work/cross-platform-design-system/' },
  ],
};

const figmaCard: AgentCard = {
  kind: 'figma-agents',
  title: 'Figma to React path',
  rows: [
    { label: 'Retired pipeline', value: '27 sync PRs (54 & 89 components in single syncs)' },
    { label: 'Active workflow', value: '19 Code Connect mappings, figma-change-triage & CI lint' },
    { label: 'Case study', value: 'Open the Figma & agents write-up', href: '/work/figma-code-connect-agents/' },
  ],
};

const agentCard: AgentCard = {
  kind: 'figma-agents',
  title: 'Agent workflow',
  rows: [
    { label: 'Triage skill', value: 'figma-change-triage' },
    { label: 'Guardrails', value: 'Repo agent docs & CI token lint' },
    { label: 'Case study', value: 'Open the Figma & agents write-up', href: '/work/figma-code-connect-agents/' },
  ],
};

const caregiverCard: AgentCard = {
  kind: 'caregiver',
  title: 'Caregiver app foundation',
  rows: [
    { label: 'Kickoff gap', value: 'Assigned designer left 1 week before kickoff' },
    { label: 'Deliverables', value: 'Visual & token foundation + React architecture' },
    { label: 'Case study', value: 'Open the Caregiver write-up', href: '/work/caregiver-app-foundation/' },
  ],
};

const roleFitCard: AgentCard = {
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
};

const careerCard: AgentCard = {
  kind: 'career',
  title: 'Career timeline',
  rows: [
    { label: 'Present', value: 'Connected Health Platform · Frontend Architecture & Design Systems Lead' },
    { label: '2021', value: 'Resolute Digital · lead developer on seafoodfrommaine.com' },
    { label: '2019–2021', value: 'Weber Shandwick · Mars.com, Cheez-It, corporate site' },
  ],
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasTerm(text: string, term: string) {
  const escaped = escapeRegExp(term).replace(/\s+/g, '\\s+');
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, 'i').test(text);
}

function scoreTerms(text: string, terms: Array<[string, number]>) {
  let score = 0;
  for (const [term, weight] of terms) {
    if (hasTerm(text, term)) score += weight;
  }
  return score;
}

const UNLISTED_TECH = [
  'angular',
  'vue',
  'svelte',
  'python',
  'rust',
  'golang',
  'java',
  'kotlin',
  'swift',
  'flutter',
  'php',
  'dotnet',
  'c#',
  'c++',
  'kubernetes',
  'terraform',
  'graphql',
  'aws',
  'azure',
  'gcp',
  'postgres',
  'mongodb',
  'redis',
  'docker',
  'django',
  'laravel',
] as const;

function findUnlistedTech(text: string): string | null {
  for (const tech of UNLISTED_TECH) {
    if (hasTerm(text, tech)) {
      if (tech === 'dotnet') return '.NET';
      if (tech === 'aws' || tech === 'gcp' || tech === 'php') return tech.toUpperCase();
      if (tech === 'graphql') return 'GraphQL';
      return tech.charAt(0).toUpperCase() + tech.slice(1);
    }
  }
  return null;
}

function inferTopicFromText(text: string): Topic {
  const q = text.toLowerCase().trim();

  if (
    q.length <= 42 &&
    scoreTerms(q, [
      ['hi', 4],
      ['hello', 4],
      ['hey', 4],
      ['howdy', 4],
      ['sup', 3],
      ['who are you', 5],
      ['what can you do', 5],
      ['what can i ask', 5],
      ['help', 3],
    ]) >= 3 &&
    scoreTerms(q, [
      ['figma', 3],
      ['react', 3],
      ['caregiver', 3],
      ['staff', 3],
      ['design system', 3],
      ['contact', 3],
      ['email', 3],
      ['where', 3],
    ]) === 0
  ) {
    return 'greeting';
  }

  const scores: Record<Exclude<Topic, 'greeting' | 'unknown'>, number> = {
    contact: scoreTerms(q, [
      ['email', 6],
      ['contact', 6],
      ['reach', 5],
      ['linkedin', 6],
      ['github', 6],
      ['get in touch', 6],
      ['resume', 5],
      ['cv', 5],
      ['message him', 5],
      ['talk to will', 5],
      ['connect with', 4],
      ['phone', 4],
    ]),
    location: scoreTerms(q, [
      ['where', 4],
      ['location', 6],
      ['based', 5],
      ['live', 4],
      ['lives', 4],
      ['greenwich', 6],
      ['connecticut', 6],
      ['ct', 5],
      ['remote', 6],
      ['timezone', 5],
      ['time zone', 5],
      ['relocate', 5],
      ['onsite', 5],
      ['on-site', 5],
      ['hybrid', 5],
      ['us', 2],
    ]),
    'daily-coding': scoreTerms(q, [
      ['still code', 7],
      ['write code', 6],
      ['code every day', 7],
      ['code daily', 7],
      ['hands on', 6],
      ['hands-on', 6],
      ['coding', 4],
      ['manager', 5],
      ['management', 5],
      ['ic', 5],
      ['individual contributor', 6],
      ['code review', 5],
      ['review code', 6],
    ]),
    'design-system': scoreTerms(q, [
      ['design system', 6],
      ['design systems', 4],
      ['storybook', 7],
      ['262', 7],
      ['9 packages', 7],
      ['consuming packages', 7],
      ['component library', 6],
      ['components', 3],
      ['kiosk', 6],
      ['kiosks', 6],
      ['cross-platform', 5],
      ['cross platform', 5],
      ['sole owner', 7],
      ['ownership', 5],
      ['who started', 6],
      ['maintain', 4],
      ['maintains', 4],
      ['accessibility', 5],
      ['wcag', 5],
      ['tap target', 6],
      ['a11y', 5],
      ['tokens', 3],
    ]),
    'figma-retired': scoreTerms(q, [
      ['retire', 7],
      ['retired', 7],
      ['july 2026', 8],
      ['drift', 6],
      ['sync pipeline', 7],
      ['sync pr', 7],
      ['sync prs', 7],
      ['27', 6],
      ['54', 5],
      ['89', 5],
      ['bulk', 5],
      ['replaced', 6],
      ['replace', 4],
      ['pipeline', 4],
    ]),
    'figma-bridge': scoreTerms(q, [
      ['figma', 6],
      ['code connect', 7],
      ['19', 4],
      ['mappings', 5],
      ['bridge', 5],
      ['design to code', 6],
      ['design-to-code', 6],
      ['handoff', 5],
      ['figma lab', 6],
      ['designers', 3],
    ]),
    'agents-ai': scoreTerms(q, [
      ['ai', 6],
      ['agent', 6],
      ['agents', 6],
      ['figma-change-triage', 8],
      ['triage', 6],
      ['lint', 6],
      ['llm', 5],
      ['jira', 5],
      ['automation', 4],
      ['workflows', 3],
      ['workflow', 3],
      ['production', 2],
      ['copilot', 5],
      ['claude', 5],
      ['cursor', 5],
      ['chatgpt', 5],
      ['which tool', 5],
      ['what tool', 5],
    ]),
    caregiver: scoreTerms(q, [
      ['caregiver', 8],
      ['kickoff', 7],
      ['visual foundation', 7],
      ['token foundation', 7],
      ['visual design', 6],
      ['designer left', 8],
      ['1 week', 6],
      ['one week', 5],
    ]),
    stack: scoreTerms(q, [
      ['react native', 7],
      ['react', 4],
      ['typescript', 6],
      ['javascript', 6],
      ['tech stack', 7],
      ['stack', 6],
      ['languages', 5],
      ['frameworks', 5],
      ['skills', 4],
      ['tools', 3],
      ['mobile', 3],
      ['css', 4],
      ['frontend', 2],
    ]),
    'past-mars': scoreTerms(q, [
      ['mars', 8],
      ['mars.com', 8],
      ['cheez-it', 8],
      ['cheezit', 8],
      ['weber shandwick', 7],
      ['weber', 6],
      ['avatar', 6],
    ]),
    'past-resolute': scoreTerms(q, [
      ['resolute', 8],
      ['seafood', 8],
      ['seafoodfrommaine', 8],
      ['maine', 7],
    ]),
    'past-earlier': scoreTerms(q, [
      ['architectural systems', 8],
      ['ecommerce', 6],
      ['preplay', 8],
      ['crossfield', 8],
      ['fanvision', 8],
      ['rails', 7],
      ['animation', 5],
      ['animations', 5],
    ]),
    education: scoreTerms(q, [
      ['kenyon', 8],
      ['college', 7],
      ['degree', 7],
      ['education', 7],
      ['university', 6],
      ['school', 5],
      ['english', 6],
      ['general assembly', 8],
      ['teaching', 6],
      ['bootcamp', 6],
      ['mentor', 5],
    ]),
    career: scoreTerms(q, [
      ['career', 6],
      ['timeline', 6],
      ['background', 5],
      ['experience', 4],
      ['history', 5],
      ['past', 4],
      ['years', 4],
      ['15', 4],
      ['company', 5],
      ['employer', 6],
      ['who does he work for', 7],
      ['who does will work for', 7],
      ['where does he work', 7],
      ['where does will work', 7],
      ['work for', 5],
      ['current company', 7],
      ['current job', 6],
      ['current role', 5],
      ['who is will', 6],
      ['about will', 5],
      ['summary', 5],
      ['bio', 6],
    ]),
    'role-fit': scoreTerms(q, [
      ['staff', 7],
      ['principal', 6],
      ['pitch', 7],
      ['role fit', 8],
      ['role-fit', 8],
      ['design systems role', 8],
      ['hire', 6],
      ['hiring', 6],
      ['why will', 7],
      ['strengths', 6],
      ['good fit', 7],
      ['fit', 4],
      ['role', 3],
      ['roles', 4],
      ['interview', 5],
    ]),
    'portfolio-site': scoreTerms(q, [
      ['trench run', 8],
      ['trench', 6],
      ['star wars', 7],
      ['game', 6],
      ['synthwave', 7],
      ['this site', 7],
      ['this portfolio', 6],
      ['built this', 7],
    ]),
  };

  if (findUnlistedTech(q)) {
    scores.stack += 6;
  }

  let bestTopic: Topic = 'unknown';
  let bestScore = 0;

  for (const [topic, score] of Object.entries(scores) as Array<[Exclude<Topic, 'greeting' | 'unknown'>, number]>) {
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  return bestScore >= 4 ? bestTopic : 'unknown';
}

function isFollowUpRequest(q: string) {
  return (
    scoreTerms(q, [
      ['tell me more', 5],
      ['more', 3],
      ['elaborate', 5],
      ['deeper', 5],
      ['details', 4],
      ['detail', 4],
      ['why', 3],
      ['how', 2],
      ['explain', 3],
      ['what else', 5],
      ['expand', 4],
      ['about that', 5],
      ['about it', 5],
      ['that', 2],
      ['it', 2],
    ]) >= 3 && q.split(/\s+/).length <= 12
  );
}

function isOutOfScope(q: string) {
  return (
    scoreTerms(q, [
      ['salary', 6],
      ['compensation', 6],
      ['comp', 5],
      ['pay', 5],
      ['rate', 5],
      ['hourly', 6],
      ['weather', 6],
      ['recipe', 6],
      ['joke', 6],
      ['age', 6],
      ['married', 6],
      ['kids', 6],
      ['politics', 6],
      ['stock', 6],
      ['crypto', 6],
      ['sports', 6],
      ['pizza', 6],
      ['movie', 5],
      ['actor', 6],
      ['fresh prince', 7],
      ['slap', 6],
    ]) >= 5
  );
}

function respondForTopic(topic: Topic, q: string, isDeepFollowUp: boolean): AgentPayload {
  switch (topic) {
    case 'greeting':
      return {
        mode: 'preview',
        traces: [],
        answer:
          'Hi! I can answer questions about Will’s cross-platform design system, Figma-to-code and agent workflows, the Caregiver app foundation, past roles, or how to get in touch. What would you like to know?',
        card: null,
        followUps: ['How does the design system work?', 'Pitch Will for a Staff role'],
      };

    case 'contact':
      return {
        mode: 'preview',
        traces: [traces.contact],
        answer: `You can reach Will at ${willKnowledge.identity.email}, or connect on LinkedIn and GitHub. He is based in Greenwich, CT and works remote across the US.`,
        card: contactCard,
        followUps: ['Pitch Will for a Staff role', 'Walk me through his career timeline'],
      };

    case 'location': {
      const asksRelocation = hasTerm(q, 'relocate') || hasTerm(q, 'onsite') || hasTerm(q, 'on-site') || hasTerm(q, 'hybrid');
      return {
        mode: 'preview',
        traces: [traces.contact],
        answer: asksRelocation
          ? `Will is based in Greenwich, CT and works remote in the US. I don't have verified notes on relocation or hybrid preferences, so email him at ${willKnowledge.identity.email} to check directly.`
          : 'Will is based in Greenwich, CT (US Eastern time) and works remote across the US.',
        card: contactCard,
        followUps: ['Pitch Will for a Staff role', 'Does Will still code every day?'],
      };
    }

    case 'daily-coding':
      return {
        mode: 'preview',
        traces: [traces.designSystem, traces.figma],
        answer:
          'Yes, Will writes and reviews code every day. He is a hands-on lead building React and React Native components, frontend architecture, design-to-code tooling, and CI lint checks while also directing agents across Figma, GitHub, and Jira.',
        card: roleFitCard,
        followUps: ['How does the design system work?', 'How does Will direct agents?'],
      };

    case 'design-system': {
      if (hasTerm(q, 'sole owner') || hasTerm(q, 'ownership') || hasTerm(q, 'who started') || hasTerm(q, 'team')) {
        return {
          mode: 'preview',
          traces: [traces.designSystem],
          answer:
            'Earlier teammates originally started the design system. Will took over leadership and continues maintaining and evolving it alongside fellow engineers; he is not the sole owner.',
          card: designSystemCard,
          followUps: ['How many Storybook stories and packages?', 'How does Will bridge Figma and React?'],
        };
      }
      if (hasTerm(q, 'kiosk') || hasTerm(q, 'kiosks') || hasTerm(q, 'accessibility') || hasTerm(q, 'wcag') || hasTerm(q, 'tap target') || hasTerm(q, 'a11y')) {
        return {
          mode: 'preview',
          traces: [traces.designSystem],
          answer:
            'The shared library supports React web, React Native mobile, and touch-first connected kiosk screens from one set of components and semantic tokens. Kiosk screens enforce accessible 44px minimum tap targets and WCAG AA 4.5:1 contrast, which you can test live in Figma Lab.',
          card: designSystemCard,
          followUps: ['How does Will bridge Figma and React?', 'Who maintains the design system?'],
        };
      }
      if (isDeepFollowUp) {
        return {
          mode: 'preview',
          traces: [traces.designSystem],
          answer:
            'Teams inspect component states, accessibility behavior, and edge cases across 262 Storybook stories before pulling upgrades into 9 consuming packages. Every API and token change is weighed against how smoothly web, mobile, and kiosk teams can adopt it outside the library repo.',
          card: null,
          followUps: ['Who started and maintains it?', 'How does Figma connect to the library?'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.designSystem],
        answer:
          'Will leads a shared React and React Native design system covering web apps, mobile apps, and connected kiosks, with 262 Storybook stories across 9 consuming packages. Earlier teammates started it; Will took over leadership and continues writing and reviewing code on it every day alongside fellow engineers.',
        card: designSystemCard,
        followUps: ['How does Will bridge Figma and React?', 'What kiosk constraints does it handle?'],
      };
    }

    case 'figma-retired':
      return {
        mode: 'preview',
        traces: [traces.figma],
        answer:
          'Will originally built an automated Figma-to-code sync pipeline that opened 27 drift PRs, including single syncs that flagged 54 and 89 changed components. Because bulk library updates produced noisy diffs that were painful to review, he retired it in July 2026 and replaced it with 19 Figma Code Connect mappings, the figma-change-triage agent skill, repo agent docs, and custom CI lint checks.',
        card: figmaCard,
        followUps: ['How does Will direct agents?', 'How does the design system work?'],
      };

    case 'figma-bridge':
      if (isDeepFollowUp) {
        return {
          mode: 'preview',
          traces: [traces.figma],
          answer:
            'Before July 2026, Will ran an automated drift pipeline that opened 27 sync PRs (some touching 54 and 89 components at once). Retiring bulk syncs for 19 Code Connect mappings, figma-change-triage, and CI token lint turned noisy batch diffs into targeted, reviewable checks.',
          card: null,
          followUps: ['How does Will direct agents?', 'How does the design system work?'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.figma, traces.designSystem],
        answer:
          'Will links published Figma components straight to shipped React and React Native code using 19 Figma Code Connect mappings, paired with the figma-change-triage agent skill, repo agent docs, and custom CI lint rules. That replaced an earlier automated sync pipeline he retired in July 2026 after bulk diffs became too noisy to review.',
        card: figmaCard,
        followUps: ['Why did he retire the sync pipeline?', 'How does Will direct agents?'],
      };

    case 'agents-ai':
      if (hasTerm(q, 'copilot') || hasTerm(q, 'claude') || hasTerm(q, 'cursor') || hasTerm(q, 'chatgpt') || hasTerm(q, 'which tool') || hasTerm(q, 'what tool')) {
        return {
          mode: 'preview',
          traces: [traces.figma],
          answer:
            'Will focuses on directing agents across Figma, GitHub, and Jira without tying the workflow to a single vendor product. He guides agents with the figma-change-triage skill, repo agent docs, and CI lint checks while continuing to write and review code every day.',
          card: agentCard,
          followUps: ['What replaced the Figma sync pipeline?', 'Does Will still code every day?'],
        };
      }
      if (isDeepFollowUp) {
        return {
          mode: 'preview',
          traces: [traces.figma],
          answer:
            'When a Figma update lands, agents follow the figma-change-triage skill and repo agent docs to verify Code Connect mappings, semantic token usage, contrast, and web/RN/kiosk parity, while custom CI lint rules block hardcoded colors and inline style overrides before merge.',
          card: null,
          followUps: ['Why did he retire the sync pipeline?', 'Pitch Will for a Staff role'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.figma, traces.designSystem],
        answer:
          'Will directs agents across Figma, GitHub, and Jira while continuing to write and review code every day. After retiring the drift-sync pipeline in July 2026, agents triage Figma updates against 19 Code Connect mappings and repo agent docs while CI lint rules catch hardcoded colors and inline style overrides.',
        card: agentCard,
        followUps: ['Why did he retire the sync pipeline?', 'How does the design system work?'],
      };

    case 'caregiver':
      if (isDeepFollowUp) {
        return {
          mode: 'preview',
          traces: [traces.caregiver],
          answer:
            'Will defined typography, color roles, spacing, and surface tokens in the same pass as the React web architecture so component naming, props, and state styles stayed aligned from day one. That visual foundation work was specific to Caregiver’s kickoff gap, not visual design direction on older projects.',
          card: null,
          followUps: ['How does the design system work?', 'Pitch Will for a Staff role'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.caregiver, traces.designSystem],
        answer:
          'On the Caregiver web app, Will stepped in right before kickoff after the assigned designer left, building the visual and token foundation himself alongside the React frontend architecture. That work was specific to Caregiver, not visual design direction on older projects.',
        card: caregiverCard,
        followUps: ['How does the design system work?', 'Where does Will fit a Staff role?'],
      };

    case 'stack': {
      const unlisted = findUnlistedTech(q);
      if (unlisted) {
        return {
          mode: 'preview',
          traces: [traces.designSystem, traces.career],
          answer: `I don't have a verified fact listing ${unlisted} in Will’s background. His verified stack centers on React, React Native, frontend architecture, Storybook, semantic design tokens, Figma Code Connect, custom lint rules, and earlier Ruby on Rails API work. You can email him at ${willKnowledge.identity.email} to ask about ${unlisted} directly.`,
          card: null,
          followUps: ['How does the design system work?', 'How do I contact Will?'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.designSystem, traces.figma],
        answer:
          'Will’s core stack is React, React Native, frontend architecture, Storybook, semantic design tokens, Figma Code Connect, and custom CI lint rules, alongside directing agents across Figma, GitHub, and Jira. Earlier in his career he also built a Ruby on Rails API and interactive marketing sites.',
        card: designSystemCard,
        followUps: ['Does Will still code every day?', 'How does Will bridge Figma and React?'],
      };
    }

    case 'past-mars':
      return {
        mode: 'preview',
        traces: [traces.career],
        answer:
          'At Weber Shandwick (April 2019–2021, Senior Technical Producer), Will rebuilt the Mars.com corporate homepage and design system, led the Cheez-It fan avatar builder interactive experience, and owned the Weber Shandwick corporate site refresh.',
        card: careerCard,
        followUps: ['What did Will build at Resolute Digital?', 'How does the design system work?'],
      };

    case 'past-resolute':
      return {
        mode: 'preview',
        traces: [traces.career],
        answer:
          'At Resolute Digital (Weber Shandwick) in 2021, Will worked as a Senior Software Engineer, serving as lead developer on seafoodfrommaine.com alongside full-stack and frontend product delivery.',
        card: careerCard,
        followUps: ['Tell me about Mars.com and Cheez-It', 'Pitch Will for a Staff role'],
      };

    case 'past-earlier':
      return {
        mode: 'preview',
        traces: [traces.career],
        answer:
          'Earlier in his career, Will spent 2 years as a Technical Producer/PM at Architectural Systems (including a legacy eCommerce rewrite) and worked as a Software Engineer at PrePlay (later Crossfield Digital / FanVision), building a Rails API and conversion sites with rich UI animations.',
        card: careerCard,
        followUps: ['What is Will’s education?', 'Walk me through his current work'],
      };

    case 'education':
      return {
        mode: 'preview',
        traces: [traces.career],
        answer:
          'Will holds a BA in English from Kenyon College, and later attended General Assembly before returning there as a paid teaching assistant and Expert in Residence.',
        card: null,
        followUps: ['Walk me through his career timeline', 'Pitch Will for a Staff role'],
      };

    case 'career': {
      const asksEmployer =
        hasTerm(q, 'company') ||
        hasTerm(q, 'employer') ||
        hasTerm(q, 'who does he work for') ||
        hasTerm(q, 'who does will work for') ||
        hasTerm(q, 'where does he work') ||
        hasTerm(q, 'where does will work') ||
        hasTerm(q, 'work for') ||
        hasTerm(q, 'current company');
      if (asksEmployer) {
        return {
          mode: 'preview',
          traces: [traces.career],
          answer:
            'Will’s current role is listed generically as a connected health platform, where he is a Senior Software Engineer / Frontend Architecture & Design Systems Lead writing and reviewing code every day. Before that he worked at Resolute Digital (2021) and Weber Shandwick (2019–2021).',
          card: careerCard,
          followUps: ['How does the design system work?', 'How do I contact Will?'],
        };
      }
      if (isDeepFollowUp) {
        return {
          mode: 'preview',
          traces: [traces.career],
          answer:
            'Earlier roles include 2 years at Architectural Systems (legacy eCommerce rewrite), Software Engineer at PrePlay / FanVision (Rails API and animated web experiences), paid TA / Expert in Residence at General Assembly, and a BA in English from Kenyon College.',
          card: null,
          followUps: ['Pitch Will for a Staff role', 'How do I contact Will?'],
        };
      }
      return {
        mode: 'preview',
        traces: [traces.career, traces.designSystem],
        answer:
          'Will has 15+ years in frontend engineering across React, React Native, and frontend architecture. Today he leads a cross-platform design system and design-to-code workflows at a connected health platform; earlier he led builds at Resolute Digital (seafoodfrommaine.com), Weber Shandwick (Mars.com, Cheez-It), Architectural Systems, and PrePlay.',
        card: careerCard,
        followUps: ['Tell me about his earlier roles', 'Pitch Will for a Staff role'],
      };
    }

    case 'role-fit':
      return {
        mode: 'preview',
        traces: [traces.designSystem, traces.figma, traces.career],
        answer:
          'Will brings 15+ years in frontend engineering across React, React Native, and frontend architecture, working remote in the US from Greenwich, CT. He writes and reviews code every day while leading a shared cross-platform design system, building Figma-to-code agent workflows, and taking on kickoff visual and token foundations when needed.',
        card: roleFitCard,
        followUps: ['How does Will bridge Figma and React?', 'How do I contact Will?'],
      };

    case 'portfolio-site':
      return {
        mode: 'preview',
        traces: [traces.figma, traces.designSystem],
        answer:
          'This portfolio showcases Will’s work in four cockpit modules: Selected Work (3 architecture case studies), Ask Agent (verified Q&A), Figma Lab (an interactive demo of figma-change-triage rules), and a playable Trench Run mini-game.',
        card: null,
        followUps: ['How does Will bridge Figma and React?', 'Pitch Will for a Staff role'],
      };

    default:
      return {
        mode: 'preview',
        traces: [],
        answer: `I don't have a verified fact for that. I can answer questions about Will’s cross-platform design system, Figma-to-code and agent workflows, the Caregiver app foundation, career timeline, or how to contact him (${willKnowledge.identity.email}).`,
        card: null,
        followUps: ['How does the design system work?', 'How do I contact Will?'],
      };
  }
}

export function answerLocally(question: string, history: AgentHistoryTurn[] = []): AgentPayload {
  const q = question.toLowerCase().trim();

  if (isOutOfScope(q)) {
    return {
      mode: 'preview',
      traces: [],
      answer: `I don't have a verified fact on that. I only answer from Will’s verified engineering and career profile; if it's a hiring or logistics question, you can email him directly at ${willKnowledge.identity.email}.`,
      card: hasTerm(q, 'salary') || hasTerm(q, 'compensation') || hasTerm(q, 'rate') || hasTerm(q, 'pay') ? contactCard : null,
      followUps: ['Pitch Will for a Staff role', 'How does the design system work?'],
    };
  }

  let topic = inferTopicFromText(q);
  let deepFollowUp = false;

  if (topic === 'unknown' && history.length > 0 && isFollowUpRequest(q)) {
    const lastTurn = history[history.length - 1];
    const priorTopic = inferTopicFromText(`${lastTurn.question} ${lastTurn.answer}`);
    if (priorTopic !== 'unknown' && priorTopic !== 'greeting') {
      topic = priorTopic;
      deepFollowUp = true;
    }
  }

  return respondForTopic(topic, q, deepFollowUp);
}
