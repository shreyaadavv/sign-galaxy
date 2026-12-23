const STEPS = [
  {
    id: 'learn',
    badge: '01 · LEARN',
    title: 'Follow shoulder-aligned Ghost Hands',
    desc: 'Watch a verified sign in normal or slow motion, scaled to your own shoulders, then try it with a 3-2-1 countdown.',
    color: '#FFDD76',
  },
  {
    id: 'record',
    badge: '02 · RECORD & SHARE',
    title: 'Sign a message for family',
    desc: 'Pause between signs so the robot captures each word, review & edit the text, and send a private video + caption link.',
    color: '#4FD1B5',
  },
  {
    id: 'talk',
    badge: '03 · TALK',
    title: 'Practise with the Sign Agent',
    desc: 'Sign a phrase, confirm what was understood, and get a clear signer-video + caption reply (or type anytime).',
    color: '#EABCA6',
  },
];

export function HowItWorks() {
  return (
    <section
      id="scene-how"
      className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24"
    >
      <div className="how-pin-box bg-[#1A2048] border-2 border-[#2B346F] rounded-3xl p-6 sm:p-10">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFDD76]">
            How It Works
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#F8F8FA]">
            Three modes in one space station
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <article
              key={step.id}
              className="how-card bg-[#0E1230] border-2 border-[#2B346F] rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span
                  className="inline-block text-xs font-bold px-2.5 py-1 rounded-md bg-[#1A2048]"
                  style={{ color: step.color }}
                >
                  {step.badge}
                </span>
                <h3 className="font-display font-bold text-xl text-[#F8F8FA]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#F8F8FA]/80 leading-relaxed">
                  {step.desc}
                </p>
              </div>
              <div
                className="h-2 rounded-full w-16"
                style={{ backgroundColor: step.color }}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
