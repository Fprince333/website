import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseArchitecture } from '@/components/CaseArchitecture';
import { CaseMotion } from '@/components/CaseMotion';
import { CockpitLink } from '@/components/CockpitLink';
import { CraftFrame } from '@/components/CraftFrame';
import { caseStudies, getCaseStudy, site } from '@/lib/content';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}/` },
    openGraph: {
      title: study.title,
      description: study.summary,
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  const index = caseStudies.findIndex((item) => item.slug === study.slug);
  const next = caseStudies[(index + 1) % caseStudies.length];

  return (
    <CaseMotion>
      <article className="case-study">
        <CraftFrame className="hud-panel-frame case-frame">
          <div className="hud-panel-surface">
            <div className="hud-panel-bar case-panel-bar">
              <CockpitLink className="back-link case-bar-back" href="/#work" target="work">
                ← Selected work
              </CockpitLink>
              <div className="hud-panel-bar-actions">
                <span className="mono case-index">{study.eyebrow}</span>
                <CockpitLink className="hud-close" href="/" target={null}>
                  Horizon
                </CockpitLink>
              </div>
            </div>

            <div className="case-scroll">
              <header className="case-hero">
                <h1 className="case-title">{study.title}</h1>
                <p className="case-role">{study.role}</p>
                <p className="case-summary">{study.summary}</p>
                <ul className="case-stack">
                  {study.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <dl className="case-specs" aria-label="Verified project specifications">
                  {study.highlights.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </header>

              <div className="prose">
                <CaseArchitecture slug={study.slug} />

                <section className="case-block" aria-labelledby="context-heading">
                  <div className="case-section-head">
                    <p className="mono case-eyebrow">01 // CONTEXT</p>
                    <h2 id="context-heading">Context</h2>
                  </div>
                  {study.context.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>

                <section className="case-block" aria-labelledby="approach-heading">
                  <div className="case-section-head">
                    <p className="mono case-eyebrow">02 // EXECUTION</p>
                    <h2 id="approach-heading">Architecture and approach</h2>
                  </div>
                  <ol className="case-approach-list">
                    {study.approach.map((paragraph, stepIndex) => (
                      <li key={paragraph}>
                        <span className="mono case-step-num">{String(stepIndex + 1).padStart(2, '0')}</span>
                        <p>{paragraph}</p>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="case-block" aria-labelledby="outcomes-heading">
                  <div className="case-section-head">
                    <p className="mono case-eyebrow">03 // VERIFIED FACTS</p>
                    <h2 id="outcomes-heading">Outcomes</h2>
                  </div>
                  <ul className="case-outcomes">
                    {study.outcomes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <nav className="case-next" aria-label="More work">
                  <CockpitLink className="case-next-link" href="/#work" target="work">
                    ← All selected work
                  </CockpitLink>
                  <CockpitLink className="case-next-link" href="/#agent" target="agent">
                    Ask Agent about this work
                  </CockpitLink>
                  <CockpitLink className="case-next-link case-next-primary" href={`/work/${next.slug}/`}>
                    Next: {next.title} →
                  </CockpitLink>
                </nav>

                <footer className="case-inline-footer">
                  <p>© {new Date().getFullYear()} Will Smith · {site.location}</p>
                  <div className="case-inline-footer-links">
                    <a href={site.links.linkedin}>LinkedIn</a>
                    <a href={site.links.github}>GitHub</a>
                    <a href={site.links.email}>Email</a>
                  </div>
                </footer>
              </div>
            </div>
          </div>
        </CraftFrame>
      </article>
    </CaseMotion>
  );
}
