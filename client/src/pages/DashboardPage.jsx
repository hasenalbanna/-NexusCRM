import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../api/client';
import { formatCurrency, formatRelativeTime, STATUS_CONFIG } from '../utils/helpers';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area, Legend
} from 'recharts';
import { Users, TrendingUp, Trophy, DollarSign, Target, Activity, ArrowUpRight, Percent } from 'lucide-react';
import Avatar from '../components/ui/Avatar';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-lg">
        {label && <p className="text-xs text-gray-400 mb-1.5 font-medium">{label}</p>}
        {payload.map((entry, i) => (
          <p key={i} className="text-sm font-semibold text-gray-900">
            {entry.name}: {typeof entry.value === 'number' && entry.value > 999
              ? formatCurrency(entry.value) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function StatCard({ label, value, icon: Icon, accent, sub, trend }) {
  return (
    <div className="card p-5 animate-slide-up">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: accent + '15' }}>
          <Icon size={18} style={{ color: accent }} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-green-50 text-green-700 rounded-full">
            <ArrowUpRight size={11} />
            {trend}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 tracking-tight mb-1">{value}</div>
      <div className="text-sm text-gray-500 font-medium">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

const PIE_COLORS = ['#0071E3', '#34C759', '#FF9F0A', '#FF3B30', '#5856D6', '#32ADE6'];

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => getDashboard().then(r => r.data),
  });

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card p-5 h-28 animate-pulse">
              <div className="h-10 w-10 rounded-2xl bg-gray-100 mb-4" />
              <div className="h-6 bg-gray-100 rounded-lg w-24 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { totals, statusCounts, sourceCounts, salesperformance, leadsOverTime, recentActivity } = data || {};

  const statCards = [
    { label: 'Total Leads', value: totals?.total || 0, icon: Users, accent: '#0071E3' },
    { label: 'New Leads', value: totals?.new || 0, icon: Target, accent: '#32ADE6' },
    { label: 'Qualified', value: totals?.qualified || 0, icon: Activity, accent: '#5856D6' },
    { label: 'Won Deals', value: totals?.won || 0, icon: Trophy, accent: '#34C759', trend: totals?.win_rate },
    { label: 'Pipeline Value', value: formatCurrency(totals?.total_pipeline_value), icon: DollarSign, accent: '#0071E3' },
    { label: 'Revenue Won', value: formatCurrency(totals?.won_value), icon: TrendingUp, accent: '#34C759' },
    { label: 'Avg Deal Size', value: formatCurrency(totals?.avg_deal_value), icon: DollarSign, accent: '#FF9F0A' },
    { label: 'Win Rate', value: `${totals?.win_rate || 0}%`, icon: Percent, accent: '#5856D6' },
  ];

  return (
    <div className="page-container">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Sales overview and team performance</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => <StatCard key={i} {...card} />)}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pipeline by Status */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Pipeline by Status</h3>
          <p className="text-xs text-gray-400 mb-5">Current distribution of leads</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={statusCounts} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="status" tick={{ fill: '#9CA3AF', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 11, fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F9FAFB' }} />
              <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]}>
                {statusCounts?.map((entry, index) => (
                  <Cell key={index} fill={STATUS_CONFIG[entry.status]?.hex || '#0071E3'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lead Sources */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Lead Sources</h3>
          <p className="text-xs text-gray-400 mb-5">Where leads come from</p>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={sourceCounts} dataKey="count" nameKey="lead_source"
                cx="50%" cy="45%" outerRadius={75} innerRadius={45} paddingAngle={3}>
                {sourceCounts?.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(v) => <span style={{ color: '#6B7280', fontSize: '11px', fontFamily: 'Inter' }}>{v}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Lead trend */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Lead Activity</h3>
          <p className="text-xs text-gray-400 mb-5">New leads over the last 30 days</p>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={leadsOverTime} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0071E3" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#0071E3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#9CA3AF', fontSize: 10 }}
                tickFormatter={v => v?.slice(5)} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" name="Leads" stroke="#0071E3"
                fill="url(#blueGrad)" strokeWidth={2.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Team performance */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Team Performance</h3>
          <p className="text-xs text-gray-400 mb-5">Wins and pipeline by salesperson</p>
          <div className="space-y-4 overflow-y-auto max-h-[170px]">
            {salesperformance?.filter(s => s.total_leads > 0).map((sp, i) => (
              <div key={i} className="flex items-center gap-3">
                <Avatar name={sp.name} color={sp.avatar_color} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-gray-900 truncate">{sp.name}</span>
                    <span className="text-xs font-semibold text-green-600 ml-2">
                      {formatCurrency(sp.won_value)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (sp.won_leads / Math.max(sp.total_leads, 1)) * 100)}%`,
                        background: 'linear-gradient(to right, #0071E3, #34C759)',
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">{sp.won_leads}/{sp.total_leads} deals won</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">Recent Activity</h3>
        <p className="text-xs text-gray-400 mb-5">Latest updates across all leads</p>
        <div className="space-y-4">
          {recentActivity?.slice(0, 8).map((act, i) => (
            <div key={i} className="flex items-start gap-3">
              <Avatar name={act.user_name || 'System'} color={act.user_color} size="xs" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">{act.user_name || 'System'}</span>
                  {' · '}
                  <span className="text-blue-600">{act.action}</span>
                  {act.lead_name && <> on <span className="font-medium text-gray-800">{act.lead_name}</span></>}
                </p>
                {act.details && <p className="text-xs text-gray-400 mt-0.5">{act.details}</p>}
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">{formatRelativeTime(act.created_at)}</span>
            </div>
          ))}
          {!recentActivity?.length && (
            <p className="text-gray-400 text-sm text-center py-4">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}
