interface AgrochordLogoProps {
  size?: number;
  showVein?: boolean;
}

export function AgrochordLogo({
  size = 34,
  showVein = true,
}: AgrochordLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <circle cx={44} cy={44} r={42} fill="#F5B731" />
      <path
        d="M 26 58 C 26 40 38 28 62 26 C 62 46 52 58 32 58 Z"
        fill="#0F3B26"
      />
      {showVein ? (
        <path
          d="M 26 62 C 34 48 44 40 56 34"
          fill="none"
          stroke="#F5B731"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  );
}
