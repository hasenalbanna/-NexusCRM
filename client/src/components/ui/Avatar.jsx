import { getInitials } from '../../utils/helpers';

export default function Avatar({ name, color, size = 'md' }) {
  const sizes = {
    xs: 'w-6 h-6 text-[9px]',
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
  };
  return (
    <div
      className={`${sizes[size]} rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0`}
      style={{ backgroundColor: color || '#1D1D1F' }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}
