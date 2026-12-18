import React, { useId } from 'react';

interface IconProps {
  className?: string;
}

export const WhatsAppIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5a9.5 9.5 0 0 0-8.23 14.23L2.5 21.5l4.9-1.24A9.5 9.5 0 1 0 12 2.5Z"
      fill="#25D366"
    />
    <path
      d="M9.45 8.45c-.2-.46-.41-.47-.6-.48h-.52c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.26s.97 2.62 1.11 2.8c.14.18 1.88 3.01 4.64 4.1 2.29.9 2.75.72 3.25.67.5-.05 1.6-.65 1.83-1.29.23-.64.23-1.18.16-1.29-.07-.11-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.17-1.34-.8-.71-1.35-1.6-1.5-1.87-.16-.27-.02-.41.12-.54.12-.12.27-.32.4-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.6-1.46-.83-2Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ShopierIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#4E3CF5" />
    <path
      d="M9.5 8.5V7.3a2.5 2.5 0 0 1 5 0v1.2"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M7 8.5h10l.8 9.2a1.3 1.3 0 0 1-1.3 1.4H7.5a1.3 1.3 0 0 1-1.3-1.4L7 8.5Z"
      fill="#FFFFFF"
      fillOpacity="0.18"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M14.1 11.7c-.28-.48-.88-.78-1.85-.78-1.1 0-1.78.48-1.78 1.2 0 .74.66 1.05 1.82 1.26 1.22.22 1.92.58 1.92 1.42 0 .84-.8 1.4-2 1.4-1.12 0-1.86-.38-2.26-1"
      stroke="#FFFFFF"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
);

export const DolapIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#00C454" />
    <path
      d="M12 8.2a1.85 1.85 0 1 0-1.85-1.85"
      stroke="#FFFFFF"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M12 8.2v1.9l6.75 4.45a1.25 1.25 0 0 1-.69 2.3H5.94a1.25 1.25 0 0 1-.69-2.3L12 10.1Z"
      stroke="#FFFFFF"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
  </svg>
);

export const GardropsIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#EE2B69" />
    <rect
      x="6"
      y="5.5"
      width="12"
      height="13"
      rx="1.8"
      stroke="#FFFFFF"
      strokeWidth="1.65"
    />
    <path d="M12 5.5v13" stroke="#FFFFFF" strokeWidth="1.5" />
    <path d="M9.8 11.2v1.8M14.2 11.2v1.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const InstagramIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="25%" stopColor="#FA7E1E" />
          <stop offset="55%" stopColor="#D62976" />
          <stop offset="80%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${gradId})`} />
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="3.7"
        stroke="#FFFFFF"
        strokeWidth="1.65"
      />
      <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.65" />
      <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
    </svg>
  );
};

export const TikTokIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#010101" />
    <path
      d="M13.1 6.3v7.7a2.6 2.6 0 1 1-1.9-2.5M13.1 6.3c.4 1.75 1.65 3.05 3.4 3.35"
      stroke="#25F4EE"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="translate(-0.55 -0.4)"
    />
    <path
      d="M13.1 6.3v7.7a2.6 2.6 0 1 1-1.9-2.5M13.1 6.3c.4 1.75 1.65 3.05 3.4 3.35"
      stroke="#FE2C55"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="translate(0.55 0.4)"
    />
    <path
      d="M13.1 6.3v7.7a2.6 2.6 0 1 1-1.9-2.5M13.1 6.3c.4 1.75 1.65 3.05 3.4 3.35"
      stroke="#FFFFFF"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FacebookIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#1877F2" />
    <path
      d="M13.6 21.8V14.4h2.45l.38-2.85H13.6V9.73c0-.83.23-1.4 1.42-1.4h1.51V5.78c-.26-.04-1.16-.11-2.21-.11-2.18 0-3.68 1.33-3.68 3.78v2.1H8.17v2.85h2.47v7.4c.45.07.91.1 1.36.1.54 0 1.08-.04 1.6-.1Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const YouTubeIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="4.8" width="20" height="14.4" rx="4.2" fill="#FF0000" />
    <path d="M10 8.9 15.6 12 10 15.1V8.9Z" fill="#FFFFFF" />
  </svg>
);

export const PinterestIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#E60023" />
    <path
      d="M9.75 19.3 11 14m0 0c-.28-.66-.38-1.56-.08-2.46.37-1.26 1.47-2.08 2.58-1.89 1.09.18 1.64 1.18 1.28 2.52-.36 1.45-1.36 2.44-2.36 2.26-.55-.1-1.08-.36-1.42-.43Zm-2.1-.6c-.74-.92-.92-2.28-.45-3.65.72-2 2.75-3.18 4.92-2.82 2.18.36 3.55 2.08 3.18 4.25-.36 2.18-1.92 3.63-3.83 3.45"
      stroke="#FFFFFF"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AndroidAppIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 14a6.5 6.5 0 0 1 13 0v3.2a1.3 1.3 0 0 1-1.3 1.3H6.8a1.3 1.3 0 0 1-1.3-1.3V14Z"
      fill="#3DDC84"
    />
    <path
      d="M8.2 5.4 9.9 8.1M15.8 5.4 14.1 8.1"
      stroke="#3DDC84"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle cx="9.6" cy="12.4" r="0.95" fill="#FFFFFF" />
    <circle cx="14.4" cy="12.4" r="0.95" fill="#FFFFFF" />
  </svg>
);
