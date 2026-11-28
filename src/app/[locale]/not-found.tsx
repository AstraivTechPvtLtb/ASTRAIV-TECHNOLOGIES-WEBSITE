import { Link } from '@/i18n/routing';
import { Navbar } from '@/views/layouts/navbar';
import { Footer } from '@/views/layouts/footer';
import { ROUTES } from '@/routes';
import { Compass, Home, Layers, Sparkles } from 'lucide-react';
import { buttonVariants } from '@/views/ui/button';
import { cn } from '@/lib/utils';

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-24 px-6 relative z-10">
        <div className="max-w-2xl w-full text-center space-y-8">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-medium tracking-wider uppercase">
            <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
            404 Error • Resource Missing
          </div>

          {/* Headline & Description */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight font-heading">
              Route <span className="heading-gradient">Not Found</span>
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg max-w-lg mx-auto leading-relaxed font-light dark:font-normal">
              The platform route or resource you are attempting to access does not exist or has been relocated within our enterprise architecture.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href={ROUTES.PUBLIC.HOME}
              className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'gap-2 font-medium')}
            >
              <Home className="w-4 h-4" />
              Return Home
            </Link>
            <Link
              href={ROUTES.PUBLIC.SERVICES}
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2 font-medium')}
            >
              <Layers className="w-4 h-4" />
              Explore Services
            </Link>
            <Link
              href={ROUTES.PUBLIC.START_PROJECT}
              className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'gap-2 text-muted-foreground hover:text-foreground font-medium')}
            >
              <Sparkles className="w-4 h-4 text-primary" />
              Start a Project
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
