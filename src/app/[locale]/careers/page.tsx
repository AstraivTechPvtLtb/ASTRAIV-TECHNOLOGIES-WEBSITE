import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { Navbar } from '@/views/layouts/navbar';
import { Footer } from '@/views/layouts/footer';
import { CareersSection } from '@/views/sections/careers-section';
import {
  getPublicCareersPageContent,
  getPublicJobCategories,
  getPaginatedPublicJobs,
} from '@/controllers/public-data.controller';
import { createPageMetadata, BreadcrumbSchema } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const revalidate = 300;

interface CareersPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CareersPageProps): Promise<Metadata> {
  const { locale } = await params;
  return createPageMetadata({
    title: 'Careers & Open Engineering Positions | Astraiv Technologies',
    description:
      'Join Astraiv Technologies as a senior software architect, full-stack engineer, or AI researcher. Build high-impact systems with 100% remote autonomy.',
    path: '/careers',
    locale,
  });
}

export default async function CareersPage({ params }: CareersPageProps) {
  const { locale } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // Fetch dynamic page content, canonical role categories, and initial jobs page via ISR (client-side URL filters sync after mount)
  const [pageData, categories, initialJobsData] = await Promise.all([
    getPublicCareersPageContent(),
    getPublicJobCategories(),
    getPaginatedPublicJobs({
      page: 1,
      limit: 5,
    }),
  ]);

  const { content } = pageData;

  const heroHeadingText =
    typeof content.heroHeading === 'string'
      ? content.heroHeading
      : typeof (content.heroHeading as unknown as { heading?: string })?.heading === 'string'
      ? `${(content.heroHeading as unknown as { heading: string; highlightText?: string }).heading}\n${(content.heroHeading as unknown as { highlightText?: string }).highlightText || ''}`.trim()
      : 'Work With Architects,\nNot Bureaucrats.';

  // Split hero heading for gradient accentuation if formatted with newlines or tags
  const headingLines = heroHeadingText.split('\n');

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-foreground flex flex-col justify-between relative overflow-hidden">
      <BreadcrumbSchema
        items={[
          { name: 'Home', path: '/' },
          { name: 'Careers', path: '/careers' },
        ]}
      />
      <Navbar />

      <main id="main-content" className="pt-28 pb-20 grow z-10 relative">
        {/* Ambient background lighting */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-200 h-87.5 bg-primary/10 rounded-full blur-[160px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6">
          {/* Dynamic Hero Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-foreground tracking-tight font-heading mb-4">
              {headingLines.length > 1 ? (
                <>
                  {headingLines[0]} <br />
                  <span className="heading-gradient">{headingLines.slice(1).join(' ')}</span>
                </>
              ) : (
                <span className="heading-gradient">{heroHeadingText}</span>
              )}
            </h1>
            {content.heroSubtitle && typeof content.heroSubtitle === 'string' && (
              <p className="text-sm sm:text-base text-muted-foreground font-light dark:font-normal leading-relaxed">
                {content.heroSubtitle}
              </p>
            )}
          </div>

          {/* Dynamic Interactive Careers Section (Culture Cards, Optional Image, Benefits, Filterable Roles, Speculative CTA) */}
          <Suspense fallback={null}>
            <CareersSection
              content={content}
              categories={categories}
              initialJobsData={initialJobsData}
            />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
