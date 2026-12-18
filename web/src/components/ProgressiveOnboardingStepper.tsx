import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ONBOARDING_INTERESTS } from '../data/onboardingInterests';

interface ProgressiveOnboardingStepperProps {
  onComplete: () => void;
}

export function ProgressiveOnboardingStepper({
  onComplete,
}: ProgressiveOnboardingStepperProps) {
  const { state, progressiveOnboarding, saveProgressiveOnboarding, pushToast } = useApp();
  const sw = state.language === 'sw';

  const initialStep: 1 | 2 =
    progressiveOnboarding.step === 'profile' ? 2 : 1;

  const [step, setStep] = useState<1 | 2>(initialStep);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    progressiveOnboarding.interests,
  );
  const [phone, setPhone] = useState(progressiveOnboarding.phone);
  const [locale, setLocale] = useState<'en' | 'sw'>(state.language);
  const [discoverable, setDiscoverable] = useState(progressiveOnboarding.discoverable);
  const [saving, setSaving] = useState(false);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveInterests = async () => {
    setSaving(true);
    await saveProgressiveOnboarding({
      interests: selectedInterests,
      step: 'profile',
      completed: false,
    });
    setSaving(false);
    setStep(2);
  };

  const handleSkipAll = async () => {
    setSaving(true);
    await saveProgressiveOnboarding({
      interests: selectedInterests,
      step: step === 1 ? 'interests' : 'profile',
      completed: false,
    });
    setSaving(false);
    pushToast(
      'Onboarding Paused',
      'You can complete your interests and profile anytime from Profile & Privacy.',
      'info',
    );
    onComplete();
  };

  const handleFinishProfile = async () => {
    setSaving(true);
    await saveProgressiveOnboarding({
      interests: selectedInterests,
      phone: phone.trim(),
      locale,
      discoverable,
      step: 'completed',
      completed: true,
    });
    setSaving(false);
    pushToast(
      'Profile Setup Complete',
      'Your interests and preferences are saved.',
      'success',
    );
    onComplete();
  };

  return (
    <div className="space-y-5" data-testid="progressive-onboarding-stepper">
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-forest/10">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest">
            <Sparkles className="w-3.5 h-3.5 text-amber" />
            {step === 1 ? 'Step 1 of 2 · Interests' : 'Step 2 of 2 · Optional Profile'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSkipAll}
          disabled={saving}
          data-testid="onboarding-skip-btn"
          className="text-xs font-semibold text-forest-ink/65 hover:text-forest underline cursor-pointer"
        >
          Skip for now
        </button>
      </div>

      {step === 1 ? (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-forest-ink">
              What brings you to MyCircle?
            </h2>
            <p className="text-xs text-forest-ink/70 mt-1">
              Pick one or more areas so we can personalize circles and opportunities for you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ONBOARDING_INTERESTS.map((opt) => {
              const active = selectedInterests.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleInterest(opt.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-forest text-paper border-forest'
                      : 'bg-ivory border-forest/15 text-forest-ink hover:border-forest/40'
                  }`}
                >
                  <span>{sw ? opt.swLabel : opt.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-amber shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-[11px] text-forest-ink/60">
              {selectedInterests.length} selected
            </span>
            <button
              type="button"
              onClick={handleSaveInterests}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-50"
            >
              Save &amp; Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-forest-ink">
              Optional profile details
            </h2>
            <p className="text-xs text-forest-ink/70 mt-1">
              Add these now or skip — you can update everything later in Profile &amp; Privacy.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-forest-ink mb-1">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 7XX XXX XXX"
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-forest/15 text-sm focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-ink mb-1">
                Preferred Language
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['en', 'sw'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLocale(lang)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                      locale === lang
                        ? 'bg-forest text-amber border-forest'
                        : 'bg-ivory border-forest/15 text-forest-ink'
                    }`}
                  >
                    {lang === 'en' ? 'English (EN)' : 'Kiswahili (SW)'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-ivory border border-forest/15 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={discoverable}
                onChange={(e) => setDiscoverable(e.target.checked)}
                className="mt-0.5 accent-forest cursor-pointer"
              />
              <span className="text-forest-ink/80">
                Allow verified circle officers to discover my profile for invitations (off by default).
              </span>
            </label>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-bold text-forest-ink/70 hover:text-forest cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleFinishProfile}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest text-paper text-xs font-bold hover:bg-forest-deep transition-colors cursor-pointer disabled:opacity-50"
            >
              Finish Setup
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
