const GUEST_KEY = 'sign_galaxy_guest_progress';

export interface GuestProgress {
  onboarding: Record<string, string>;
  firstLessonCompleted: boolean;
  xpEarned: number;
}

export function loadGuestProgress(): GuestProgress {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) {
      return { onboarding: {}, firstLessonCompleted: false, xpEarned: 0 };
    }
    return JSON.parse(raw) as GuestProgress;
  } catch {
    return { onboarding: {}, firstLessonCompleted: false, xpEarned: 0 };
  }
}

export function saveGuestProgress(update: Partial<GuestProgress>): GuestProgress {
  const current = loadGuestProgress();
  const next: GuestProgress = {
    ...current,
    ...update,
    onboarding: {
      ...current.onboarding,
      ...(update.onboarding ?? {}),
    },
  };
  localStorage.setItem(GUEST_KEY, JSON.stringify(next));
  return next;
}
