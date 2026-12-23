import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Starfield } from '../components/ui/Starfield';
import { StickyHeader } from '../components/home/StickyHeader';
import { HeroLaunch } from '../components/home/HeroLaunch';
import { WhyLearn } from '../components/home/WhyLearn';
import { HowItWorks } from '../components/home/HowItWorks';
import { ZeroGravity } from '../components/home/ZeroGravity';
import { LandingHorizon } from '../components/home/LandingHorizon';
import { Footer } from '../components/home/Footer';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    // Sticky header CTA toggle works in both normal and reduced-motion modes
    const stickyTrigger = ScrollTrigger.create({
      trigger: '#scene-launch',
      start: 'bottom 25%',
      onEnter: () => setShowStickyCta(true),
      onLeaveBack: () => setShowStickyCta(false),
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Launch: hand-sign tiles burst out on load
        gsap.from('.hero-tile', {
          scale: 0.3,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'back.out(1.7)',
        });

        // 2. Orbit: robot travels gently on scroll
        gsap.to('.hero-robot', {
          y: 60,
          scrollTrigger: {
            trigger: '#scene-launch',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        // 3. Why learn: illustrations assemble as they enter, reverse on scroll up
        gsap.utils.toArray<HTMLElement>('.why-row').forEach((row) => {
          const parts = row.querySelectorAll('.assemble-part');
          gsap.from(parts, {
            scale: 0.75,
            opacity: 0,
            y: 16,
            stagger: 0.08,
            duration: 0.45,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        // 4. How it works: cards stagger/scale on scroll (pins on tablet/desktop)
        const howCards = gsap.utils.toArray<HTMLElement>('.how-card');
        if (window.innerWidth >= 768) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: '#scene-how',
              start: 'top 15%',
              end: '+=520',
              pin: true,
              scrub: 0.6,
            },
          });
          tl.from(howCards[0], { y: 30, opacity: 0.35 })
            .from(howCards[1], { y: 30, opacity: 0.35 })
            .from(howCards[2], { y: 30, opacity: 0.35 });
        }

        // 5. Zero gravity: multi-depth drift + robot dives behind/out
        gsap.to('.zg-slow', {
          y: -35,
          scrollTrigger: {
            trigger: '#scene-zero-g',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.to('.zg-mid', {
          y: -70,
          scrollTrigger: {
            trigger: '#scene-zero-g',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.to('.zg-fast', {
          y: -115,
          scrollTrigger: {
            trigger: '#scene-zero-g',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
        gsap.fromTo(
          '.zg-robot',
          { x: -70, y: -30, rotation: -12 },
          {
            x: 80,
            y: 55,
            rotation: 12,
            scrollTrigger: {
              trigger: '#scene-zero-g',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        // 6. Landing: robot peeks up from horizon
        gsap.from('.landing-robot', {
          y: 70,
          scrollTrigger: {
            trigger: '#scene-landing',
            start: 'top 85%',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }, root);

      return () => ctx.revert();
    });

    return () => {
      stickyTrigger.kill();
      mm.revert();
    };
  }, []);

  function handleStartJourney() {
    navigate('/onboarding');
  }

  function handleHaveAccount() {
    setNotice('Login & Galaxy Map will open here in Phase 4!');
  }

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] overflow-x-clip"
    >
      <Starfield />

      <StickyHeader showCta={showStickyCta} onStartJourney={handleStartJourney} />

      {notice && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 bg-[#1A2048] border-2 border-[#FFDD76] text-[#F8F8FA] px-4 py-3 rounded-xl flex items-center gap-3 max-w-sm"
        >
          <span className="text-sm font-bold text-[#FFDD76]">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-bold text-[#EABCA6] hover:text-[#F8F8FA] cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      <main className="relative z-10 pt-16">
        <HeroLaunch
          onStartJourney={handleStartJourney}
          onHaveAccount={handleHaveAccount}
        />
        <WhyLearn />
        <HowItWorks />
        <ZeroGravity />
        <LandingHorizon onStartJourney={handleStartJourney} />
      </main>

      <Footer />
    </div>
  );
}
