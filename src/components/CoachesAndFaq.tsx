const COACHES = [
  {
    name: 'Joel Sericon',
    initials: 'JS',
    focus: 'Strength, Deadlift & Team Conditioning',
  },
  {
    name: 'Mich Pega',
    initials: 'MP',
    focus: 'Athletic Yoga, Flow & Mobility',
  },
  {
    name: 'Harold Maluya',
    initials: 'HM',
    focus: 'Conditioning, Metcon & Squat Power',
  },
  {
    name: 'Janry Rosales',
    initials: 'JR',
    focus: 'Olympic Lifting & Barbell Social',
  },
  {
    name: 'Mariz Rosales',
    initials: 'MR',
    focus: 'Core & Carry, Pilates & Recovery',
  },
  {
    name: 'Ryu Sam',
    initials: 'RS',
    focus: 'Hypertrophy, Push/Pull & Athletic Strength',
  },
];

const QUICK_FAQS = [
  {
    question: 'What are your weekend hours?',
    answer:
      'North Point currently operates Monday to Friday from 8:00 AM – 9:00 PM. Reach out ahead of time for any special weekend schedules or holiday updates.',
  },
  {
    question: 'Can non-members visit the cafe?',
    answer:
      'Yes — the Coffee & Protein Shake Bar is open to everyone with no membership required. Walk in anytime or reserve a pickup order online.',
  },
  {
    question: 'What should I bring to a session?',
    answer:
      'Bring clean training shoes, a water bottle, and a small workout towel. Planning to hit the sauna or shower afterward? Pack an extra towel and change of clothes.',
  },
];

export function CoachesAndFaq() {
  return (
    <section
      id="coaches-faq"
      className="w-full border-t border-[#1A263A] bg-[#050911] text-white"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
        {/* Compact Coach Row */}
        <div>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#3B93FF]">
                Coaching Team
              </p>
              <h2 className="font-display mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Meet Your Coaches
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#A8B6C8]">
              Leading small-group training Monday to Friday on the Main Floor and North Point Studio.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {COACHES.map((coach) => (
              <div
                key={coach.name}
                className="flex items-center gap-3.5 rounded-sm border border-[#1A263A] bg-[#0B121F] px-4 py-3.5"
              >
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#3B93FF]/40 bg-[#0E2240] font-display text-sm font-bold text-[#6FA8FF]"
                >
                  {coach.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{coach.name}</p>
                  <p className="mt-0.5 text-xs leading-snug text-[#A8B6C8]">{coach.focus}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick FAQ Strip */}
        <div className="mt-12 border-t border-[#1A263A] pt-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#3B93FF]">
                Quick Answers
              </p>
              <h3 className="font-display mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Before You Visit
              </h3>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {QUICK_FAQS.map((item) => (
              <div
                key={item.question}
                className="rounded-sm border border-[#1A263A] bg-[#0B121F] p-5"
              >
                <h4 className="text-sm font-semibold text-white">{item.question}</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B6C8]">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
