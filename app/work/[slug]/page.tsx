import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseArchitecture } from '@/components/CaseArchitecture';
import { CaseMotion } from '@/components/CaseMotion';
import { CraftFrame } from '@/components/CraftFrame';
import { caseStudies, getCaseStudy } from '@/lib/content';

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
            <header className="case-hero">
              <div className="case-hero-bar">
                <a className="back-link" href="/#work">
                  ← Selected work
                </a>
                <span className="mono case-index">{study.eyebrow}</span>
              </div>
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
                <a className="case-next-link" href="/#work">
                  ← All selected work
                </a>
                <a className="case-next-link" href="/#agent">
                  Ask Agent about this work
                </a>
                <a className="case-next-link case-next-primary" href={`/work/${next.slug}/`}>
                  Next: {next.title} →
                </a>
              </nav>
            </div>
          </div>
        </CraftFrame>
      </article>
    </CaseMotion>
  );
}
