export function maskEmail(email: string): string {
  const [name, domain] = String(email).split('@');
  if (!domain) return '***';
  return `${name.slice(0, 2)}***@${domain}`;
}

export function formatEmailSubject(title: string): string {
  return `[Sarthak Events] ${title}`;
}
