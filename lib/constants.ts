export const SITE_NAME = 'LabLoss';
export const SITE_DESCRIPTION = 'No signals. Only evidence. 시그널 없이, 근거만 기록하는 투자 리서치 로그.';
export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const NAV_LINKS = [
  { key: 'feed', href: '/feed' },
  { key: 'strategies', href: '/strategies' },
  { key: 'assets', href: '/assets' },
  { key: 'blog', href: '/blog' },
  { key: 'pricing', href: '/pricing' },
];

export const PROTECTED_PATHS = ['/dashboard', '/create', '/settings', '/analytics'];
export const ADMIN_PATHS = ['/admin'];

/** Free tier: max private logs. Pro = unlimited. */
export const FREE_PRIVATE_LOG_LIMIT = 5;
