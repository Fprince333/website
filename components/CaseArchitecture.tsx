import { CockpitLink } from '@/components/CockpitLink';

export function CaseArchitecture({ slug }: { slug: string }) {
  if (slug === 'cross-platform-design-system') {
    return (
      <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
        <div className="case-section-head">
          <p className="mono case-eyebrow">SYSTEM TOPOLOGY</p>
          <h2 id="arch-diagram-heading">Shared foundation to 9 consuming packages</h2>
        </div>

        <div className="arch-flow">
          <div className="arch-node arch-node-core">
            <span className="mono arch-tag">LAYER 01 // FOUNDATION</span>
            <h3>Semantic Tokens &amp; Shared Primitives</h3>
            <p>Shared React &amp; React Native component contracts and token boundaries.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-node arch-node-contract">
            <span className="mono arch-tag">LAYER 02 // PUBLIC CONTRACT</span>
            <h3>262 Storybook Stories</h3>
            <p>Verified states and component variants inspected by consuming product teams.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-surfaces" aria-label="Consuming product surfaces across 9 packages">
            <div className="arch-surface-card">
              <span className="mono arch-tag">REACT WEB</span>
              <strong>Web Products</strong>
            </div>
            <div className="arch-surface-card">
              <span className="mono arch-tag">REACT NATIVE</span>
              <strong>Mobile Apps</strong>
            </div>
            <div className="arch-surface-card">
              <span className="mono arch-tag">HARDWARE UI</span>
              <strong>Connected Kiosks</strong>
            </div>
          </div>
        </div>

        <div className="arch-lineage">
          <div>
            <span className="mono">STARTED BY</span>
            <strong>Founding Teammates</strong>
          </div>
          <div>
            <span className="mono">LEADERSHIP</span>
            <strong>Will Smith</strong>
          </div>
          <div>
            <span className="mono">MAINTAINERS</span>
            <strong>Core Engineering Team</strong>
          </div>
        </div>
      </section>
    );
  }

  if (slug === 'figma-code-connect-agents') {
    return (
      <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
        <div className="case-section-head">
          <p className="mono case-eyebrow">WORKFLOW EVOLUTION</p>
          <h2 id="arch-diagram-heading">From automated drift PRs to Code Connect &amp; agent triage</h2>
        </div>

        <div className="arch-compare">
          <div className="arch-phase arch-phase-retired">
            <div className="arch-phase-head">
              <span className="mono arch-badge-muted">RETIRED JULY 2026</span>
              <h3>Automated Figma Sync Pipeline</h3>
            </div>
            <ol className="arch-steps">
              <li>
                <span className="mono">01</span>
                <span>Diffed published Figma library against the codebase</span>
              </li>
              <li>
                <span className="mono">02</span>
                <span>Opened 27 automated drift sync pull requests</span>
              </li>
              <li>
                <span className="mono">03</span>
                <span>Single syncs flagged 54 and 89 changed components</span>
              </li>
            </ol>
          </div>

          <div className="arch-phase arch-phase-active">
            <div className="arch-phase-head">
              <span className="mono arch-badge-active">ACTIVE WORKFLOW</span>
              <h3>Code Connect + Agent Triage + Lint</h3>
            </div>
            <ol className="arch-steps">
              <li>
                <span className="mono">01</span>
                <span>19 Figma Code Connect mappings bind design to shipped code</span>
              </li>
              <li>
                <span className="mono">02</span>
                <span>
                  <code>figma-change-triage</code> agent skill + repo agent docs across Figma, GitHub &amp; Jira
                </span>
              </li>
              <li>
                <span className="mono">03</span>
                <span>Custom lint rules enforce style and semantic token boundaries</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="arch-cta-bar">
          <p>Test how the triage rules evaluate raw hex values, contrast, and kiosk tap targets.</p>
          <CockpitLink className="btn btn-primary" href="/#triage" target="lab">
            Try Figma Lab →
          </CockpitLink>
        </div>
      </section>
    );
  }

  return (
    <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
      <div className="case-section-head">
        <p className="mono case-eyebrow">KICKOFF FOUNDATION</p>
        <h2 id="arch-diagram-heading">Three layers built together after the kickoff gap</h2>
      </div>

      <div className="arch-stack">
        <div className="arch-stack-tier">
          <span className="mono arch-tag">01 // VISUAL FOUNDATION</span>
          <div>
            <h3>Typography, Surfaces &amp; Component Rules</h3>
            <p>Stepped in after the dedicated designer left a week before kickoff so product work started from coherent visual rules.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">02 // TOKEN FOUNDATION</span>
          <div>
            <h3>Semantic Color, Type &amp; Spacing Contracts</h3>
            <p>Named token boundaries built directly for engineering consumption rather than one-off screen styling.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">03 // FRONTEND ARCHITECTURE</span>
          <div>
            <h3>Caregiver React Implementation</h3>
            <p>Application architecture authored on top of the token layer while writing and reviewing code daily.</p>
          </div>
        </div>
      </div>

      <p className="arch-footnote mono">
        SCOPE: Specific to Caregiver’s kickoff gap — not a claim of visual design direction on older work.
      </p>
    </section>
  );
}
