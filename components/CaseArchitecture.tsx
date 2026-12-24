import { CockpitLink } from '@/components/CockpitLink';

export function CaseArchitecture({ slug }: { slug: string }) {
  if (slug === 'cross-platform-design-system') {
    return (
      <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
        <div className="case-section-head">
          <p className="mono case-eyebrow">SYSTEM TOPOLOGY</p>
          <h2 id="arch-diagram-heading">From shared tokens to consuming products</h2>
        </div>

        <div className="arch-flow">
          <div className="arch-node arch-node-core">
            <span className="mono arch-tag">FOUNDATION</span>
            <h3>Semantic Tokens &amp; Shared Primitives</h3>
            <p>React and React Native component contracts and token boundaries.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-node arch-node-contract">
            <span className="mono arch-tag">PUBLIC CONTRACT</span>
            <h3>262 Storybook Stories</h3>
            <p>Verified states and component variants inspected by consuming teams.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-surfaces-group">
            <p className="mono arch-surfaces-label">9 CONSUMING PACKAGES</p>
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
        </div>
      </section>
    );
  }

  if (slug === 'figma-code-connect-agents') {
    return (
      <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
        <div className="case-section-head">
          <p className="mono case-eyebrow">WORKFLOW EVOLUTION</p>
          <h2 id="arch-diagram-heading">From drift PRs to Code Connect and agent triage</h2>
        </div>

        <div className="arch-compare">
          <div className="arch-phase arch-phase-retired">
            <div className="arch-phase-head">
              <span className="mono arch-badge-muted">RETIRED JULY 2026</span>
              <h3>Automated Figma Sync Pipeline</h3>
            </div>
            <ul className="arch-steps">
              <li>Diffed the published Figma library against the codebase and opened drift PRs</li>
              <li>27 automated sync pull requests across its run</li>
              <li>Single syncs flagged 54 and 89 changed components</li>
            </ul>
          </div>

          <div className="arch-phase arch-phase-active">
            <div className="arch-phase-head">
              <span className="mono arch-badge-active">ACTIVE WORKFLOW</span>
              <h3>Code Connect + Agent Triage + Lint</h3>
            </div>
            <ul className="arch-steps">
              <li>19 Figma Code Connect mappings binding design components to shipped code</li>
              <li>
                <code>figma-change-triage</code> agent skill and repo agent docs across Figma, GitHub, and Jira
              </li>
              <li>Custom lint checks enforcing semantic token and style boundaries</li>
            </ul>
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
        <p className="mono case-eyebrow">KICKOFF ARCHITECTURE</p>
        <h2 id="arch-diagram-heading">Three layers built in a single pass</h2>
      </div>

      <div className="arch-stack">
        <div className="arch-stack-tier">
          <span className="mono arch-tag">VISUAL LAYER</span>
          <div>
            <h3>Typography, Surfaces &amp; Component Rules</h3>
            <p>Authored directly after the dedicated designer left 1 week before kickoff.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">TOKEN LAYER</span>
          <div>
            <h3>Semantic Color, Type &amp; Spacing Contracts</h3>
            <p>Named token boundaries built for engineering consumption rather than one-off screen styling.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">FRONTEND LAYER</span>
          <div>
            <h3>Caregiver React Implementation</h3>
            <p>Application structure and components built directly on top of the token layer.</p>
          </div>
        </div>
      </div>

      <p className="arch-footnote mono">
        SCOPE: Specific to Caregiver’s kickoff gap — not a claim of visual design direction on older work.
      </p>
    </section>
  );
}
