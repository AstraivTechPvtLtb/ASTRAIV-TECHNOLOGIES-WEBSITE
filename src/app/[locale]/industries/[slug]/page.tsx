import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Image from 'next/image';
import { Navbar } from '@/views/layouts/navbar';
import { Footer } from '@/views/layouts/footer';
import { RelatedCaseStudiesSection } from '@/views/sections/relationships';
import {
  RelatedSolutionsSection,
  RelatedServicesSection,
} from '@/views/sections/relationships';
import {
  getPublishedIndustryBySlug,
  getPublishedIndustries,
  getIndustryRelationalContext,
  generateCmsMetadata,
} from '@/controllers/cms.controller';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/routing';
import { ArrowRight, ShieldCheck, Sparkles, Activity, MessageSquare } from 'lucide-react';
import { ROUTES } from '@/routes';
import { BreadcrumbSchema, getServiceJsonLd, createPageMetadata } from '@/lib/seo';

export const revalidate = 300;

interface IndustryDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: IndustryDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const industry = await getPublishedIndustryBySlug(slug);

  if (!industry) {
    return createPageMetadata({
      title: 'Industry Not Found | Astraiv Technologies',
      noIndex: true,
      locale,
    });
  }

  return generateCmsMetadata({
    title: `${industry.label} Engineering Solutions | Astraiv Technologies`,
    description: industry.headline,
    path: `/industries/${industry.slug}`,
    locale,
  });
}

export default async function IndustryDetailPage({ params }: IndustryDetailPageProps) {
  const { locale, slug } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // Retrieve published industry & resolved relational context
  const context = await getIndustryRelationalContext(slug);

  if (!context || !context.industry) {
    notFound();
  }

  const { industry, relatedServices, relatedSolutions, relatedCaseStudies } = context;

  const allIndustries = await getPublishedIndustries();
  const otherIndustries = allIndustries
    .filter((ind) => ind.slug !== industry.slug)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-foreground flex flex-col justify-between relative overflow-hidden transition-colors">
      <BreadcrumbSchema
        items={[
          { name: 'Home', path: '/' },
          { name: 'Industries', path: '/industries' },
          { name: industry.label, path: `/industries/${industry.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            getServiceJsonLd({
              title: `${industry.label} Engineering Solutions`,
              description: industry.headline,
              path: `/industries/${industry.slug}`,
            })
          ),
        }}
      />
      <Navbar />

      <main className="pt-28 pb-20 grow z-10 relative">
        {/* Ambient background glows */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-200 h-100 bg-primary/5 dark:bg-primary/10 rounded-full blur-[180px] pointer-events-none" />
        <div className="absolute top-96 right-10 w-100 h-75 bg-blue-600/5 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-6 py-8">
          {/* Visual Breadcrumb Trail */}
          <div className="flex flex-wrap items-center gap-2 mb-8 text-xs font-medium text-muted-foreground">
            <Link href={ROUTES.PUBLIC.HOME} className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href={ROUTES.PUBLIC.INDUSTRIES} className="hover:text-primary transition-colors">
              Industries
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium truncate max-w-xs">{industry.label}</span>
          </div>

          {/* Header Billboard */}
          <div className="relative overflow-hidden rounded-3xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 backdrop-blur-xl p-8 sm:p-12 mb-12 shadow-card transition-colors">
            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium uppercase tracking-wider skill-badge-gradient text-foreground shadow-xs">
                  {industry.code}
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium skill-badge-gradient text-foreground shadow-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  {industry.complianceBadge}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight heading-gradient leading-tight mb-4">
                {industry.label} Engineering
              </h1>

              <p className="text-lg sm:text-xl text-muted-foreground font-light dark:font-normal leading-relaxed max-w-3xl mb-8">
                {industry.headline}
              </p>

              {/* KPI Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 dark:border-white/10">
                {industry.kpis.map((kpi, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-white/10 shadow-card">
                    <div className="text-2xl sm:text-3xl font-mono font-medium text-foreground">
                      {kpi.value}
                    </div>
                    <div className="text-xs text-muted-foreground font-light dark:font-normal mt-1">
                      {kpi.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Industry Image Showcase */}
          <div className="relative h-64 sm:h-96 w-full rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 mb-12 shadow-card">
            <Image
              src={industry.image}
              alt={industry.imageAlt}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1200px) 100vw, 1200px"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/40 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-200 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700">
                {industry.statusText}
              </span>
            </div>
          </div>

          {/* Challenge & Solution Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="p-8 rounded-3xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 backdrop-blur-md transition-colors shadow-card">
              <div className="text-xs font-mono font-medium uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Activity className="h-4 w-4" />
                Industry Bottlenecks & Friction
              </div>
              <h3 className="text-xl font-medium text-foreground mb-3">The Architectural Challenge</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light dark:font-normal">
                {industry.challenge}
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 backdrop-blur-md transition-colors shadow-card">
              <div className="text-xs font-mono font-medium uppercase tracking-wider text-primary dark:text-cyan-400 mb-3 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Astraiv Engineering Architecture
              </div>
              <h3 className="text-xl font-medium text-foreground mb-3">The Engineered Solution</h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light dark:font-normal">
                {industry.solution}
              </p>
            </div>
          </div>

          {/* Strategic Architectural Pillars */}
          <div className="rounded-3xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 p-8 sm:p-12 mb-12 backdrop-blur-md transition-colors shadow-card">
            <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight mb-8 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> Strategic Engineering Pillars
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {industry.pillars.map((pillar, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between shadow-card">
                  <div>
                    <span className="text-xs font-medium text-primary mb-2 block font-mono">
                      0{idx + 1}
                    </span>
                    <h4 className="text-base font-medium text-foreground mb-2">{pillar.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed font-light dark:font-normal">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Production Tech Stack */}
            <div className="mt-8 pt-8 border-t border-slate-200/80 dark:border-white/10">
              <span className="text-xs font-mono font-medium uppercase tracking-wider text-muted-foreground block mb-3">
                Production Stack & Enterprise Protocols
              </span>
              <div className="flex flex-wrap gap-2">
                {industry.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium skill-badge-gradient text-foreground shadow-xs"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Relevant Solutions (Business Problems Solved in this Industry) */}
          {relatedSolutions && relatedSolutions.length > 0 && (
            <RelatedSolutionsSection
              solutions={relatedSolutions}
              serviceTitle={industry.label}
              title={`Enterprise Solutions for ${industry.label}`}
              subtitle={`Targeted business solutions architected to solve critical compliance, latency, and throughput bottlenecks in ${industry.label}.`}
            />
          )}

          {/* Relevant Services (Engineering Disciplines Deployed in this Industry) */}
          {relatedServices && relatedServices.length > 0 && (
            <RelatedServicesSection
              services={relatedServices}
              solutionTitle={industry.label}
              title={`Engineering Disciplines Deployed in ${industry.label}`}
              subtitle={`Senior software engineering squads providing specialized architectural rigor for ${industry.label}.`}
            />
          )}

          {/* Related Case Studies for this Industry */}
          {relatedCaseStudies.length > 0 && (
            <RelatedCaseStudiesSection
              caseStudies={relatedCaseStudies}
              title={`Verified Case Studies in ${industry.label}`}
              subtitle={`Explore how Astraiv engineered high-performance architectures and solved operational challenges in ${industry.label}.`}
            />
          )}

          {/* Consultation CTA Banner: Intentional Next Step */}
          <div className="relative overflow-hidden rounded-3xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 p-8 sm:p-12 text-center my-12 shadow-card">
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium uppercase tracking-wider skill-badge-gradient text-foreground shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ARCHITECTURAL CONSULTATION</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-medium text-foreground tracking-tight">
                Architecting for {industry.label}?
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light dark:font-normal">
                Schedule a consultation directly with our senior industry architects to evaluate compliance, scalability, and delivery cadence.
              </p>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href={`/start-project?industry=${encodeURIComponent(industry.label)}&source_page=${encodeURIComponent(`/industries/${industry.slug}`)}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-sm shadow-card transition-all duration-300 hover:scale-105"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/contact?industry=${encodeURIComponent(industry.label)}#schedule`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-card hover:bg-muted text-foreground border border-slate-200/80 dark:border-white/10 font-medium text-sm transition-all duration-300 hover:scale-105 shadow-card"
                >
                  <MessageSquare className="h-4 w-4 text-primary dark:text-blue-300" />
                  <span>Talk to an Expert</span>
                </Link>
                <Link
                  href={ROUTES.PUBLIC.INDUSTRIES}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-slate-200/80 dark:border-white/10 font-medium text-sm transition-colors"
                >
                  <span>All Industries</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Related Industries */}
          {otherIndustries.length > 0 && (
            <div className="mt-20 pt-12 border-t border-slate-200/80 dark:border-white/10">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight">
                    Explore Other Verticals
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-light dark:font-normal">
                    See how our cross-domain engineering expertise translates across industries.
                  </p>
                </div>
                <Link
                  href={ROUTES.PUBLIC.INDUSTRIES}
                  className="text-xs sm:text-sm font-medium text-primary hover:underline flex items-center gap-1"
                >
                  <span>All Industries</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {otherIndustries.map((other) => (
                  <Link
                    key={other.slug}
                    href={ROUTES.PUBLIC.INDUSTRY_DETAIL(other.slug)}
                    className="p-6 rounded-2xl bg-card/90 dark:bg-slate-900/85 border border-slate-200/80 dark:border-white/10 hover:border-primary/40 transition-all flex flex-col justify-between group shadow-card hover:shadow-card-hover"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium uppercase tracking-wider skill-badge-gradient text-foreground shadow-xs mb-2">
                        {other.code}
                      </span>
                      <h4 className="text-base font-medium text-foreground group-hover:text-primary transition-colors mb-2">
                        {other.label}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-light dark:font-normal">
                        {other.tagline}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs font-medium text-primary">
                      <span>Inspect Vertical</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
