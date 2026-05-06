import { getScoreColor } from '../../utils/helpers';

export default function LeadScore({ score }) {
  const colors = getScoreColor(score || 0);
  const circumference = 2 * Math.PI * 14;
  const progress = ((score || 0) / 100) * circumference;

  return (
    <div className="relative w-9 h-9 flex items-center justify-center" title={`Score: ${score}`}>
      <svg className="w-9 h-9 -rotate-90" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="14" fill="none" stroke="#E5E7EB" strokeWidth="2.5" />
        <circle
          cx="16" cy="16" r="14" fill="none" strokeWidth="2.5"
          stroke={colors.text}
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.5s ease' }}
        />
      </svg>
      <span className="absolute text-[9px] font-bold" style={{ color: colors.text }}>{score}</span>
    </div>
  );
}
