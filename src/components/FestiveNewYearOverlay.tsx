import { useCallback, useEffect, useMemo, useState } from 'react';
import { Snowflake, Sparkles } from 'lucide-react';

const HOLIDAY_STORAGE_KEY = 'fh_store_newyear_fx_v1';

interface FlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  rotationDeg: number;
  opacity: number;
  variant: 'crystal' | 'star' | 'dot';
}

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  color: string;
  kind: 'star' | 'gift' | 'spark';
}

interface BurstEvent {
  key: number;
  x: number;
  y: number;
  message: string;
  particles: BurstParticle[];
}

const HOLIDAY_WISHES = [
  'Mutlu Yıllar! F&H Store ile yeni yıla sıcacık başlangıçlar',
  'Ho Ho Ho! Sevdiklerinize değer katan hediyeler burada',
  'Yeni yılınız sağlık, huzur ve bereket getirsin!',
];

function seeded(index: number, salt: number): number {
  const x = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function CrystalFlakeSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_1px_2px_rgba(36,46,52,0.22)]"
    >
      <path
        d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
        stroke="#7DD3FC"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 9.5L7 12L4.5 14.5M19.5 9.5L17 12L19.5 14.5"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.1" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="0.9" />
    </svg>
  );
}

function TwinkleStarSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_1px_2px_rgba(36,46,52,0.2)]"
    >
      <path
        d="M10 1.5L11.8 7.6L18 10L11.8 12.4L10 18.5L8.2 12.4L2 10L8.2 7.6L10 1.5Z"
        fill="#FFFBEB"
        stroke="#F59E0B"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReindeerBody({
  isLead = false,
  isBackground = false,
}: {
  isLead?: boolean;
  isBackground?: boolean;
}) {
  const coatColor = isBackground ? '#7C2D12' : '#9A4A1C';
  const darkShade = isBackground ? '#5C1E09' : '#6B2F0E';
  const bellyColor = '#FDE68A';

  return (
    <g>
      {/* Back legs (extending behind in full gallop) */}
      <path
        d="M18 40L9 47L4 51"
        stroke={darkShade}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 41L16 50L12 55"
        stroke={coatColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Front legs (reaching forward in flight) */}
      <path
        d="M39 39L48 45L53 43"
        stroke={darkShade}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41 37L51 40L56 36"
        stroke={coatColor}
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Fluffy white tail */}
      <path
        d="M14 33C10 31 8 29 9 27C12 27 15 30 16 33Z"
        fill="#FEF3C7"
      />

      {/* Sleek leaping torso */}
      <path
        d="M15 35C16 29 24 27 33 28C40 28.5 44 31 44 36C44 40 37 42 28 42C20 42 14 39 15 35Z"
        fill={coatColor}
      />

      {/* Warm chest / belly highlight */}
      <path
        d="M23 40.5C29 41.5 36 40.5 41 37.5C39 39 33 39.5 26 39Z"
        fill={bellyColor}
        opacity="0.7"
      />

      {/* Arched neck & noble head facing RIGHT */}
      <path
        d="M37 31C39 25 41 20 44 17.5L54 19.5C56.2 20 56.5 23 54 24L46.5 25L44 35Z"
        fill={coatColor}
      />

      {/* Ear */}
      <path d="M43 18L40 13.5L45 16Z" fill={darkShade} />

      {/* Majestic branched antlers */}
      <path
        d="M45 17L47 7.5M47 12L51 9M46.5 14L43 10.5"
        stroke="#78350F"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M47 17.5L52 8.5M50 12.5L55 10.5"
        stroke="#92400E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Festive red harness collar & golden jingle bell */}
      <path
        d="M38.5 29.5L45 33.5"
        stroke="#DC2626"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="43.5" cy="34.5" r="2.3" fill="#FBBF24" stroke="#B45309" strokeWidth="0.6" />

      {/* Eye */}
      <circle cx="49" cy="20.2" r="1.15" fill="#1E293B" />
      <circle cx="49.3" cy="19.8" r="0.35" fill="#FFFFFF" />

      {/* Nose (Rudolph has glowing red beacon nose) */}
      {isLead ? (
        <>
          <circle cx="55.5" cy="21.5" r="6" fill="#EF4444" opacity="0.22" />
          <circle cx="55.5" cy="21.5" r="3.6" fill="#EF4444" opacity="0.45" />
          <circle cx="55.5" cy="21.5" r="2.3" fill="#DC2626" />
          <circle cx="56" cy="20.8" r="0.75" fill="#FCA5A5" />
        </>
      ) : (
        <circle cx="55" cy="21.6" r="1.6" fill="#451A03" />
      )}
    </g>
  );
}

function SantaSleighSvg() {
  return (
    <svg
      viewBox="0 0 390 112"
      className="h-16 w-auto sm:h-[74px] md:h-[84px] drop-shadow-[0_5px_12px_rgba(36,46,52,0.28)]"
      fill="none"
      aria-hidden="true"
    >
      {/* Golden magic stardust trail BEHIND sleigh (left side) */}
      <g className="animate-sparkle-trail" style={{ transformOrigin: '24px 66px' }}>
        <circle cx="14" cy="70" r="2.4" fill="#FBBF24" />
        <circle cx="28" cy="58" r="1.8" fill="#FDE68A" />
        <circle cx="40" cy="78" r="2.1" fill="#F59E0B" />
        <circle cx="8" cy="56" r="1.4" fill="#FEF08A" />
        <path
          d="M23 44L24.5 48L28.5 49.5L24.5 51L23 55L21.5 51L17.5 49.5L21.5 48L23 44Z"
          fill="#FDE047"
        />
        <path
          d="M11 61L12 63.8L14.8 64.8L12 65.8L11 68.6L10 65.8L7.2 64.8L10 63.8L11 61Z"
          fill="#FEF08A"
        />
      </g>

      {/* Sleigh + Gift Sack + Santa (on the LEFT/rear, facing RIGHT) */}
      <g className="animate-sleigh-float" style={{ transformOrigin: '98px 64px' }}>
        {/* Overflowing red velvet gift sack & wrapped boxes */}
        <path
          d="M52 54C47 43 52 30 62 29C71 28 76 37 75 54Z"
          fill="#991B1B"
          stroke="#7F1D1D"
          strokeWidth="1.2"
        />
        <path d="M56 36C60 39 65 39 69 36" stroke="#FBBF24" strokeWidth="1.6" strokeLinecap="round" />

        <rect x="65" y="34" width="16" height="16" rx="2.5" fill="#15803D" stroke="#0F5132" strokeWidth="1.2" />
        <path d="M73 34V50M65 42H81" stroke="#FBBF24" strokeWidth="2.1" />

        <rect x="75" y="29" width="14" height="14" rx="2.5" fill="#0284C7" stroke="#0369A1" strokeWidth="1.2" />
        <path d="M82 29V43M75 36H89" stroke="#FDE047" strokeWidth="1.9" />

        <rect x="59" y="24" width="12" height="11" rx="2" fill="#F59E0B" stroke="#D97706" strokeWidth="1.1" />
        <path d="M65 24V35M59 29.5H71" stroke="#DC2626" strokeWidth="1.7" />

        {/* Sleigh ornate crimson body with scrolled front prow */}
        <path
          d="M46 47C47 64 56 76 74 78H126C138 78 147 68 145 55C144 49 138 49 136 55C134 61 127 62 117 62H88C71 62 60 47 46 47Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Gold filigree border & emerald festive leaf accent on sleigh */}
        <path
          d="M49 51C62 52 72 64 89 64H119C129 64 136 61 140 55"
          stroke="#FBBF24"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="105" cy="70" r="2.2" fill="#16A34A" />
        <circle cx="109" cy="70" r="1.7" fill="#FDE047" />
        <circle cx="113" cy="70" r="2.2" fill="#16A34A" />

        {/* Sweeping golden runners */}
        <path
          d="M44 88H137C146 88 152 81 149 72C148 69 144 70 144 73"
          stroke="#F59E0B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M72 78L68 88M118 78L115 88"
          stroke="#D97706"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Santa Claus sitting forward, holding reins & waving */}
        {/* Coat torso */}
        <path
          d="M93 62C93 48 100 41 110 41C120 41 126 49 126 62H93Z"
          fill="#B91C1C"
        />
        {/* Fluffy white fur vertical trim & black belt with gold buckle */}
        <rect x="94" y="54" width="31" height="4" rx="1.2" fill="#1F2937" />
        <rect x="108" y="53.3" width="7" height="5.4" rx="1.1" stroke="#FBBF24" strokeWidth="1.5" fill="#FDE68A" />

        {/* Waving back/upper arm */}
        <g className="animate-santa-wave" style={{ transformOrigin: '116px 46px' }}>
          <path
            d="M116 46L127 33"
            stroke="#B91C1C"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <circle cx="127.5" cy="32.5" r="3.5" fill="#FFFFFF" />
          <circle cx="129" cy="31" r="3.1" fill="#FDE68A" />
        </g>

        {/* Forward rein-holding arm */}
        <path
          d="M118 50L134 54"
          stroke="#991B1B"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <circle cx="135" cy="54" r="3.1" fill="#FDE68A" />

        {/* Santa Head */}
        <circle cx="110" cy="33" r="8" fill="#FDBA74" />
        {/* Lush fluffy white beard & mustache */}
        <path
          d="M102 33C102 40.5 106 45 110.5 45C115 45 118.5 40.5 118.5 33C115.5 35.5 113 36 110.5 36C108 36 105 35.5 102 33Z"
          fill="#FFFFFF"
        />
        {/* Cheerful eyes & rosy nose */}
        <circle cx="108" cy="31" r="1" fill="#1E293B" />
        <circle cx="113" cy="31" r="1" fill="#1E293B" />
        <circle cx="111.5" cy="33" r="1.5" fill="#F87171" />

        {/* Santa Hat blowing slightly back */}
        <path
          d="M101.5 27.5C102.5 18.5 112 16 118 20C120 21.5 121 24 123 24.5C120 26.5 118 26 117 27.5H101.5Z"
          fill="#DC2626"
        />
        <rect x="100.5" y="25.5" width="18.5" height="4.2" rx="2.1" fill="#FFFFFF" />
        <circle cx="99.5" cy="24" r="2.7" fill="#FFFFFF" />
      </g>

      {/* Golden Reins connecting Santa's hand (x=135,y=54) forward to ALL reindeer (on the RIGHT) */}
      <path
        d="M135 54C165 56 196 50 227 44C260 38 294 34 335 30"
        stroke="#FBBF24"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="3 1.5"
      />
      <path
        d="M135 57C168 60 202 54 236 47C268 41 298 37 335 33"
        stroke="#FDE68A"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Reindeer Team IN FRONT (on the RIGHT, facing RIGHT) */}
      {/* Outer static <g> handles X/Y offset; inner <g> handles CSS gallop transform so positions never collapse! */}

      {/* Pair 1 (Far background deer, back-left) */}
      <g transform="translate(174, 24)">
        <g className="animate-reindeer-gallop-alt" style={{ transformOrigin: '32px 34px' }}>
          <ReindeerBody isBackground />
        </g>
      </g>

      {/* Pair 1 (Foreground deer) */}
      <g transform="translate(190, 20)">
        <g className="animate-reindeer-gallop" style={{ transformOrigin: '32px 34px' }}>
          <ReindeerBody />
        </g>
      </g>

      {/* Pair 2 (Middle background deer) */}
      <g transform="translate(238, 16)">
        <g className="animate-reindeer-gallop" style={{ transformOrigin: '32px 34px' }}>
          <ReindeerBody isBackground />
        </g>
      </g>

      {/* Pair 2 (Middle foreground deer) */}
      <g transform="translate(256, 11)">
        <g className="animate-reindeer-gallop-alt" style={{ transformOrigin: '32px 34px' }}>
          <ReindeerBody />
        </g>
      </g>

      {/* Lead Reindeer: Rudolph up front with glowing red nose! */}
      <g transform="translate(314, 4)">
        <g className="animate-reindeer-gallop-lead" style={{ transformOrigin: '32px 34px' }}>
          <ReindeerBody isLead />
        </g>
      </g>
    </svg>
  );
}

export function FestiveNewYearOverlay() {
  const [enabled, setEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(HOLIDAY_STORAGE_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState(false);
  const [sleighPass, setSleighPass] = useState(0);
  const [sleighVisible, setSleighVisible] = useState(true);
  const [burst, setBurst] = useState<BurstEvent | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(HOLIDAY_STORAGE_KEY, enabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [enabled]);

  // Trigger periodic Santa passes across the sky
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const interval = window.setInterval(() => {
      setSleighVisible(true);
      setSleighPass((prev) => prev + 1);
    }, 16500);
    return () => window.clearInterval(interval);
  }, [enabled, reducedMotion]);

  // Auto-hide surprise wish toast after 2.6 seconds
  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 2600);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const flakes = useMemo<FlakeSpec[]>(() => {
    const count = 36;
    return Array.from({ length: count }, (_, idx) => {
      const variantRoll = seeded(idx, 1);
      const variant: FlakeSpec['variant'] =
        variantRoll < 0.48 ? 'crystal' : variantRoll < 0.72 ? 'star' : 'dot';
      const sizePx =
        variant === 'crystal'
          ? Math.round(13 + seeded(idx, 2) * 11)
          : variant === 'star'
            ? Math.round(10 + seeded(idx, 3) * 7)
            : Math.round(5 + seeded(idx, 4) * 5);

      return {
        id: idx,
        leftPct: Number((seeded(idx, 5) * 96 + 2).toFixed(2)),
        sizePx,
        durationSec: Number((10 + seeded(idx, 6) * 11).toFixed(2)),
        delaySec: Number((-seeded(idx, 7) * 16).toFixed(2)),
        driftPx: Math.round((seeded(idx, 8) - 0.5) * 90),
        rotationDeg: Math.round((seeded(idx, 9) - 0.5) * 360),
        opacity: Number((0.64 + seeded(idx, 10) * 0.32).toFixed(2)),
        variant,
      };
    });
  }, []);

  const handleSantaClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const palette = ['#FBBF24', '#DC2626', '#16A34A', '#38BDF8', '#FDE047'];
      const particles: BurstParticle[] = Array.from({ length: 18 }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / 18;
        const radius = 52 + (idx % 3) * 28;
        return {
          id: idx,
          dx: Math.round(Math.cos(angle) * radius),
          dy: Math.round(Math.sin(angle) * radius),
          rot: (idx * 45) % 360,
          color: palette[idx % palette.length],
          kind: idx % 3 === 0 ? 'gift' : idx % 2 === 0 ? 'star' : 'spark',
        };
      });

      setBurst({
        key: Date.now(),
        x,
        y,
        message: HOLIDAY_WISHES[sleighPass % HOLIDAY_WISHES.length],
        particles,
      });
    },
    [sleighPass]
  );

  const handleToggle = () => {
    setEnabled((prev) => {
      const next = !prev;
      if (next) {
        setSleighVisible(true);
        setSleighPass((p) => p + 1);
      } else {
        setBurst(null);
      }
      return next;
    });
  };

  const handleSummonSanta = () => {
    setEnabled(true);
    setSleighVisible(true);
    setSleighPass((p) => p + 1);
  };

  const isRightToLeft = sleighPass % 2 === 1;
  const sleighTopPx = sleighPass % 3 === 0 ? 82 : sleighPass % 3 === 1 ? 124 : 98;

  return (
    <>
      {enabled && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
        >
          {/* Falling Miniature Crystal Snowflakes & Stars */}
          {flakes.map((flake) => (
            <div
              key={flake.id}
              className="animate-snow-fall absolute -top-8 will-change-transform"
              style={
                {
                  left: `${flake.leftPct}%`,
                  opacity: flake.opacity,
                  animationDuration: `${flake.durationSec}s`,
                  animationDelay: `${flake.delaySec}s`,
                  '--snow-drift': `${flake.driftPx}px`,
                  '--snow-rot': `${flake.rotationDeg}deg`,
                } as React.CSSProperties
              }
            >
              {flake.variant === 'crystal' ? (
                <CrystalFlakeSvg size={flake.sizePx} />
              ) : flake.variant === 'star' ? (
                <TwinkleStarSvg size={flake.sizePx} />
              ) : (
                <span
                  className="block rounded-full bg-white shadow-[0_0_6px_rgba(125,211,252,0.85),0_1px_2px_rgba(36,46,52,0.22)]"
                  style={{ width: flake.sizePx, height: flake.sizePx }}
                />
              )}
            </div>
          ))}

          {/* Flying Santa Claus & Reindeer Sleigh */}
          {sleighVisible && (
            <div
              key={sleighPass}
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget) {
                  setSleighVisible(false);
                }
              }}
              style={{ top: `${sleighTopPx}px` }}
              className={`absolute left-0 will-change-transform ${
                isRightToLeft ? 'animate-santa-fly-rtl' : 'animate-santa-fly-ltr'
              }`}
            >
              <button
                type="button"
                onClick={handleSantaClick}
                title="Noel Baba'ya dokun!"
                aria-label="Noel Baba sürprizi"
                className="pointer-events-auto cursor-pointer rounded-full bg-transparent p-1 focus:outline-none"
                style={{
                  transform: isRightToLeft ? 'scaleX(-1)' : undefined,
                }}
              >
                <SantaSleighSvg />
              </button>
            </div>
          )}

          {/* Surprise Sparkle Burst when Santa is clicked */}
          {burst && (
            <div
              key={burst.key}
              className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
              style={{ left: burst.x, top: burst.y }}
            >
              {burst.particles.map((p) => (
                <span
                  key={p.id}
                  className="animate-gift-burst absolute left-0 top-0 block will-change-transform"
                  style={
                    {
                      '--burst-x': `${p.dx}px`,
                      '--burst-y': `${p.dy}px`,
                      '--burst-rot': `${p.rot}deg`,
                    } as React.CSSProperties
                  }
                >
                  {p.kind === 'gift' ? (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <rect x="2" y="5" width="12" height="9" rx="1.5" fill={p.color} />
                      <path d="M8 5V14M2 9.5H14" stroke="#FFFFFF" strokeWidth="1.5" />
                      <path d="M5.5 5C4.5 3.2 6.5 2 8 4C9.5 2 11.5 3.2 10.5 5" stroke={p.color} strokeWidth="1.5" />
                    </svg>
                  ) : p.kind === 'star' ? (
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 1L9.8 6L15 8L9.8 10L8 15L6.2 10L1 8L6.2 6L8 1Z"
                        fill={p.color}
                      />
                    </svg>
                  ) : (
                    <span
                      className="block h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                  )}
                </span>
              ))}

              <div className="animate-wish-toast mt-4 whitespace-nowrap rounded-lg border border-[#FBBF24]/50 bg-[#242E34]/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
                {burst.message}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle Bottom-Left Holiday FX Controls */}
      {!reducedMotion && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggle}
            aria-pressed={enabled}
            aria-label={enabled ? 'Yılbaşı efektini kapat' : 'Yılbaşı kar ve Noel Baba efektini aç'}
            title={enabled ? 'Yılbaşı efektini kapat' : 'Yılbaşı kar & Noel Baba efektini aç'}
            className={`inline-flex h-10 min-w-[40px] items-center justify-center gap-2 rounded-lg border px-2.5 sm:px-3 text-xs font-semibold shadow-sm transition-colors ${
              enabled
                ? 'border-[#DCD6C8] bg-white/95 text-[#242E34] hover:bg-[#F8F6F1]'
                : 'border-[#DCD6C8] bg-[#F8F6F1]/95 text-[#555D63] hover:bg-white hover:text-[#242E34]'
            }`}
          >
            <Snowflake
              className={`h-4 w-4 shrink-0 ${enabled ? 'text-[#0284C7]' : 'text-[#8C8980]'}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline whitespace-nowrap">
              {enabled ? 'Yılbaşı Modu' : 'Kar Efekti'}
            </span>
          </button>

          {enabled && (
            <button
              type="button"
              onClick={handleSummonSanta}
              aria-label="Noel Baba kızağını hemen uçur"
              title="Noel Baba'yı hemen uçur"
              className="inline-flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DCD6C8] bg-white/95 px-2.5 text-xs font-semibold text-[#B91C1C] shadow-sm transition-colors hover:bg-[#FEF2F2]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span className="hidden md:inline whitespace-nowrap">Noel Baba</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
