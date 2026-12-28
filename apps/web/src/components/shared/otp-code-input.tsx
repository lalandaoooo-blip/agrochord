import { useRef } from 'react';

interface OtpCodeInputProps {
  value: string;
  onChangeValue: (nextValue: string) => void;
  errorMessage?: string;
}

const DIGIT_SLOTS = [0, 1, 2, 3, 4, 5] as const;

export function OtpCodeInput({
  value,
  onChangeValue,
  errorMessage,
}: OtpCodeInputProps) {
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 6);
    onChangeValue(digitsOnly);
  };

  return (
    <div className="otp-input-wrap">
      <div
        className="otp-boxes-row"
        role="group"
        aria-label="6-digit verification code"
        onClick={() => hiddenInputRef.current?.focus()}
      >
        {DIGIT_SLOTS.map((slotIndex) => {
          const digitChar = value[slotIndex] ?? '';
          const isCurrent =
            slotIndex === value.length ||
            (value.length === 6 && slotIndex === 5);
          return (
            <div
              key={slotIndex}
              className={`otp-digit-box tabular-nums ${isCurrent ? 'otp-digit-box-active' : ''} ${errorMessage ? 'otp-digit-box-error' : ''}`}
            >
              {digitChar}
            </div>
          );
        })}
      </div>

      <input
        ref={hiddenInputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={value}
        onChange={(changeEvent) => handleChange(changeEvent.target.value)}
        className="otp-hidden-input"
        aria-label="Enter 6-digit verification code"
      />

      {errorMessage ? <p className="field-error-text">{errorMessage}</p> : null}
    </div>
  );
}
