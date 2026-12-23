interface WhyItem {
  title: string;
  body: string;
  accent: string;
  illustration: 'visual' | 'privacy' | 'isl';
}

const WHY_ITEMS: WhyItem[] = [
  {
    title: 'Zero sound required, ever.',
    body: 'Every lesson, cue, and celebration is 100% visual. Built for Deaf and hard-of-hearing learners as well as hearing friends and family.',
    accent: '#FFDD76',
    illustration: 'visual',
  },
  {
    title: 'Your camera never leaves your device.',
    body: 'Ghost hands and movement matching run right inside your browser. No lesson video is uploaded or stored.',
    accent: '#4FD1B5',
    illustration: 'privacy',
  },
  {
    title: 'Real Indian Sign Language order.',
    body: 'Learn individual signs first, then string them together in natural ISL sentence structure — not word-for-word English.',
    accent: '#EABCA6',
    illustration: 'isl',
  },
];

function WhyIllustration({ type, accent }: { type: WhyItem['illustration']; accent: string }) {
  if (type === 'visual') {
    return (
      <svg viewBox="0 0 240 160" className="w-full max-w-[240px] h-40" aria-hidden="true">
        <rect x="20" y="20" width="200" height="120" rx="20" fill="#1A2048" stroke="#2B346F" strokeWidth="4" />
        <path className="assemble-part" d="M 55 80 Q 120 35 185 80 Q 120 125 55 80 Z" fill="#0E1230" stroke={accent} strokeWidth="4" />
        <circle className="assemble-part" cx="120" cy="80" r="18" fill={accent} />
        <circle className="assemble-part" cx="114" cy="74" r="5" fill="#F8F8FA" />
      </svg>
    );
  }
  if (type === 'privacy') {
    return (
      <svg viewBox="0 0 240 160" className="w-full max-w-[240px] h-40" aria-hidden="true">
        <rect x="20" y="20" width="200" height="120" rx="20" fill="#1A2048" stroke="#2B346F" strokeWidth="4" />
        <path className="assemble-part" d="M120 34 L168 54 V88 C168 114 146 130 120 138 C94 130 72 114 72 88 V54 Z" fill="#0E1230" stroke={accent} strokeWidth="4" />
        <rect className="assemble-part" x="104" y="76" width="32" height="24" rx="5" fill={accent} />
        <path className="assemble-part" d="M110 76 V68 A10 10 0 0 1 130 68 V76" fill="none" stroke={accent} strokeWidth="4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 160" className="w-full max-w-[240px] h-40" aria-hidden="true">
      <rect x="20" y="20" width="200" height="120" rx="20" fill="#1A2048" stroke="#2B346F" strokeWidth="4" />
      <circle className="assemble-part" cx="65" cy="80" r="16" fill="#FFDD76" />
      <circle className="assemble-part" cx="120" cy="56" r="16" fill="#4FD1B5" />
      <circle className="assemble-part" cx="175" cy="96" r="16" fill={accent} />
      <path className="assemble-part" d="M80 74 L105 62 M135 64 L161 88" stroke="#F8F8FA" strokeWidth="4" strokeDasharray="6 6" />
    </svg>
  );
}

export function WhyLearn() {
  return (
    <section id="scene-why" className="max-w-5xl mx-auto px-4 py-16 sm:py-24 space-y-16">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#EABCA6]">
          Why Sign Galaxy
        </p>
        <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#F8F8FA]">
          Built for real hands, real eyes, real people.
        </h2>
      </div>

      <div className="space-y-12">
        {WHY_ITEMS.map((item, idx) => {
          const reverse = idx % 2 === 1;
          return (
            <div
              key={item.title}
              className={`why-row grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${
                reverse ? 'md:flex-row-reverse' : ''
              }`}
            >
              <div
                className={`md:col-span-5 flex justify-center ${
                  reverse ? 'md:order-2' : ''
                }`}
              >
                <WhyIllustration type={item.illustration} accent={item.accent} />
              </div>
              <div
                className={`md:col-span-7 space-y-3 text-center md:text-left ${
                  reverse ? 'md:order-1' : ''
                }`}
              >
                <h3
                  className="font-display font-bold text-2xl sm:text-3xl"
                  style={{ color: item.accent }}
                >
                  {item.title}
                </h3>
                <p className="text-base sm:text-lg text-[#F8F8FA]/85 leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
