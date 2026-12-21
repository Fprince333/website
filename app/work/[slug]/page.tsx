import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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

  return (
    <article>
      <header className="case-hero">
        <div className="page-width">
          <a className="back-link" href="/#work">
            ← Selected work
          </a>
          <h1 className="case-title">{study.title}</h1>
          <p style={{ marginTop: '1.25rem' }}>{study.summary}</p>
        </div>
      </header>
      <div className="page-width prose">
        <section className="placeholder" aria-labelledby="architecture-heading">
          <h2 id="architecture-heading">Architecture & Decisions</h2>
          <p>Full write-up coming next. This section will cover system boundaries, token architecture, and the decisions behind the work.</p>
        </section>
        <section className="placeholder" aria-labelledby="outcomes-heading">
          <h2 id="outcomes-heading">Outcomes & Visuals — full write-up coming next</h2>
          <p>Screens, diagrams, and outcome notes will be added in the full write-up. No metrics are claimed on this page beyond the verified summary above.</p>
        </section>
      </div>
    </article>
  );
}
