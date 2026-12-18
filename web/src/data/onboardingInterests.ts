export interface OnboardingInterestOption {
  id: string;
  label: string;
  swLabel: string;
  keywords: string[];
}

export const ONBOARDING_INTERESTS: OnboardingInterestOption[] = [
  {
    id: 'chama-savings',
    label: 'Chama & Savings',
    swLabel: 'Chama na Akiba',
    keywords: ['chama', 'savings', 'table banking', 'contribution', 'merry', 'sacco'],
  },
  {
    id: 'investment-equity',
    label: 'Investment & Equity',
    swLabel: 'Uwekezaji na Hisa',
    keywords: ['investment', 'equity', 'capital', 'fund', 'treasury', 'stock', 'dividend'],
  },
  {
    id: 'welfare-support',
    label: 'Welfare & Support',
    swLabel: 'Ustawi na Msaada',
    keywords: ['welfare', 'medical', 'bereavement', 'emergency', 'support', 'benevolent'],
  },
  {
    id: 'agribusiness-coops',
    label: 'Agribusiness & Cooperatives',
    swLabel: 'Kilimo Biashara',
    keywords: ['agri', 'farm', 'cooperative', 'dairy', 'harvest', 'supply'],
  },
  {
    id: 'tech-founders',
    label: 'Tech & Founders',
    swLabel: 'Teknolojia na Waanzilishi',
    keywords: ['tech', 'founder', 'startup', 'software', 'digital', 'product', 'engineer'],
  },
  {
    id: 'mentorship-skills',
    label: 'Mentorship & Skills',
    swLabel: 'Ushauri na Ujuzi',
    keywords: ['mentor', 'skill', 'career', 'training', 'workshop', 'coaching'],
  },
  {
    id: 'real-estate-land',
    label: 'Real Estate & Land',
    swLabel: 'Ardhi na Majengo',
    keywords: ['land', 'plot', 'real estate', 'property', 'housing', 'builders', 'construction'],
  },
  {
    id: 'community-projects',
    label: 'Community Projects',
    swLabel: 'Miradi ya Jamii',
    keywords: ['community', 'project', 'civic', 'solar', 'water', 'education', 'school'],
  },
];

export function scoreByInterests(searchableText: string, selectedInterestIds: string[]): number {
  if (!selectedInterestIds.length) return 0;
  const hay = searchableText.toLowerCase();
  let score = 0;
  for (const id of selectedInterestIds) {
    const opt = ONBOARDING_INTERESTS.find((o) => o.id === id);
    if (!opt) continue;
    if (opt.keywords.some((kw) => hay.includes(kw))) {
      score += 1;
    }
  }
  return score;
}
