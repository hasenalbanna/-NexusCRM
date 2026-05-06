import { STATUS_CONFIG } from '../../utils/helpers';

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['New'];
  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <span
      className={`status-badge ${sizeClass}`}
      style={config.badgeStyle}
    >
      <span
        className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: config.hex }}
      />
      {config.label}
    </span>
  );
}
