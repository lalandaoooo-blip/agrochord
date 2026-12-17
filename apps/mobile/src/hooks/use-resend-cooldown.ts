import { useCallback, useEffect, useState } from 'react';

export function useResendCooldown(initialSeconds = 60) {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);

  useEffect(() => {
    if (secondsRemaining <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((previous) => (previous > 1 ? previous - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [secondsRemaining]);

  const restartCooldown = useCallback(
    (seconds = initialSeconds) => {
      setSecondsRemaining(seconds);
    },
    [initialSeconds],
  );

  const formattedCountdown = `00:${String(secondsRemaining).padStart(2, '0')}`;

  return {
    secondsRemaining,
    canResend: secondsRemaining === 0,
    formattedCountdown,
    restartCooldown,
  };
}
