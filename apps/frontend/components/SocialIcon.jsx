export default function SocialIcon({ network }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {network === "facebook" ? (
        <path fill="currentColor" d="M15.12 5H18V1h-3.4C10.48 1 9 3.47 9 6.4V10H6v4h3v9h4v-9h3.3l.7-4H13V6.8C13 5.65 13.32 5 15.12 5Z" />
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
        </g>
      )}
    </svg>
  );
}
