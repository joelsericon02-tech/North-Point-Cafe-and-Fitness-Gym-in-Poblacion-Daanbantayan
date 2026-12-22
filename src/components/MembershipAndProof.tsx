import { useState } from 'react';
import { Check } from 'lucide-react';
import { MEMBERSHIP_TIERS, TESTIMONIALS } from '../data/northPointData';
import { ResilientImage } from './ResilientImage';
import perVisitMemberImg from '../assets/images/per_visit_member_only_1797841520935.jpg';

interface MembershipAndProofProps {
  onSelectPlan: (planName: string, billingLabel: string) => void;
}

export function MembershipAndProof({ onSelectPlan }: MembershipAndProofProps) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  return (
    <section id="membership" className="bg-[#141918] text-[#F4F4F0]">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-[#2C3633] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#8BC0A8]">
              Membership Options
            </p>
            <h2
              className="font-display mt-2 text-4xl sm:text-5xl font-bold leading-[1.02] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Straightforward Pricing. No Initiation Fees.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex self-start rounded-sm bg-[#1D2422] p-1 border border-[#2C3633]"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                billing === 'monthly'
                  ? 'bg-[#F4F4F0] text-[#141918]'
                  : 'text-[#B8C0BC] hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                billing === 'annual'
                  ? 'bg-[#F4F4F0] text-[#141918]'
                  : 'text-[#B8C0BC] hover:text-white'
              }`}
            >
              Annual · Save 15%
            </button>
          </div>
        </div>

        {/* 4 Membership Columns */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4 lg:items-stretch">
          {MEMBERSHIP_TIERS.map((tier) => {
            const price = billing === 'monthly' ? tier.monthlyPrice : tier.annualPrice;
            const billingText = billing === 'monthly' ? 'Monthly billing' : 'Billed annually';

            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-sm border p-7 ${
                  tier.highlighted
                    ? 'border-[#8BC0A8] bg-[#1D2422]'
                    : 'border-[#2C3633] bg-[#181E1C]'
                }`}
              >
                <div>
                  {tier.image && (
                    <div className="mb-5 aspect-square w-full rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2 ring-1 ring-white/5">
                      <div className="h-full w-full overflow-hidden rounded-md bg-[#070A09]">
                        <ResilientImage
                          src={tier.image}
                          alt={`${tier.name} - 30-Day Package promo`}
                          className="h-full w-full object-contain"
                          fallbackIcon="gym"
                          fallbackLabel={tier.name}
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-3xl font-bold tracking-tight text-white">
                      {tier.name}
                    </h3>
                    {tier.highlighted && (
                      <span className="text-xs font-medium text-[#8BC0A8]">Most Chosen</span>
                    )}
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-bold tracking-tight text-white tabular-nums">
                      ₱{price.toLocaleString('en-PH')}
                    </span>
                    <span className="text-sm text-[#B8C0BC]">/ month</span>
                  </div>
                  <p className="mt-1 text-xs text-[#9BA5A0]">
                    {billingText} · Pause or cancel with 30 days notice
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-[#D6DDD9]">{tier.summary}</p>

                  <ul className="mt-6 space-y-3 border-t border-[#2C3633] pt-6 text-sm text-[#DCE2DE]">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(tier.name, billingText)}
                  className={`mt-8 w-full rounded-sm px-4 py-3 text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                    tier.highlighted
                      ? 'bg-[#1E4D3B] text-white hover:bg-[#27634C]'
                      : 'border border-[#475450] text-white hover:bg-white hover:text-[#141918]'
                  }`}
                >
                  Choose {tier.name}
                </button>
              </div>
            );
          })}
          {/* 4th Card: Per Visit Unlimited Workout (Member Only) */}
          <div className="flex flex-col justify-between rounded-sm border border-[#2C3633] bg-[#181E1C] p-7">
            <div>
              <div className="mb-5 aspect-square w-full rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2 ring-1 ring-white/5">
                <div className="h-full w-full overflow-hidden rounded-md bg-[#070A09]">
                  <ResilientImage
                    src={perVisitMemberImg}
                    alt="Unlimited Workout Per Visit: ₱100 Member"
                    className="h-full w-full object-contain"
                    fallbackIcon="gym"
                    fallbackLabel="Per Visit Pass"
                  />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-3xl font-bold tracking-tight text-white">
                  Per Visit
                </h3>
                <span className="text-xs font-medium text-[#8BC0A8]">Member</span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tracking-tight text-white tabular-nums">
                  ₱100
                </span>
                <span className="text-sm text-[#B8C0BC]">/ visit</span>
              </div>
              <p className="mt-1 text-xs text-[#9BA5A0]">
                Member drop-in rate · Unlimited workout
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[#D6DDD9]">
                Unlimited workout per visit with no monthly commitment required.
              </p>

              <ul className="mt-6 space-y-3 border-t border-[#2C3633] pt-6 text-sm text-[#DCE2DE]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Full strength floor &amp; studio access for the visit</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Pay per session — Member ₱100</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>50% down payment available online</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan('Per Visit (Member)', 'Per visit pass')}
              className="mt-8 w-full rounded-sm border border-[#475450] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#141918] cursor-pointer"
            >
              Book Member Visit
            </button>
          </div>
        </div>

        {/* Recovery Add-On: Sauna & Shower (Member · ₱150) */}
        <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-lg border border-[#2C3633] bg-[#181E1C] lg:grid-cols-12 lg:items-center">
          <div className="p-4 sm:p-5 lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2 ring-1 ring-white/5">
              <div className="overflow-hidden rounded-md bg-[#070A09]">
                <ResilientImage
                  src="/assets/aistudio/825279838_122186620370709590_2959175054377512865_n_655b02ab.jpg"
                  alt="After Your Workout: Hit the sauna for 30 minutes and shower and go home refreshed. Members PHP 150."
                  className="block h-full w-full object-contain"
                  fallbackIcon="gym"
                  fallbackLabel="Sauna & Shower Recovery"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8BC0A8]">
                Recovery Add-On · Members
              </p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Sauna &amp; Shower Recovery
                </h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold tracking-tight text-white tabular-nums">
                    ₱150
                  </span>
                  <span className="text-sm text-[#B8C0BC]">/ 30 min</span>
                </div>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D6DDD9]">
                Train hard, recover better, feel refreshed. Follow your workout with 30 minutes in the sauna and a fresh shower before heading home.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#2C3633] pt-5 text-xs text-[#DCE2DE] sm:grid-cols-4">
                <div className="rounded-sm border border-[#2C3633] bg-[#141918] px-3 py-2.5">
                  <p className="font-semibold text-[#8BC0A8] tabular-nums">01</p>
                  <p className="mt-0.5 font-medium text-white">Workout</p>
                </div>
                <div className="rounded-sm border border-[#2C3633] bg-[#141918] px-3 py-2.5">
                  <p className="font-semibold text-[#8BC0A8] tabular-nums">02</p>
                  <p className="mt-0.5 font-medium text-white">Sauna (30 min)</p>
                </div>
                <div className="rounded-sm border border-[#2C3633] bg-[#141918] px-3 py-2.5">
                  <p className="font-semibold text-[#8BC0A8] tabular-nums">03</p>
                  <p className="mt-0.5 font-medium text-white">Shower</p>
                </div>
                <div className="rounded-sm border border-[#2C3633] bg-[#141918] px-3 py-2.5">
                  <p className="font-semibold text-[#8BC0A8] tabular-nums">04</p>
                  <p className="mt-0.5 font-medium text-white">Go Home Refreshed</p>
                </div>
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-[#DCE2DE] sm:grid-cols-2">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Relaxes muscles</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Improves circulation</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Helps detoxify</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Better recovery</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectPlan('Sauna & Shower (Member)', '30 min recovery session')}
                className="rounded-sm bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#27634C] cursor-pointer"
              >
                Book Sauna Session
              </button>
              <p className="text-xs text-[#9BA5A0]">
                50% down payment (₱75) available online
              </p>
            </div>
          </div>
        </div>

        {/* Recovery Passes & Merchandise */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {/* Northpoint Fitness Gym T-Shirt */}
          <div className="flex flex-col justify-between rounded-sm border border-[#2C3633] bg-[#181E1C] p-6">
            <div>
              <div className="mb-5 aspect-[2/3] w-full rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2.5 ring-1 ring-white/5">
                <div className="h-full w-full overflow-hidden rounded-md bg-[#070A09]">
                  <ResilientImage
                    src="/assets/aistudio/797420768_122185292894709590_3124698985801497890_n_067fe50c.jpg"
                    alt="Northpoint Fitness Gym T-Shirt - ₱450 each with FREE 3 pcs Gym Day Pass"
                    className="h-full w-full object-contain"
                    fallbackIcon="gym"
                    fallbackLabel="Northpoint T-Shirt"
                  />
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8BC0A8]">
                Official Apparel
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white">
                Northpoint T-Shirt
              </h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tracking-tight text-white tabular-nums">
                  ₱450
                </span>
                <span className="text-sm text-[#B8C0BC]">/ each</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#D6DDD9]">
                More than a gym, a lifestyle. Includes 3 free Gym Day Passes with every T-shirt purchase.
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-[#2C3633] pt-5 text-sm text-[#DCE2DE]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>FREE 3 pcs Gym Day Pass included</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>50% down payment (₱225) available online</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan('Northpoint T-Shirt', 'Includes 3 free Gym Day Passes')}
              className="mt-7 w-full rounded-sm border border-[#475450] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#141918] cursor-pointer"
            >
              Order T-Shirt
            </button>
          </div>

          {/* Sauna 1-Week Pass */}
          <div className="flex flex-col justify-between rounded-sm border border-[#2C3633] bg-[#181E1C] p-6">
            <div>
              <div className="mb-5 aspect-[2/3] w-full rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2.5 ring-1 ring-white/5">
                <div className="h-full w-full overflow-hidden rounded-md bg-[#070A09]">
                  <ResilientImage
                    src="/assets/aistudio/756341884_122181290348709590_3742526734206402606_n_d8e98213.jpg"
                    alt="Northpoint Sauna 1-Week Pass - ₱750 only, 30 minutes per session"
                    className="h-full w-full object-contain"
                    fallbackIcon="gym"
                    fallbackLabel="Sauna 1-Week Pass"
                  />
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8BC0A8]">
                1-Week Recovery Pass
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white">
                Sauna · 1 Week Use
              </h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold tracking-tight text-white tabular-nums">
                  ₱750
                </span>
                <span className="text-sm text-[#B8C0BC]">/ 30 min session</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#D6DDD9]">
                Once you try it, you&apos;ll keep coming back. Relax, recover, and reset all week long.
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-[#2C3633] pt-5 text-sm text-[#DCE2DE]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Relaxes muscles &amp; relieves soreness</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Improves circulation &amp; promotes better sleep</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>50% down payment (₱375) available online</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan('Sauna 1-Week Pass', '1 week use · 30 min per session')}
              className="mt-7 w-full rounded-sm bg-[#1E4D3B] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#27634C] cursor-pointer"
            >
              Book 1-Week Sauna
            </button>
          </div>

          {/* Massage Chair Recovery */}
          <div className="flex flex-col justify-between rounded-sm border border-[#2C3633] bg-[#181E1C] p-6">
            <div>
              <div className="mb-5 aspect-[2/3] w-full rounded-lg border border-[#2C3633]/90 bg-[#0B0F0E] p-2.5 ring-1 ring-white/5">
                <div className="h-full w-full overflow-hidden rounded-md bg-[#070A09]">
                  <ResilientImage
                    src="/assets/aistudio/794328113_122184671888709590_6685534926470763652_n_a2523c87.jpg"
                    alt="Massage Chair Relaxation - ₱50 for 15 minutes or ₱100 for 30 minutes"
                    className="h-full w-full object-contain"
                    fallbackIcon="gym"
                    fallbackLabel="Massage Chair"
                  />
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8BC0A8]">
                Relax &amp; Recharge
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-white">
                Massage Chair
              </h3>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                    ₱50
                  </span>
                  <span className="text-xs text-[#B8C0BC]">/ 15 min</span>
                </div>
                <span aria-hidden="true" className="text-[#475450]">·</span>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                    ₱100
                  </span>
                  <span className="text-xs text-[#B8C0BC]">/ 30 min</span>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#D6DDD9]">
                After a heavy workout, while waiting for your coffee, or whenever you need a break.
              </p>
              <ul className="mt-5 space-y-2.5 border-t border-[#2C3633] pt-5 text-sm text-[#DCE2DE]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Relieves sore muscles &amp; fatigue</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC0A8]" />
                  <span>Enhances relaxation &amp; recharges energy</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSelectPlan('Massage Chair (15 min)', '15 min relaxation session')}
                className="rounded-sm border border-[#475450] px-3 py-3 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#141918] cursor-pointer"
              >
                Book 15 min · ₱50
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan('Massage Chair (30 min)', '30 min relaxation session')}
                className="rounded-sm border border-[#475450] px-3 py-3 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white hover:text-[#141918] cursor-pointer"
              >
                Book 30 min · ₱100
              </button>
            </div>
          </div>
        </div>

        {/* Day Pass Footnote */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#2C3633] pt-6 text-sm text-[#C4CCC8] sm:flex-row sm:items-center">
          <p>
            Just visiting? Unlimited workout per-visit passes are{' '}
            <span className="font-semibold text-white tabular-nums">₱100</span> for members.
          </p>
          <button
            type="button"
            onClick={() => onSelectPlan('Per Visit (Member)', 'Per visit pass')}
            className="self-start text-sm font-semibold text-white border-b border-[#8BC0A8] pb-0.5 hover:text-[#8BC0A8] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
          >
            Reserve Per Visit
          </button>
        </div>

        {/* Adjacent Social Proof / Member Stories */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#2C3633] pt-14 md:grid-cols-2">
          {TESTIMONIALS.map((story) => (
            <figure key={story.name} className="flex flex-col justify-between gap-6">
              <blockquote className="text-base sm:text-lg leading-relaxed text-[#E7ECE9]">
                &ldquo;{story.quote}&rdquo;
              </blockquote>
              <figcaption className="text-xs text-[#9BA5A0]">
                <span className="font-semibold text-white">{story.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
