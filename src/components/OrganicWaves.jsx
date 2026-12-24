import React from 'react';

export default function OrganicWaves() {
  return (
    <svg
      className="hero-waves"
      viewBox="0 0 600 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="510" cy="40" r="140" fill="none" stroke="#FFFFFF" strokeWidth="26" strokeOpacity="0.32" />
      <circle cx="510" cy="40" r="220" fill="none" stroke="#FFFFFF" strokeWidth="20" strokeOpacity="0.22" />
      <path
        d="M -40 190 Q 110 110 260 175 T 640 140"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="34"
        strokeOpacity="0.22"
        strokeLinecap="round"
      />
      <circle cx="70" cy="20" r="95" fill="#FFFFFF" fillOpacity="0.16" />
    </svg>
  );
}
