import { useId } from 'react';

import './eclipse-icon.css';

export function EclipseIcon() {
  const maskId = useId();

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" />
          <circle className="eclipse-shadow" cx="16" cy="8" r="8" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <circle className="eclipse-disc" cx="12" cy="12" r="9" />
      </g>
      <path
        className="eclipse-rays"
        d="M12 1.5V4 M12 20v2.5 M1.5 12H4 M20 12h2.5 M4.6 4.6l1.75 1.75 M17.65 17.65l1.75 1.75 M4.6 19.4l1.75-1.75 M17.65 6.35l1.75-1.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
