import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import heroMemberImg from '../../assets/images/hero_member_identity_1797246219442.jpg';
import heroCircleImg from '../../assets/images/hero_circle_meeting_1797246223660.jpg';
import heroMoneyImg from '../../assets/images/hero_money_clarity_1797246224740.jpg';
import heroProjectsImg from '../../assets/images/hero_projects_growth_1797246223985.jpg';
import heroTrustImg from '../../assets/images/hero_trust_governance_1797246223955.jpg';
import nairobiChamaImg from '../../assets/images/nairobi_chama_gathering_1797245945116.jpg';
import kiambuWelfareImg from '../../assets/images/kiambu_welfare_circle_1797245946894.jpg';
import westlandsClubImg from '../../assets/images/westlands_investment_club_1797245947817.jpg';
import kisumuAssociationImg from '../../assets/images/kisumu_association_forum_1797245947661.jpg';
import nakuruAgriImg from '../../assets/images/nakuru_agri_cooperative_1797246585958.jpg';
import communityAnchorImg from '../../assets/images/community_human_anchor_1797246588137.jpg';
import kilimaniBuildersImg from '../../assets/images/kilimani_builders_banner_1797246589160.jpg';
import mombasaMentorsImg from '../../assets/images/mombasa_coastal_mentors_1797246590082.jpg';
import karenEquityImg from '../../assets/images/karen_equity_partners_1797246590463.jpg';

/** Crisp MyCircle interlocking concentric emblem */
export function MyCircleLogo({
  dark = false,
  size = 'md',
}: {
  dark?: boolean;
  size?: 'sm' | 'md';
}) {
  const iconDim = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 36 36"
        className={`${iconDim} shrink-0`}
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill={dark ? '#F7F5EF' : '#174C3C'}
        />
        <circle
          cx="18"
          cy="18"
          r="9.5"
          stroke={dark ? '#174C3C' : '#F7F5EF'}
          strokeWidth="2.2"
        />
        <circle
          cx="18"
          cy="18"
          r="4.2"
          fill="#C79A52"
        />
        <path
          d="M18 5.5V9M18 27V30.5M5.5 18H9M27 18H30.5"
          stroke="#C79A52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-serif font-semibold tracking-tight ${
          size === 'sm' ? 'text-lg' : 'text-xl'
        } ${dark ? 'text-paper' : 'text-forest-ink'}`}
      >
        MyCircle
      </span>
    </span>
  );
}

const CIRCLE_BANNER_BY_SLUG: Record<string, { src: string; alt: string; position?: string }> = {
  'kilimani-builders-collective': {
    src: kilimaniBuildersImg,
    alt: 'Kilimani Builders Collective architects and engineers overlooking mid-rise housing in Nairobi',
    position: 'object-center',
  },
  kbc: {
    src: kilimaniBuildersImg,
    alt: 'Kilimani Builders Collective architects and engineers overlooking mid-rise housing in Nairobi',
    position: 'object-center',
  },
  'rift-valley-agri-cooperative': {
    src: nakuruAgriImg,
    alt: 'Rift Valley Agri Cooperative farmers beside greenhouse produce in Nakuru',
    position: 'object-top',
  },
  'mombasa-coastal-mentors': {
    src: mombasaMentorsImg,
    alt: 'Mombasa Coastal Mentors gathered on a sunlit Nyali oceanfront terrace',
    position: 'object-center',
  },
  'karen-equity-partners': {
    src: karenEquityImg,
    alt: 'Karen Equity Partners stone-and-timber courtyard amid mature cedar trees in Karen, Nairobi',
    position: 'object-center',
  },
  'upendo-family-welfare': {
    src: kiambuWelfareImg,
    alt: 'Upendo Family Welfare community elders and households gathered over tea in Kiambu',
    position: 'object-center',
  },
  uwg: {
    src: kiambuWelfareImg,
    alt: 'Upendo Welfare Group community elders and households gathered over tea in Kiambu',
    position: 'object-center',
  },
  'umoja-progressive-chama': {
    src: nairobiChamaImg,
    alt: 'Umoja Progressive Chama members reviewing shared records together in Nairobi',
    position: 'object-center',
  },
  'nairobi-youth-savings': {
    src: heroCircleImg,
    alt: 'Kenyan savings circle members meeting around a sunlit courtyard conference table',
    position: 'object-center',
  },
};

const CIRCLE_BANNER_BY_HUE: Record<'forest' | 'amber' | 'sage' | 'earth', { src: string; alt: string; position?: string }> = {
  forest: { src: kilimaniBuildersImg, alt: 'Kenyan investment club members on a sunlit Nairobi balcony', position: 'object-center' },
  amber: { src: kiambuWelfareImg, alt: 'Kenyan welfare community gathering over tea in Kiambu', position: 'object-center' },
  sage: { src: nakuruAgriImg, alt: 'Kenyan agribusiness cooperative members beside a sunlit greenhouse', position: 'object-top' },
  earth: { src: mombasaMentorsImg, alt: 'Kenyan coastal mentors on a sunlit Nyali terrace', position: 'object-center' },
};

/** Photorealistic Kenyan Editorial Banner for Circle Identity Cards & Profiles */
export function CircleCardBannerArt({
  hue = 'forest',
  code,
  slug,
  tall = false,
}: {
  hue?: 'forest' | 'amber' | 'sage' | 'earth';
  code?: string;
  slug?: string;
  tall?: boolean;
}) {
  const { state } = useApp();
  const reduced = state.reducedMotion;
  const media = (slug && CIRCLE_BANNER_BY_SLUG[slug]) || CIRCLE_BANNER_BY_HUE[hue];
  const heightClass = tall ? 'h-48 sm:h-60' : 'h-36';

  return (
    <div className={`group relative ${heightClass} w-full overflow-hidden rounded-t-2xl bg-forest-deep`}>
      <img
        src={media.src}
        alt={media.alt}
        referrerPolicy="no-referrer"
        loading={tall ? 'eager' : 'lazy'}
        className={`w-full h-full object-cover ${media.position ?? 'object-center'} ${
          reduced ? '' : 'transition-transform duration-700 ease-out group-hover:scale-[1.04]'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-forest-deep/15 to-transparent"
      />
      {code && (
        <span className="absolute bottom-2.5 right-3 text-[11px] font-mono font-semibold tracking-wider text-paper bg-forest-ink/70 backdrop-blur-xs border border-paper/15 px-2.5 py-0.5 rounded-md">
          {code}
        </span>
      )}
    </div>
  );
}

/** Guilloché subtle geometric pattern for Financial Passport & Election Hero Cards */
export function CeremonialBackdropSVG() {
  return (
    <svg
      viewBox="0 0 640 240"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
      aria-hidden="true"
    >
      <g stroke="#C79A52" strokeWidth="0.85" fill="none">
        <circle cx="540" cy="40" r="140" />
        <circle cx="540" cy="40" r="105" strokeDasharray="4 5" />
        <circle cx="540" cy="40" r="70" />
        <circle cx="90" cy="220" r="110" opacity="0.55" />
        <circle cx="90" cy="220" r="75" opacity="0.45" />
        <path d="M0 175 C 180 120, 420 220, 640 130" opacity="0.5" />
      </g>
    </svg>
  );
}

const HERO_STAGE_GALLERY = [
  {
    num: '01',
    label: 'Identity',
    caption: 'One calm workspace across every chama, club, and welfare circle',
    src: heroMemberImg,
    alt: 'Kenyan member reviewing her unified circles workspace from a sunlit Nairobi desk',
    position: 'object-center',
  },
  {
    num: '02',
    label: 'Circle',
    caption: 'Structured sittings, clear agendas, and verified quorum records',
    src: heroCircleImg,
    alt: 'Kenyan community circle members gathered around a timber table in a sunlit courtyard meeting',
    position: 'object-center',
  },
  {
    num: '03',
    label: 'Money',
    caption: 'Non-custodial Paybill and bank reconciliation with total clarity',
    src: heroMoneyImg,
    alt: 'Two Kenyan treasurers reconciling circle ledgers and digital records together',
    position: 'object-top',
  },
  {
    num: '04',
    label: 'Projects',
    caption: 'Adopted resolutions bridged directly into land and cooperative milestones',
    src: heroProjectsImg,
    alt: 'Kenyan co-investors inspecting architectural site plans on a green highland project site',
    position: 'object-top',
  },
  {
    num: '05',
    label: 'Trust',
    caption: 'Dignified secret ballots, register accountability, and lasting records',
    src: heroTrustImg,
    alt: 'Kenyan community assembly members signing the register and casting secret ballots',
    position: 'object-top',
  },
];

/**
 * 1. Hero Editorial Photography Showcase — Synchronised 5-Stage Kenyan Community Gallery
 * Matches Ivory / Forest / Amber editorial palette; crossfades smoothly and freezes motion under Reduced Motion.
 */
export function HeroCommunityArtSVG({
  activeStage = 0,
  onSelectStage,
}: {
  activeStage?: number;
  onSelectStage?: (index: number) => void;
}) {
  const { state } = useApp();
  const reduced = state.reducedMotion;
  const safeIdx = Math.max(0, Math.min(HERO_STAGE_GALLERY.length - 1, activeStage));
  const current = HERO_STAGE_GALLERY[safeIdx];

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-forest/15 bg-forest-deep shadow-sm aspect-[16/10] sm:aspect-[16/9]">
      <AnimatePresence mode="wait">
        <motion.img
          key={current.num}
          src={current.src}
          alt={current.alt}
          referrerPolicy="no-referrer"
          initial={reduced ? { opacity: 1 } : { opacity: 0.25, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0.2, scale: 0.99 }}
          transition={reduced ? { duration: 0.01 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 w-full h-full object-cover ${current.position}`}
        />
      </AnimatePresence>

      {/* Editorial Forest Scrim for crisp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/20 to-forest-deep/15"
      />

      {/* Top Editorial Context Pill */}
      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded-md bg-forest-ink/65 backdrop-blur-xs border border-paper/15 text-[11px] font-semibold text-paper">
          Kenya-First Collective Architecture
        </span>
        <span className="px-2.5 py-1 rounded-md bg-forest-ink/65 backdrop-blur-xs border border-amber/35 text-[11px] font-mono font-bold text-amber">
          {current.num} · {current.label}
        </span>
      </div>

      {/* Bottom Caption + Interactive 5-Photo Thumbnail Rail */}
      <div className="absolute bottom-3 left-3.5 right-3.5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="max-w-md pointer-events-none">
          <p className="text-xs sm:text-sm font-medium text-paper leading-snug drop-shadow-xs">
            {current.caption}
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 shrink-0"
          role="tablist"
          aria-label="Hero editorial photo gallery"
        >
          {HERO_STAGE_GALLERY.map((item, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={item.num}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`View stage ${item.num}: ${item.label}`}
                onClick={() => onSelectStage?.(idx)}
                className={`relative w-12 h-8 sm:w-14 sm:h-9 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-amber ring-2 ring-amber/50 scale-105 opacity-100'
                    : 'border-paper/35 opacity-75 hover:opacity-100 hover:border-paper/80'
                }`}
              >
                <img
                  src={item.src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${item.position}`}
                />
                <span className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold text-paper drop-shadow">
                  {item.num}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * 2. Community Anchor Photographic Banner (Five Pillars Showcase — Human Anchor)
 */
export function CommunityAnchorArtSVG() {
  const { state } = useApp();
  const reduced = state.reducedMotion;
  return (
    <div className="group relative w-full h-44 sm:h-48 rounded-xl overflow-hidden border border-forest/15 bg-forest-deep">
      <img
        src={communityAnchorImg}
        alt="Multi-generational Kenyan community gathering under a sunlit shaded acacia courtyard pavilion"
        referrerPolicy="no-referrer"
        loading="lazy"
        className={`w-full h-full object-cover object-center ${
          reduced ? '' : 'transition-transform duration-700 ease-out group-hover:scale-[1.03]'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/45 to-forest-deep/15"
      />
      <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between pointer-events-none">
        <span className="self-start px-2.5 py-0.5 rounded-md bg-forest-ink/70 backdrop-blur-xs border border-amber/35 text-[11px] font-bold uppercase tracking-wider text-amber">
          Human Anchor · Pillar 02
        </span>
        <p className="font-serif text-sm sm:text-base text-paper max-w-lg leading-snug drop-shadow-xs">
          Relationships come before transactions—governance, care, and standing stay rooted in real people.
        </p>
      </div>
    </div>
  );
}

export type StorySceneId =
  | 'nairobi-chama'
  | 'kiambu-welfare'
  | 'westlands-club'
  | 'kisumu-association'
  | 'nakuru-agri';

const STORY_SCENE_PHOTOS: Record<StorySceneId, { src: string; alt: string; objectPosition?: string }> = {
  'nairobi-chama': {
    src: nairobiChamaImg,
    alt: 'Illustrative scenario: Kenyan chama members gathered around a sunlit table in Nairobi reviewing records together',
    objectPosition: 'object-center',
  },
  'kiambu-welfare': {
    src: kiambuWelfareImg,
    alt: 'Illustrative scenario: Kiambu community elders and neighbours sharing tea on a sunlit garden veranda',
    objectPosition: 'object-center',
  },
  'westlands-club': {
    src: westlandsClubImg,
    alt: 'Illustrative scenario: Westlands investment club members reviewing architectural blueprints and land survey plans',
    objectPosition: 'object-top',
  },
  'kisumu-association': {
    src: kisumuAssociationImg,
    alt: 'Illustrative scenario: Kisumu professional association mentor speaking with members beside Lake Victoria',
    objectPosition: 'object-top',
  },
  'nakuru-agri': {
    src: nakuruAgriImg,
    alt: 'Illustrative scenario: Nakuru agribusiness cooperative members with fresh harvest produce beside a modern greenhouse',
    objectPosition: 'object-top',
  },
};

/**
 * 3–7. Community Story Editorial Media (Photorealistic Kenyan Scenes with Animated SVG Fallback)
 */
export function StorySceneSVG({
  scene,
  featured = false,
}: {
  scene: StorySceneId;
  featured?: boolean;
}) {
  const { state } = useApp();
  const reduced = state.reducedMotion;
  const heightClass = featured ? 'h-60 sm:h-72' : 'h-40';
  const photo = STORY_SCENE_PHOTOS[scene];

  if (photo) {
    return (
      <div className={`group relative w-full ${heightClass} overflow-hidden bg-forest-deep`}>
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          loading={featured ? 'eager' : 'lazy'}
          className={`w-full h-full object-cover ${photo.objectPosition ?? 'object-center'} ${
            reduced ? '' : 'transition-transform duration-700 ease-out group-hover:scale-[1.04]'
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-forest-deep/10"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden bg-forest-deep`}>
      <svg
        viewBox="0 0 480 220"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        role="img"
        aria-label={`Illustrative editorial artwork for ${scene.replace('-', ' ')}`}
      >
        {scene === 'nairobi-chama' && (
          <>
            <rect width="480" height="220" fill="#123D30" />
            <circle cx="375" cy="54" r="78" fill="#C79A52" opacity="0.2" />
            <circle cx="375" cy="54" r="46" stroke="#C79A52" strokeOpacity="0.6" strokeDasharray="4 4" fill="none" />
            {/* Nairobi skyline silhouettes */}
            <g fill="#0B261E">
              <rect x="26" y="102" width="28" height="118" rx="2" />
              <rect x="60" y="76" width="36" height="144" rx="2" />
              <rect x="102" y="114" width="24" height="106" rx="2" />
              <rect x="134" y="90" width="32" height="130" rx="2" />
              <rect x="330" y="108" width="28" height="112" rx="2" />
              <rect x="364" y="84" width="36" height="136" rx="2" />
            </g>
            {/* Diaspora arched connection lines */}
            <path d="M78 76 Q 235 8 380 84" stroke="#C79A52" strokeWidth="2.2" strokeDasharray="6 5" fill="none" />
            <path d="M150 90 Q 260 36 344 108" stroke="#F7F5EF" strokeWidth="1.2" strokeOpacity="0.55" fill="none" />
            <motion.circle
              cx="232"
              cy="40"
              r="6"
              fill="#C79A52"
              animate={reduced ? undefined : { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }}
              transition={reduced ? undefined : { duration: 2.6, repeat: Infinity }}
            />
            <path d="M0 192 Q 240 160 480 194 L 480 220 L 0 220 Z" fill="#174C3C" />
          </>
        )}

        {scene === 'kiambu-welfare' && (
          <>
            <rect width="480" height="220" fill="#1D4D3F" />
            <path d="M0 154 Q 120 98 250 134 T 480 112 L 480 220 L 0 220 Z" fill="#133A2E" />
            <path d="M0 182 Q 160 142 320 168 T 480 156 L 480 220 L 0 220 Z" fill="#0E2D24" />
            {/* Dignified concentric care shield */}
            <circle cx="240" cy="108" r="62" stroke="#C79A52" strokeOpacity="0.48" strokeWidth="1.5" fill="none" />
            <motion.circle
              cx="240"
              cy="108"
              r="42"
              stroke="#F7F5EF"
              strokeOpacity="0.6"
              strokeWidth="1.2"
              strokeDasharray="3 4"
              fill="none"
              animate={reduced ? undefined : { rotate: 360 }}
              transition={reduced ? undefined : { duration: 28, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '240px 108px' }}
            />
            {/* Protected homestead roof motif */}
            <path d="M208 114 L 240 86 L 272 114" stroke="#F7F5EF" strokeWidth="3" strokeLinecap="round" fill="none" />
            <rect x="218" y="114" width="44" height="26" rx="2" fill="#C79A52" opacity="0.88" />
          </>
        )}

        {scene === 'westlands-club' && (
          <>
            <rect width="480" height="220" fill="#11382D" />
            {/* Precision architectural grid */}
            <g stroke="#F7F5EF" strokeOpacity="0.1" strokeWidth="1">
              {[40, 80, 120, 160].map((y) => (
                <line key={y} x1="0" y1={y} x2="480" y2={y} />
              ))}
              {[96, 192, 288, 384].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="220" />
              ))}
            </g>
            {/* Structured portfolio bars */}
            <g>
              <rect x="92" y="132" width="44" height="68" rx="4" fill="#236450" />
              <rect x="156" y="102" width="44" height="98" rx="4" fill="#2D7B63" />
              <rect x="220" y="76" width="44" height="124" rx="4" fill="#C79A52" />
              <rect x="284" y="54" width="44" height="146" rx="4" fill="#F7F5EF" opacity="0.88" />
            </g>
            <motion.path
              d="M92 122 L 178 92 L 242 66 L 306 42 L 386 28"
              stroke="#C79A52"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
              animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
              transition={reduced ? undefined : { duration: 3, repeat: Infinity }}
            />
          </>
        )}

        {scene === 'kisumu-association' && (
          <>
            <rect width="480" height="220" fill="#154438" />
            {/* Lake Victoria horizon waves */}
            <path d="M0 148 Q 80 132 160 148 T 320 148 T 480 148 L 480 220 L 0 220 Z" fill="#0F3329" />
            <path d="M0 172 Q 95 158 190 172 T 380 172 T 480 172" stroke="#C79A52" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
            <path d="M0 192 Q 110 180 220 192 T 480 192" stroke="#F7F5EF" strokeOpacity="0.25" strokeWidth="1.2" fill="none" />
            {/* Charter seal & council arch */}
            <circle cx="240" cy="88" r="44" fill="#1B5545" stroke="#C79A52" strokeWidth="2" />
            <motion.circle
              cx="240"
              cy="88"
              r="30"
              stroke="#F7F5EF"
              strokeOpacity="0.7"
              strokeDasharray="4 4"
              fill="none"
              animate={reduced ? undefined : { scale: [0.97, 1.03, 0.97] }}
              transition={reduced ? undefined : { duration: 3.6, repeat: Infinity }}
              style={{ transformOrigin: '240px 88px' }}
            />
            <path d="M226 88 L 236 98 L 256 76" stroke="#C79A52" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        )}

        {scene === 'nakuru-agri' && (
          <>
            <rect width="480" height="220" fill="#1A4B3B" />
            {/* Rift Valley highlands & terraced farmland */}
            <path d="M0 128 Q 140 72 280 116 T 480 86 L 480 220 L 0 220 Z" fill="#133A2D" />
            <path d="M0 162 Q 150 118 300 152 T 480 132 L 480 220 L 0 220 Z" fill="#0E2B22" />
            {/* Cooperative greenhouse arches */}
            <g stroke="#F7F5EF" strokeOpacity="0.72" strokeWidth="2" fill="#236450" fillOpacity="0.55">
              <path d="M76 176 C 76 138, 148 138, 148 176 Z" />
              <path d="M168 176 C 168 138, 240 138, 240 176 Z" />
              <path d="M260 176 C 260 138, 332 138, 332 176 Z" />
            </g>
            {/* Golden sun / harvest cycle arcs */}
            <motion.circle
              cx="388"
              cy="56"
              r="22"
              fill="#C79A52"
              fillOpacity="0.88"
              animate={reduced ? undefined : { scale: [1, 1.08, 1] }}
              transition={reduced ? undefined : { duration: 4, repeat: Infinity }}
              style={{ transformOrigin: '388px 56px' }}
            />
            <circle cx="388" cy="56" r="36" stroke="#C79A52" strokeOpacity="0.4" strokeDasharray="3 4" fill="none" />
          </>
        )}
      </svg>
    </div>
  );
}
