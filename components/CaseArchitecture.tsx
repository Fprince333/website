import { CockpitLink } from '@/components/CockpitLink';

export function CaseArchitecture({ slug }: { slug: string }) {
  if (slug === 'cross-platform-design-system') {
    return (
      <section className="case-block case-arch" aria-labelledby="arch-diagram-heading">
        <div className="case-section-head">
          <p className="mono case-eyebrow">ARCHITECTURE</p>
          <h2 id="arch-diagram-heading">Shared library to product apps</h2>
        </div>

        <div className="arch-flow">
          <div className="arch-node arch-node-core">
            <span className="mono arch-tag">FOUNDATION</span>
            <h3>Semantic Tokens &amp; Primitives</h3>
            <p>Shared React and React Native components and semantic tokens.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-node arch-node-catalog">
            <span className="mono arch-tag">STORYBOOK CATALOG</span>
            <h3>262 Storybook Stories</h3>
            <p>Component states and variants teams inspect before upgrading.</p>
          </div>

          <div className="arch-connector" aria-hidden="true">
            <span />
          </div>

          <div className="arch-surfaces-group">
            <p className="mono arch-surfaces-label">9 CONSUMING PACKAGES</p>
            <div className="arch-surfaces" aria-label="Product surfaces across 9 consuming packages">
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
          <p className="mono case-eyebrow">BEFORE &amp; AFTER</p>
          <h2 id="arch-diagram-heading">Replacing bulk sync PRs with Code Connect</h2>
        </div>

        <div className="arch-compare">
          <div className="arch-phase arch-phase-retired">
            <div className="arch-phase-head">
              <span className="mono arch-badge-muted">RETIRED JULY 2026</span>
              <h3>Automated Figma Sync Pipeline</h3>
            </div>
            <ul className="arch-steps">
              <li>Diffed the published Figma library against the repo and opened drift PRs</li>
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
              <li>19 Figma Code Connect mappings linking Figma components to shipped code</li>
              <li>
                <code>figma-change-triage</code> agent skill and repo agent docs across Figma, GitHub, and Jira
              </li>
              <li>Custom lint checks catching raw styles and hardcoded colors</li>
            </ul>
          </div>
        </div>

        <div className="arch-cta-bar">
          <p>Try the triage rules on raw hex values, contrast, and kiosk tap targets.</p>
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
        <p className="mono case-eyebrow">WHAT I BUILT</p>
        <h2 id="arch-diagram-heading">Three layers shipped together</h2>
      </div>

      <div className="arch-stack">
        <div className="arch-stack-tier">
          <span className="mono arch-tag">VISUAL LAYER</span>
          <div>
            <h3>Typography, Surfaces &amp; Components</h3>
            <p>Built after the assigned designer left 1 week before kickoff.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">TOKEN LAYER</span>
          <div>
            <h3>Color, Type &amp; Spacing Tokens</h3>
            <p>Semantic tokens structured directly for React components.</p>
          </div>
        </div>
        <div className="arch-stack-tier">
          <span className="mono arch-tag">FRONTEND LAYER</span>
          <div>
            <h3>Caregiver React App</h3>
            <p>Application layout and components built on top of the token layer.</p>
          </div>
        </div>
      </div>

      <p className="arch-footnote mono">
        SCOPE: Specific to Caregiver’s kickoff gap, not visual design direction on older work.
      </p>
    </section>
  );
}
