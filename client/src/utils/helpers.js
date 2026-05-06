// Status configuration — Apple-style muted tones
export const STATUS_CONFIG = {
  'New': {
    label: 'New',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-100',
    dot: 'bg-blue-400',
    hex: '#29B6F6',
    badgeStyle: { background: '#E1F5FE', color: '#0277BD' },
  },
  'Contacted': {
    label: 'Contacted',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-100',
    dot: 'bg-amber-400',
    hex: '#FFC107',
    badgeStyle: { background: '#FFF8E1', color: '#F57F17' },
  },
  'Qualified': {
    label: 'Qualified',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-100',
    dot: 'bg-purple-400',
    hex: '#7E57C2',
    badgeStyle: { background: '#EDE7F6', color: '#4527A0' },
  },
  'Proposal Sent': {
    label: 'Proposal Sent',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-100',
    dot: 'bg-orange-400',
    hex: '#FF7043',
    badgeStyle: { background: '#FFF3E0', color: '#E65100' },
  },
  'Won': {
    label: 'Won',
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-100',
    dot: 'bg-green-400',
    hex: '#66BB6A',
    badgeStyle: { background: '#E8F5E9', color: '#2E7D32' },
  },
  'Lost': {
    label: 'Lost',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-100',
    dot: 'bg-red-400',
    hex: '#EF5350',
    badgeStyle: { background: '#FFEBEE', color: '#C62828' },
  },
};

export const LEAD_SOURCES = ['Website', 'LinkedIn', 'Referral', 'Cold Email', 'Event', 'Social Media', 'Other'];
export const STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];

export function formatCurrency(value) {
  if (!value && value !== 0) return '$0';
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${Number(value).toLocaleString()}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}

export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function getScoreColor(score) {
  if (score >= 80) return { text: '#2E7D32', bg: '#E8F5E9' };
  if (score >= 60) return { text: '#F57F17', bg: '#FFF8E1' };
  if (score >= 40) return { text: '#E65100', bg: '#FFF3E0' };
  return { text: '#C62828', bg: '#FFEBEE' };
}

export function exportToCSV(leads, filename = 'leads.csv') {
  const headers = ['Name', 'Company', 'Email', 'Phone', 'Source', 'Status', 'Deal Value', 'Assigned To', 'Created'];
  const rows = leads.map(l => [
    l.lead_name, l.company_name, l.email || '', l.phone || '',
    l.lead_source, l.status, l.deal_value, l.assigned_name || '', l.created_at,
  ]);
  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
