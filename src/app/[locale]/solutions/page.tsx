import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { Navbar } from '@/views/layouts/navbar';
import { Footer } from '@/views/layouts/footer';
import { SolutionsView } from '@/views/sections/solutions-view';
import { createPageMetadata, BreadcrumbSchema } from '@/lib/seo';

interface SolutionsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SolutionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  return createPageMetadata({
    title: 'Enterprise Solutions | Astraiv Technologies',
    description:
      'Explore Astraiv Technologies solutions: AI Agents & Automation, RAG & Knowledge Systems, Data & Analytics, SaaS Platforms, Enterprise Applications, Business Automation, System Integration, and Legacy Modernization.',
    path: '/solutions',
    locale,
  });
}

export default async function SolutionsPage({ params }: SolutionsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-foreground flex flex-col justify-between relative overflow-hidden">
      <BreadcrumbSchema
        items={[
          { name: 'Home', path: '/' },
          { name: 'Solutions', path: '/solutions' },
        ]}
      />
      {/* Global Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="grow z-10 relative">
        <SolutionsView />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
