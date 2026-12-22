import { AskAgent } from '@/components/AskAgent';
import { HeroCanvas } from '@/components/HeroCanvas';
import { Reveal } from '@/components/Reveal';
import { TriageSandbox } from '@/components/TriageSandbox';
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
        <HeroCanvas />
        <div className="page-width hero-copy">
          <h1 id="hero-name" className="kinetic">
            {site.name}
          </h1>
          <p className="hero-positioning kinetic kinetic-2">{positioning}</p>
          <p className="hero-intro kinetic kinetic-3">{intro}</p>
          <p className="hero-meta kinetic kinetic-4">
            <span>{site.location}</span>
            <span>Remote US</span>
            <span>15+ years frontend</span>
          </p>
          <div className="hero-actions kinetic kinetic-5">
            <a className="btn btn-primary" href="#agent">
              Ask Will’s Agent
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

      <section className="section" id="agent" aria-labelledby="agent-heading">
        <div className="page-width">
          <Reveal>
            <div className="section-head">
              <h2 id="agent-heading">Ask Will’s Agent</h2>
              <p>A grounded console for design systems, Figma-to-code work, and the career timeline. Answers stay inside verified facts.</p>
            </div>
            <AskAgent />
          </Reveal>
        </div>
      </section>

      <section className="section" id="work" aria-labelledby="work-heading">
        <div className="page-width">
          <Reveal>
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
          </Reveal>
        </div>
      </section>

      <section className="section" id="triage" aria-labelledby="triage-heading">
        <div className="page-width">
          <Reveal>
            <div className="section-head">
              <h2 id="triage-heading">Figma-to-code triage</h2>
              <p>
                A playable pass of the Higi workflow: change a token, watch figma-change-triage check Code Connect, lint, contrast, and cross-platform parity, then auto-fix with a semantic token.
              </p>
            </div>
            <TriageSandbox />
          </Reveal>
        </div>
      </section>

      <section className="section" id="experience" aria-labelledby="experience-heading">
        <div className="page-width">
          <Reveal>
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
          </Reveal>
        </div>
      </section>
    </>
  );
}
