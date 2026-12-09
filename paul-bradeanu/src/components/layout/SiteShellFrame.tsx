import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PageTransition } from "@/components/motion/PageTransition";
import { MotionReadyProvider } from "@/components/motion/Reveal";

export function SiteShellFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Sari la conținut
      </a>
      <Header />
      <main id="main-content" className="min-w-0 flex-1 overflow-x-clip">
        <MotionReadyProvider>
          <PageTransition>{children}</PageTransition>
        </MotionReadyProvider>
      </main>
      <Footer />
    </>
  );
}