"use client";

import { useEffect, useState } from "react";

export type CampaignCountdown = {
  hours: number;
  minutes: number;
  seconds: number;
};

const ZERO_COUNTDOWN: CampaignCountdown = { hours: 0, minutes: 0, seconds: 0 };

/**
 * Client-only campaign countdown. Resolves the end timestamp after mount so
 * SSR and hydration never disagree on ticking digits (sessionStorage + Date.now).
 */
export function useLiveCampaignCountdown(resolveEnd: () => number): CampaignCountdown {
  const [countdown, setCountdown] = useState<CampaignCountdown>(ZERO_COUNTDOWN);

  useEffect(() => {
    const end = resolveEnd();
    const tick = () => {
      const remain = Math.max(0, end - Date.now());
      const totalSec = Math.floor(remain / 1000);
      setCountdown({
        hours: Math.floor(totalSec / 3600),
        minutes: Math.floor((totalSec % 3600) / 60),
        seconds: totalSec % 60,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [resolveEnd]);

  return countdown;
}
