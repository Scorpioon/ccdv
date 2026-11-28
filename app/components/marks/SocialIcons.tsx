/* G7: the footer's Instagram and LinkedIn links. 20px line icons drawn in
   currentColor, each inside a 44px link (the size is set in global.css,
   `.footer__social`). The destinations are not set yet: both links are
   href="#" and carry a TODO URL marker. */
export function SocialIcons({ className }: { className?: string }) {
  return (
    <div className={className}>
      {/* TODO URL: Instagram account */}
      <a href="#" aria-label="Instagram">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.7" fill="currentColor" stroke="none" />
        </svg>
      </a>
      {/* TODO URL: LinkedIn page */}
      <a href="#" aria-label="LinkedIn">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M8 10.5V16.5" />
          <circle cx="8" cy="7.8" r="0.7" fill="currentColor" stroke="none" />
          <path d="M12 16.5V13.2C12 11.8 13 10.5 14.5 10.5C15.9 10.5 16.5 11.5 16.5 13V16.5" />
        </svg>
      </a>
    </div>
  );
}
