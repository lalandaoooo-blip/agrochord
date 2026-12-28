export function formatNairaCompact(amountKobo: number): string {
  const naira = amountKobo / 100;
  const absNaira = Math.abs(naira);
  const sign = naira < 0 ? '-' : '';
  if (absNaira >= 1_000_000_000) {
    return `${sign}₦${(absNaira / 1_000_000_000).toFixed(1)}B`;
  }
  if (absNaira >= 1_000_000) {
    return `${sign}₦${(absNaira / 1_000_000).toFixed(1)}M`;
  }
  if (absNaira >= 1_000) {
    return `${sign}₦${Math.round(absNaira / 1_000).toLocaleString('en-NG')}k`;
  }
  return `${sign}₦${Math.round(absNaira).toLocaleString('en-NG')}`;
}

export function formatNairaFull(amountKobo: number): string {
  const naira = Math.round(amountKobo / 100);
  return `₦${naira.toLocaleString('en-NG')}`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) {
    return 'Just now';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays}d ago`;
  }
  return new Date(isoDate).toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getStatusBadgeVariant(
  status: string,
): 'gold' | 'green' | 'red' | 'muted' {
  if (
    status === 'REQUESTED' ||
    status === 'PENDING' ||
    status === 'LISTED_FOR_SALE'
  ) {
    return 'gold';
  }
  if (
    status === 'READY' ||
    status === 'COMPLETED' ||
    status === 'MATURED' ||
    status === 'VERIFIED' ||
    status === 'DELIVERED' ||
    status === 'SUCCESSFUL'
  ) {
    return 'green';
  }
  if (
    status === 'REJECTED' ||
    status === 'CANCELLED' ||
    status === 'FAILED' ||
    status === 'REVERSED'
  ) {
    return 'red';
  }
  return 'muted';
}

export function buildUserInitials(fullName: string): string {
  const words = fullName
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  if (words.length === 0) {
    return 'AG';
  }
  const first = words[0]?.charAt(0) ?? '';
  const second =
    words.length > 1
      ? words[words.length - 1]?.charAt(0) ?? ''
      : words[0]?.charAt(1) ?? '';
  return `${first}${second}`.toUpperCase();
}
