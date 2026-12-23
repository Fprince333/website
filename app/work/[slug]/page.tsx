import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
          <a className="back-link" href="/#work">
            ← Selected work
          </a>
          <h1 className="case-title">{study.title}</h1>
          <p className="case-role">{study.role}</p>
          <p className="case-summary">{study.summary}</p>
          <ul className="case-stack">
            {study.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </header>
        <div className="prose">
          <section className="case-block" aria-labelledby="context-heading">
            <h2 id="context-heading">Context</h2>
            {study.context.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          <section className="case-block" aria-labelledby="approach-heading">
            <h2 id="approach-heading">Architecture and approach</h2>
            {study.approach.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
          <section className="case-block" aria-labelledby="outcomes-heading">
            <h2 id="outcomes-heading">Outcomes</h2>
            <ul className="case-outcomes">
              {study.outcomes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <nav className="case-next" aria-label="More work">
            <a href="/#work">All selected work</a>
            <a href={`/work/${next.slug}/`}>Next: {next.title}</a>
          </nav>
        </div>
        </div>
      </CraftFrame>
    </article>
    </CaseMotion>
  );
}
