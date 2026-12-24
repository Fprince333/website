import { useId } from 'react';

type CaseIllustrationProps = {
  slug: string;
  variant?: 'card' | 'hero';
};

export function CaseIllustration({ slug, variant = 'card' }: CaseIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const gridId = `bp-grid-${uid}`;
  const traceId = `bp-trace-${uid}`;
  const isHero = variant === 'hero';

  const ariaLabel =
    slug === 'cross-platform-design-system'
      ? 'Schematic showing semantic design tokens and Storybook primitives wiring into web, mobile, and connected kiosk interfaces'
      : slug === 'figma-code-connect-agents'
        ? 'Schematic comparing retired Figma drift pull requests against the active Code Connect, agent triage, and CI lint pipeline'
        : 'Schematic showing a visual and semantic token specification assembling into a caregiver web application blueprint';

  return (
    <svg
      className={isHero ? 'case-illustration is-hero' : 'case-illustration is-card'}
      viewBox="0 0 640 220"
      role={isHero ? 'img' : undefined}
      aria-label={isHero ? ariaLabel : undefined}
      aria-hidden={isHero ? undefined : true}
      focusable="false"
    >
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.85" className="bp-grid-dot" />
        </pattern>
        <linearGradient id={traceId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--accent-cyan)" />
          <stop offset="100%" stopColor="var(--accent-magenta)" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="640" height="220" fill={`url(#${gridId})`} />

      {slug === 'cross-platform-design-system' ? (
        <g>
          {/* Source token & Storybook hub */}
          <rect x="26" y="24" width="174" height="172" rx="3" className="bp-panel bp-panel-cyan" />
          <line x1="26" y1="48" x2="200" y2="48" className="bp-hairline" />
          <text x="38" y="40" className="bp-label-accent">
            TOKENS &amp; PRIMITIVES
          </text>

          {/* Semantic token swatches */}
          <rect x="38" y="60" width="22" height="14" rx="2" fill="var(--accent-cyan)" />
          <rect x="66" y="60" width="22" height="14" rx="2" fill="var(--accent-magenta)" />
          <rect x="94" y="60" width="22" height="14" rx="2" fill="var(--accent-amber)" />
          <rect x="122" y="60" width="22" height="14" rx="2" fill="var(--status-ok)" />
          <rect x="150" y="60" width="38" height="14" rx="2" className="bp-chip-muted" />

          {/* Component specimen */}
          <rect x="38" y="86" width="150" height="48" rx="2" className="bp-inset" />
          <rect x="48" y="96" width="56" height="6" rx="1" className="bp-bar-ink" />
          <rect x="48" y="108" width="84" height="4" rx="1" className="bp-bar-muted" />
          <rect x="48" y="118" width="52" height="10" rx="2" fill="var(--accent-cyan)" />
          <rect x="106" y="118" width="44" height="10" rx="2" className="bp-outline-cyan" />

          {/* Storybook contract footer */}
          <rect x="38" y="146" width="150" height="38" rx="2" className="bp-panel-magenta-soft" />
          <rect x="48" y="156" width="18" height="18" rx="2" fill="var(--accent-magenta)" fillOpacity="0.22" stroke="var(--accent-magenta)" strokeWidth="1" />
          <text x="57" y="169" textAnchor="middle" className="bp-glyph-magenta">
            S
          </text>
          <text x="74" y="164" className="bp-label-ink">
            STORYBOOK
          </text>
          <text x="74" y="176" className="bp-label-subtle">
            PUBLIC CONTRACT
          </text>

          {/* Routing bus traces */}
          <path d="M 200 110 L 246 110" stroke={`url(#${traceId})`} strokeWidth="1.5" fill="none" />
          <path d="M 246 110 L 246 66 L 284 66" stroke="var(--accent-cyan)" strokeWidth="1.25" fill="none" />
          <path d="M 246 110 L 246 188 L 484 188 L 484 176" stroke="var(--accent-magenta)" strokeWidth="1.25" fill="none" opacity="0.85" />
          <path d="M 484 188 L 574 188 L 574 178" stroke="var(--accent-amber)" strokeWidth="1.25" fill="none" opacity="0.85" />
          <circle cx="200" cy="110" r="3" fill="var(--accent-cyan)" />
          <circle cx="246" cy="110" r="3.5" fill="var(--accent-magenta)" />
          <circle cx="284" cy="66" r="2.8" fill="var(--accent-cyan)" />
          <circle cx="484" cy="176" r="2.8" fill="var(--accent-magenta)" />
          <circle cx="574" cy="178" r="2.8" fill="var(--accent-amber)" />

          {/* Surface 1: React Web browser */}
          <rect x="284" y="26" width="154" height="136" rx="3" className="bp-panel" />
          <line x1="284" y1="46" x2="438" y2="46" className="bp-hairline" />
          <circle cx="296" cy="36" r="2.2" fill="var(--accent-magenta)" opacity="0.7" />
          <circle cx="305" cy="36" r="2.2" fill="var(--accent-amber)" opacity="0.7" />
          <circle cx="314" cy="36" r="2.2" fill="var(--status-ok)" opacity="0.7" />
          <text x="428" y="39" textAnchor="end" className="bp-label-accent">
            WEB
          </text>
          <rect x="296" y="56" width="40" height="94" rx="2" className="bp-inset" />
          <rect x="303" y="65" width="26" height="4" rx="1" fill="var(--accent-cyan)" />
          <rect x="303" y="75" width="22" height="4" rx="1" className="bp-bar-muted" />
          <rect x="303" y="85" width="24" height="4" rx="1" className="bp-bar-muted" />
          <rect x="344" y="56" width="82" height="42" rx="2" className="bp-inset" />
          <rect x="352" y="64" width="44" height="5" rx="1" className="bp-bar-ink" />
          <rect x="352" y="74" width="64" height="4" rx="1" className="bp-bar-muted" />
          <rect x="352" y="83" width="38" height="9" rx="2" fill="var(--accent-cyan)" />
          <rect x="344" y="106" width="38" height="44" rx="2" className="bp-inset" />
          <rect x="388" y="106" width="38" height="44" rx="2" className="bp-inset" />

          {/* Surface 2: React Native mobile */}
          <rect x="454" y="26" width="60" height="150" rx="7" className="bp-panel" />
          <rect x="474" y="33" width="20" height="3" rx="1.5" className="bp-bar-muted" />
          <text x="484" y="48" textAnchor="middle" className="bp-label-magenta">
            MOBILE
          </text>
          <rect x="462" y="56" width="44" height="38" rx="2" className="bp-inset" />
          <rect x="467" y="63" width="24" height="4" rx="1" className="bp-bar-ink" />
          <rect x="467" y="72" width="34" height="3" rx="1" className="bp-bar-muted" />
          <rect x="467" y="80" width="28" height="8" rx="2" fill="var(--accent-cyan)" />
          <rect x="462" y="102" width="44" height="36" rx="2" className="bp-inset" />
          <rect x="467" y="110" width="32" height="4" rx="1" className="bp-bar-muted" />
          <rect x="467" y="119" width="26" height="4" rx="1" className="bp-bar-muted" />
          <rect x="462" y="146" width="44" height="16" rx="2" fill="var(--accent-cyan)" fillOpacity="0.22" stroke="var(--accent-cyan)" strokeWidth="1" />

          {/* Surface 3: Connected kiosk */}
          <rect x="532" y="32" width="84" height="146" rx="4" className="bp-panel" />
          <line x1="532" y1="52" x2="616" y2="52" className="bp-hairline" />
          <text x="574" y="45" textAnchor="middle" className="bp-label-amber">
            KIOSK
          </text>
          <rect x="542" y="62" width="64" height="44" rx="2" className="bp-inset" />
          <rect x="549" y="71" width="38" height="5" rx="1" className="bp-bar-ink" />
          <rect x="549" y="82" width="48" height="4" rx="1" className="bp-bar-muted" />
          <rect x="549" y="91" width="36" height="4" rx="1" className="bp-bar-muted" />
          {/* Oversized accessible kiosk touch button */}
          <rect x="542" y="116" width="64" height="24" rx="3" fill="var(--accent-cyan)" />
          <rect x="556" y="126" width="36" height="4" rx="1" fill="var(--accent-ink)" />
          <rect x="542" y="148" width="64" height="18" rx="2" className="bp-outline-cyan" />
          {/* Pedestal hint */}
          <line x1="556" y1="196" x2="592" y2="196" className="bp-hairline-strong" />
          <line x1="574" y1="178" x2="574" y2="196" className="bp-hairline-strong" />
        </g>
      ) : slug === 'figma-code-connect-agents' ? (
        <g>
          {/* Left retired drift-sync zone */}
          <rect x="24" y="24" width="210" height="172" rx="3" className="bp-panel-muted" strokeDasharray="4 3" />
          <text x="36" y="42" className="bp-label-subtle">
            RETIRED · BULK DRIFT PRS
          </text>
          <line x1="24" y1="50" x2="234" y2="50" className="bp-hairline" />

          {/* Figma glyph on left */}
          <g transform="translate(44, 86)">
            <rect x="0" y="0" width="12" height="12" rx="6" className="bp-node-muted" />
            <rect x="12" y="0" width="12" height="12" rx="6" className="bp-node-muted" />
            <rect x="0" y="12" width="12" height="12" rx="6" className="bp-node-muted" />
            <circle cx="18" cy="18" r="6" className="bp-node-muted" />
            <rect x="0" y="24" width="12" height="12" rx="6" className="bp-node-muted" />
          </g>

          {/* Tangled dashed drift fan-out lines */}
          <path d="M 74 96 C 98 76, 114 114, 138 74" className="bp-drift-line" />
          <path d="M 74 102 C 102 102, 108 82, 138 104" className="bp-drift-line" />
          <path d="M 74 108 C 98 128, 114 96, 138 134" className="bp-drift-line" />
          <path d="M 74 114 C 100 144, 116 140, 138 162" className="bp-drift-line" />

          {/* Stacked noisy PR chips */}
          {[64, 94, 124, 154].map((y, idx) => (
            <g key={y}>
              <rect x="138" y={y} width="82" height="22" rx="2" className="bp-inset" />
              <text x="147" y={y + 14} className="bp-label-subtle">
                DIFF PR
              </text>
              <rect x="190" y={y + 8} width={12 + (idx % 2) * 8} height="4" rx="1" fill="var(--accent-magenta)" opacity="0.55" />
              <rect x="190" y={y + 14} width={18 - (idx % 2) * 6} height="3" rx="1" fill="var(--accent-amber)" opacity="0.5" />
            </g>
          ))}

          {/* Transition chevron */}
          <path d="M 248 110 L 274 110" stroke={`url(#${traceId})`} strokeWidth="2" fill="none" />
          <path d="M 268 104 L 276 110 L 268 116" stroke="var(--accent-magenta)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Right active pipeline zone */}
          <rect x="288" y="24" width="328" height="172" rx="3" className="bp-panel bp-panel-cyan" />
          <text x="302" y="42" className="bp-label-accent">
            ACTIVE · CODE CONNECT + AGENT TRIAGE
          </text>
          <line x1="288" y1="50" x2="616" y2="50" className="bp-hairline" />

          {/* Stage 1: Code Connect */}
          <rect x="302" y="64" width="90" height="88" rx="2" className="bp-inset" />
          <text x="347" y="80" textAnchor="middle" className="bp-label-ink">
            CODE CONNECT
          </text>
          <rect x="314" y="92" width="22" height="22" rx="3" fill="var(--accent-magenta)" fillOpacity="0.18" stroke="var(--accent-magenta)" strokeWidth="1" />
          <circle cx="325" cy="103" r="4.5" fill="var(--accent-magenta)" />
          <line x1="336" y1="103" x2="358" y2="103" stroke="var(--accent-cyan)" strokeWidth="1.5" />
          <rect x="358" y="92" width="22" height="22" rx="3" fill="var(--accent-cyan)" fillOpacity="0.16" stroke="var(--accent-cyan)" strokeWidth="1" />
          <text x="369" y="106" textAnchor="middle" className="bp-label-accent">
            &lt;/&gt;
          </text>
          <rect x="314" y="124" width="66" height="4" rx="1" className="bp-bar-muted" />
          <rect x="314" y="133" width="46" height="4" rx="1" fill="var(--accent-cyan)" opacity="0.6" />

          {/* Connector 1 -> 2 */}
          <line x1="392" y1="108" x2="408" y2="108" stroke="var(--accent-cyan)" strokeWidth="1.5" />
          <circle cx="408" cy="108" r="2.5" fill="var(--accent-cyan)" />

          {/* Stage 2: Agent Triage */}
          <rect x="408" y="64" width="94" height="88" rx="2" className="bp-inset bp-inset-cyan" />
          <text x="455" y="80" textAnchor="middle" className="bp-label-accent">
            AGENT TRIAGE
          </text>
          {[92, 108, 124].map((y) => (
            <g key={y}>
              <rect x="418" y={y} width="10" height="10" rx="2" fill="var(--status-ok)" fillOpacity="0.18" stroke="var(--status-ok)" strokeWidth="1" />
              <path d={`M 420.5 ${y + 5.2} L 422.5 ${y + 7.2} L 426 ${y + 3}`} stroke="var(--status-ok)" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="434" y={y + 3} width="56" height="4" rx="1" className="bp-bar-ink" />
            </g>
          ))}
          <text x="455" y="145" textAnchor="middle" className="bp-label-subtle">
            TRIAGE SKILL
          </text>

          {/* Connector 2 -> 3 */}
          <line x1="502" y1="108" x2="518" y2="108" stroke="var(--accent-cyan)" strokeWidth="1.5" />
          <circle cx="518" cy="108" r="2.5" fill="var(--accent-cyan)" />

          {/* Stage 3: Lint Gate */}
          <rect x="518" y="64" width="84" height="88" rx="2" className="bp-inset" />
          <text x="560" y="80" textAnchor="middle" className="bp-label-ink">
            LINT GATE
          </text>
          {/* Blocked raw hex */}
          <rect x="528" y="92" width="64" height="18" rx="2" fill="var(--accent-magenta)" fillOpacity="0.14" stroke="var(--accent-magenta)" strokeWidth="1" />
          <text x="535" y="104" className="bp-label-magenta">
            #RAW
          </text>
          <path d="M 576 97 L 584 105 M 584 97 L 576 105" stroke="var(--accent-magenta)" strokeWidth="1.4" strokeLinecap="round" />
          {/* Passed semantic token */}
          <rect x="528" y="118" width="64" height="20" rx="2" fill="var(--status-ok)" fillOpacity="0.14" stroke="var(--status-ok)" strokeWidth="1" />
          <text x="535" y="131" className="bp-label-ok">
            TOKEN
          </text>
          <path d="M 575 128 L 578.5 131.5 L 585 124.5" stroke="var(--status-ok)" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Footer toolchain strip */}
          <line x1="302" y1="166" x2="602" y2="166" className="bp-hairline" />
          <text x="302" y="182" className="bp-label-subtle">
            FIGMA  ·  GITHUB  ·  JIRA  ·  REPO AGENT DOCS
          </text>
        </g>
      ) : (
        <g>
          {/* Left panel: Visual & Token Specification */}
          <rect x="26" y="24" width="204" height="172" rx="3" className="bp-panel bp-panel-cyan" />
          <line x1="26" y1="48" x2="230" y2="48" className="bp-hairline" />
          <text x="38" y="40" className="bp-label-accent">
            VISUAL &amp; TOKEN SPEC
          </text>

          {/* Type scale block */}
          <rect x="38" y="58" width="180" height="44" rx="2" className="bp-inset" />
          <text x="48" y="86" className="bp-type-specimen">
            Aa
          </text>
          <rect x="86" y="68" width="84" height="6" rx="1" className="bp-bar-ink" />
          <rect x="86" y="79" width="114" height="4" rx="1" className="bp-bar-muted" />
          <rect x="86" y="88" width="66" height="4" rx="1" fill="var(--accent-cyan)" opacity="0.7" />

          {/* Semantic color tokens */}
          <text x="38" y="117" className="bp-label-subtle">
            COLOR ROLES
          </text>
          <rect x="38" y="123" width="38" height="18" rx="2" fill="var(--accent-cyan)" />
          <rect x="82" y="123" width="38" height="18" rx="2" fill="var(--accent-magenta)" />
          <rect x="126" y="123" width="38" height="18" rx="2" fill="var(--status-ok)" />
          <rect x="170" y="123" width="48" height="18" rx="2" className="bp-chip-muted" />

          {/* Spacing rhythm ruler */}
          <text x="38" y="159" className="bp-label-subtle">
            SPACING SCALE
          </text>
          <rect x="38" y="166" width="10" height="14" rx="1.5" fill="var(--accent-cyan)" opacity="0.55" />
          <rect x="54" y="166" width="18" height="14" rx="1.5" fill="var(--accent-cyan)" opacity="0.7" />
          <rect x="78" y="166" width="30" height="14" rx="1.5" fill="var(--accent-cyan)" opacity="0.85" />
          <rect x="114" y="166" width="48" height="14" rx="1.5" fill="var(--accent-cyan)" />
          <text x="172" y="177" className="bp-label-subtle">
            4·8·16
          </text>

          {/* Projection traces */}
          <path d="M 230 80 L 284 68" stroke="var(--accent-cyan)" strokeWidth="1.25" fill="none" />
          <path d="M 230 132 L 284 122" stroke="var(--accent-magenta)" strokeWidth="1.25" fill="none" opacity="0.85" />
          <path d="M 230 172 L 284 166" stroke="var(--status-ok)" strokeWidth="1.25" fill="none" opacity="0.85" />
          <circle cx="230" cy="80" r="2.8" fill="var(--accent-cyan)" />
          <circle cx="230" cy="132" r="2.8" fill="var(--accent-magenta)" />
          <circle cx="230" cy="172" r="2.8" fill="var(--status-ok)" />
          <circle cx="284" cy="68" r="2.8" fill="var(--accent-cyan)" />
          <circle cx="284" cy="122" r="2.8" fill="var(--accent-magenta)" />
          <circle cx="284" cy="166" r="2.8" fill="var(--status-ok)" />

          {/* Right panel: Brand-free Caregiver Web UI Blueprint */}
          <rect x="284" y="22" width="330" height="176" rx="3" className="bp-panel" />
          <line x1="284" y1="44" x2="614" y2="44" className="bp-hairline" />
          <circle cx="297" cy="33" r="2.4" fill="var(--accent-magenta)" opacity="0.7" />
          <circle cx="307" cy="33" r="2.4" fill="var(--accent-amber)" opacity="0.7" />
          <circle cx="317" cy="33" r="2.4" fill="var(--status-ok)" opacity="0.7" />
          <text x="602" y="36" textAnchor="end" className="bp-label-subtle">
            REACT WEB ARCHITECTURE
          </text>

          {/* Sidebar nav rail */}
          <rect x="296" y="54" width="66" height="132" rx="2" className="bp-inset" />
          <rect x="304" y="64" width="50" height="14" rx="2" fill="var(--accent-cyan)" fillOpacity="0.18" stroke="var(--accent-cyan)" strokeWidth="1" />
          <rect x="311" y="69" width="32" height="4" rx="1" fill="var(--accent-cyan)" />
          <rect x="306" y="88" width="38" height="4" rx="1" className="bp-bar-muted" />
          <rect x="306" y="102" width="44" height="4" rx="1" className="bp-bar-muted" />
          <rect x="306" y="116" width="34" height="4" rx="1" className="bp-bar-muted" />
          <rect x="306" y="130" width="40" height="4" rx="1" className="bp-bar-muted" />

          {/* Top header summary card */}
          <rect x="372" y="54" width="230" height="42" rx="2" className="bp-inset" />
          <circle cx="390" cy="75" r="9" fill="var(--accent-cyan)" fillOpacity="0.2" stroke="var(--accent-cyan)" strokeWidth="1" />
          <rect x="408" y="67" width="76" height="5" rx="1" className="bp-bar-ink" />
          <rect x="408" y="78" width="104" height="4" rx="1" className="bp-bar-muted" />
          <rect x="546" y="67" width="46" height="16" rx="2" fill="var(--status-ok)" fillOpacity="0.16" stroke="var(--status-ok)" strokeWidth="1" />
          <circle cx="556" cy="75" r="2.5" fill="var(--status-ok)" />
          <rect x="563" y="73" width="22" height="4" rx="1" fill="var(--status-ok)" />

          {/* Lower two feature cards */}
          <rect x="372" y="106" width="110" height="80" rx="2" className="bp-inset" />
          <rect x="382" y="116" width="52" height="5" rx="1" className="bp-bar-ink" />
          {[130, 144, 158].map((y, idx) => (
            <g key={y}>
              <circle cx="386" cy={y + 2} r="2.4" fill={idx === 0 ? 'var(--accent-cyan)' : 'var(--accent-magenta)'} />
              <rect x="394" y={y} width={74 - idx * 12} height="4" rx="1" className="bp-bar-muted" />
            </g>
          ))}
          <rect x="382" y="170" width="44" height="8" rx="2" fill="var(--accent-cyan)" />

          <rect x="492" y="106" width="110" height="80" rx="2" className="bp-inset" />
          <rect x="502" y="116" width="60" height="5" rx="1" className="bp-bar-ink" />
          <rect x="502" y="130" width="90" height="18" rx="2" className="bp-panel" />
          <rect x="508" y="137" width="48" height="4" rx="1" fill="var(--accent-cyan)" />
          <rect x="502" y="156" width="90" height="18" rx="2" className="bp-panel" />
          <rect x="508" y="163" width="60" height="4" rx="1" className="bp-bar-muted" />
        </g>
      )}
    </svg>
  );
}
