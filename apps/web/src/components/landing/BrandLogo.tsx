import React from "react";

interface BrandLogoProps {
  size?: number;
}

export function BrandLogo({ size = 24 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="11"
        y="2"
        width="6"
        height="6"
        rx="1.2"
        transform="rotate(45 14 5)"
        fill="#F97316"
      />
      <rect
        x="2"
        y="11"
        width="6"
        height="6"
        rx="1.2"
        transform="rotate(45 5 14)"
        fill="#F97316"
      />
      <rect
        x="20"
        y="11"
        width="6"
        height="6"
        rx="1.2"
        transform="rotate(45 23 14)"
        fill="#F97316"
      />
      <rect
        x="11"
        y="20"
        width="6"
        height="6"
        rx="1.2"
        transform="rotate(45 14 23)"
        fill="#111111"
      />
    </svg>
  );
}
