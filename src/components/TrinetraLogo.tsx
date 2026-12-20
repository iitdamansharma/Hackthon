import React from 'react';

export function TrinetraLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeOpacity="0.65"
      />
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke="#F59E0B"
        strokeWidth="1"
        strokeDasharray="3 3"
        strokeOpacity="0.35"
      />
      {/* Vertical third-eye almond */}
      <ellipse
        cx="32"
        cy="32"
        rx="11"
        ry="20"
        stroke="#F59E0B"
        strokeWidth="2.5"
        fill="#0B1120"
      />
      {/* Glowing iris */}
      <ellipse cx="32" cy="32" rx="6.5" ry="9" fill="#F59E0B" />
      <ellipse cx="32" cy="32" rx="2.5" ry="4.5" fill="#050914" />
    </svg>
  );
}
