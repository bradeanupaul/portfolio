import Image from "next/image";
import { Code2, Download, Layers3, Sparkles, UserRound } from "lucide-react";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { siteConfig } from "@/lib/site";

const aboutKeywords = [
  "Full stack",
  "frontend",
  "React",
  "Next.js",
  "TypeScript",
  "backend",
  "AI",
  "obiective",
  "interfață",
  "cod tipizat",
  "livrare",
];

const focusAreas = [
  {
    icon: Code2,
    title: "Interfețe React / Next.js",
    subtitle:
      "UI responsive, fluxuri în mai mulți pași, tipografie și stare clară pe desktop și mobil.",
  },
  {
    icon: Layers3,
    title: "Servicii API și arhitectură menținabilă",
    subtitle:
      "Servicii tipizate, validare, izolare pe tenant și structură care ține pe termen lung.",
  },
  {
    icon: Sparkles,
    title: "Integrări AI pe fluxuri concrete",
    subtitle:
      "LLM-uri, procesare de documente și automatizări doar unde reduc muncă reală.",
  },
] as const;

export function AboutTeaser() {
  return (
    <section className="section-light section-y-lg relative overflow-hidden">
      <div
        className="absolute inset-0 bg-[radial-gradient(820px_420px_at_12%_30%,rgba(37,140,255,0.1),transparent_58%)]"
        aria-hidden
      />
      <div className="container-shell relative">
        <div className="lg:grid lg:grid-cols-[minmax(260px,34%)_1fr] lg:items-start lg:gap-14">
          <div className="flex items-stretch gap-3.5 sm:gap-5 lg:contents">
            <Reveal
              variant="scaleIn"
              className="relative w-[112px] shrink-0 self-start sm:w-[148px] lg:mx-0 lg:w-auto lg:self-auto"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--line-on-light)] lg:rounded-[18px]">
                <Image
                  src="/images/paul/portrait.jpg"
                  alt="Portret Paul Brădeanu"
                  fill
                  className="object-cover object-[50%_18%]"
                  sizes="(max-width: 640px) 112px, (max-width: 1024px) 148px, 34vw"
                  priority
                />
              </div>
            </Reveal>

            <Stagger
              className="flex min-w-0 flex-1 flex-col justify-between text-left lg:hidden"
              stagger={0.05}
              wrap={false}
            >
              <div>
                <RevealItem
                  as="p"
                  variant="fadeLeft"
                  className="eyebrow !mb-0 !text-[var(--accent)]"
                >
                  Despre mine
                </RevealItem>
                <RevealItem
                  as="h2"
                  className="font-display mt-1 text-[1.25rem] font-semibold leading-tight tracking-tight text-[var(--text-on-light)] sm:text-2xl"
                >
                  Paul Brădeanu
                </RevealItem>
              </div>
              <RevealItem
                as="p"
                className="mt-2 text-[12px] leading-snug text-[var(--muted-on-light)]"
              >
                <BoldKeywords
                  tone="light"
                  keywords={aboutKeywords}
                  text="Full stack developer cu focus pe frontend. Lucrez în React, Next.js și TypeScript."
                />
              </RevealItem>
              <RevealItem
                as="p"
                className="mt-1.5 text-[12px] leading-snug text-[var(--muted-on-light)]"
              >
                <BoldKeywords
                  tone="light"
                  keywords={aboutKeywords}
                  text="De la prima versiune: obiective clare, interfață curată, cod tipizat și o livrare pe care o poți menține."
                />
              </RevealItem>
              <RevealItem
                as="p"
                className="mt-1.5 text-[12px] leading-snug text-[var(--muted-on-light)]"
              >
                <BoldKeywords
                  tone="light"
                  keywords={aboutKeywords}
                  text="Backend și integrări AI acolo unde scurtează o operațiune."
                />
              </RevealItem>
            </Stagger>
          </div>

          <Stagger className="mt-4 lg:mt-0" stagger={0.055} delay={0.04} wrap={false}>
            <RevealItem
              as="p"
              variant="fadeLeft"
              className="eyebrow !hidden !text-[var(--accent)] lg:!block"
            >
              Despre mine
            </RevealItem>
            <RevealItem
              as="h2"
              className="font-display mt-3 hidden text-5xl font-semibold tracking-tight text-[var(--text-on-light)] lg:block"
            >
              Paul Brădeanu
            </RevealItem>
            <RevealItem
              as="p"
              className="mt-5 hidden max-w-xl text-lg text-[var(--muted-on-light)] lg:block"
            >
              <BoldKeywords
                tone="light"
                keywords={aboutKeywords}
                text="Full stack developer cu focus pe frontend. Lucrez în React, Next.js și TypeScript, cu backend și integrări AI acolo unde scurtează o operațiune."
              />
            </RevealItem>

            <RevealItem
              as="p"
              className="mt-4 hidden max-w-xl text-base leading-relaxed text-[var(--muted-on-light)] lg:block"
            >
              <BoldKeywords
                tone="light"
                keywords={aboutKeywords}
                text="De la prima versiune: obiective clare, interfață curată, cod tipizat și o livrare pe care o poți menține."
              />
            </RevealItem>

            <RevealItem className="mt-4 sm:mt-6">
              <Stagger stagger={0.05} delay={0} itemVariant="fadeLeft">
                {focusAreas.map((item) => (
                  <div key={item.title} className="flex items-start gap-2.5">
                    <item.icon
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                      aria-hidden
                    />
                    <div>
                      <p className="text-[12px] font-semibold text-[var(--text-on-light)] md:text-[17px]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--muted-on-light)] sm:text-sm">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </Stagger>
            </RevealItem>

            <RevealItem className="mt-5 flex w-full flex-col gap-2 min-[400px]:flex-row sm:mt-7 sm:gap-3">
              <ButtonLink
                href="/about"
                icon={UserRound}
                showArrow
                className="min-w-0 w-full justify-center min-[400px]:flex-1 sm:w-auto sm:flex-none"
              >
                Despre mine
              </ButtonLink>
              <a
                href={siteConfig.cvUrl}
                download
                className="btn btn-secondary min-w-0 w-full justify-center !border-[var(--line-on-light)] !bg-white !text-[var(--text-on-light)] shadow-[0_8px_20px_rgba(16,27,45,0.06)] hover:!border-[var(--accent)]/35 hover:!text-[var(--accent)] min-[400px]:flex-1 sm:w-auto sm:flex-none"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                <span>CV</span>
              </a>
            </RevealItem>
          </Stagger>
        </div>
      </div>
    </section>
  );
}
