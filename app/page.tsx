import { CraftWorkbench } from '@/components/CraftWorkbench';
import {
  caseStudies,
  earlierCareer,
  experience,
  intro,
  positioning,
  site,
} from '@/lib/content';

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-name">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-horizon" aria-hidden="true" />
        <div className="page-width hero-copy">
          <h1 id="hero-name">{site.name}</h1>
          <p className="hero-positioning">{positioning}</p>
          <p className="hero-intro">{intro}</p>
          <p className="hero-meta">
            <span>{site.location}</span>
            <span>15+ years frontend</span>
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work">
              Selected work
            </a>
            <a className="text-link" href={site.links.linkedin}>
              LinkedIn
            </a>
            <a className="text-link" href={site.links.github}>
              GitHub
            </a>
            <a className="text-link" href={site.links.email}>
              Email
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="work" aria-labelledby="work-heading">
        <div className="page-width">
          <div className="section-head">
            <h2 id="work-heading">Selected work</h2>
            <p>Design systems, design-to-code tooling, and product architecture.</p>
          </div>
          <div className="work-list">
            {caseStudies.map((study) => (
              <a key={study.slug} className="work-item" href={`/work/${study.slug}/`}>
                <h3>{study.title}</h3>
                <p>{study.summary}</p>
                <span className="work-open">Open</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="craft" aria-labelledby="craft-heading">
        <div className="page-width">
          <div className="section-head">
            <h2 id="craft-heading">Design system craft</h2>
            <p>
              This workbench is built from the site’s own semantic tokens. Switch theme, accent, and density, then inspect live values, contrast, and keyboard-accessible primitives.
            </p>
          </div>
          <CraftWorkbench />
        </div>
      </section>

      <section className="section" id="experience" aria-labelledby="experience-heading">
        <div className="page-width">
          <div className="section-head">
            <h2 id="experience-heading">Experience</h2>
            <p>Frontend architecture, design systems, and product delivery.</p>
          </div>
          <div className="timeline">
            {experience.map((item) => (
              <article key={item.org} className="timeline-item">
                <p className="timeline-period">{item.period}</p>
                <div>
                  <h3>{item.org}</h3>
                  <p className="mono">{item.role}</p>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="earlier">{earlierCareer}</p>
        </div>
      </section>
    </>
  );
}
