import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Edit2, MessageSquare, Send,
  Building2, Mail, Phone, Globe, Calendar, Clock, DollarSign, User,
  Activity, ChevronDown
} from 'lucide-react';
import { getLead, addNote, updateLead } from '../api/client';
import { formatCurrency, formatDate, formatRelativeTime, STATUSES } from '../utils/helpers';
import StatusBadge from '../components/ui/StatusBadge';
import Avatar from '../components/ui/Avatar';
import LeadScore from '../components/ui/LeadScore';
import LeadFormModal from '../components/leads/LeadFormModal';

function NoteCard({ note }) {
  return (
    <div className="flex gap-3 animate-slide-up">
      <Avatar name={note.author_name || 'System'} color={note.author_color} size="sm" />
      <div className="flex-1 bg-gray-50 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-800">{note.author_name || 'System'}</span>
          <span className="text-xs text-gray-400">{formatRelativeTime(note.created_at)}</span>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{note.content}</p>
      </div>
    </div>
  );
}

function ActivityItem({ item }) {
  const colors = {
    'Lead Created': 'text-green-600',
    'Status Changed': 'text-blue-600',
    'Note Added': 'text-purple-600',
  };
  return (
    <div className="flex gap-3 items-start">
      <div className="w-5 h-5 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
      </div>
      <div className="flex-1 min-w-0 pb-3 border-b border-gray-100 last:border-0">
        <p className="text-sm text-gray-700">
          <span className={`font-semibold ${colors[item.action] || 'text-blue-600'}`}>{item.action}</span>
          {item.user_name && <> by <span className="text-gray-800 font-medium">{item.user_name}</span></>}
        </p>
        {item.details && <p className="text-xs text-gray-400 mt-0.5">{item.details}</p>}
        <p className="text-[10px] text-gray-300 mt-1">{formatRelativeTime(item.created_at)}</p>
      </div>
    </div>
  );
}

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showEdit, setShowEdit] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [activeTab, setActiveTab] = useState('notes');

  const { data, isLoading } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => getLead(id).then(r => r.data),
  });

  const noteMutation = useMutation({
    mutationFn: (content) => addNote(id, { content }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lead', id] });
      setNewNote('');
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status) => updateLead(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lead', id] }),
  });

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    noteMutation.mutate(newNote.trim());
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded-xl w-48" />
          <div className="grid grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data?.lead) {
    return (
      <div className="page-container text-center py-16">
        <p className="text-gray-500">Lead not found.</p>
        <button onClick={() => navigate('/leads')} className="btn-secondary mt-4 mx-auto">← Back to Leads</button>
      </div>
    );
  }

  const { lead, notes, activity } = data;

  const infoItems = [
    { icon: Building2, label: 'Company', value: lead.company_name },
    { icon: Mail, label: 'Email', value: lead.email, href: lead.email ? `mailto:${lead.email}` : null },
    { icon: Phone, label: 'Phone', value: lead.phone, href: lead.phone ? `tel:${lead.phone}` : null },
    { icon: Globe, label: 'Lead Source', value: lead.lead_source },
    { icon: DollarSign, label: 'Deal Value', value: formatCurrency(lead.deal_value) },
    { icon: User, label: 'Assigned To', value: lead.assigned_name || 'Unassigned' },
    { icon: Calendar, label: 'Created', value: formatDate(lead.created_at) },
    { icon: Clock, label: 'Last Updated', value: formatRelativeTime(lead.updated_at) },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-ghost text-gray-500 -ml-1"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline text-sm">Back</span>
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{lead.lead_name}</h1>
              <StatusBadge status={lead.status} size="md" />
            </div>
            <p className="text-gray-500 text-sm mt-1 font-medium">{lead.company_name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status update */}
          <div className="relative">
            <select
              className="input-field text-sm !py-2 pr-8 max-w-[180px] cursor-pointer font-medium"
              value={lead.status}
              onChange={(e) => statusMutation.mutate(e.target.value)}
            >
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <button id="edit-lead-btn" onClick={() => setShowEdit(true)} className="btn-secondary text-sm">
            <Edit2 size={14} />
            Edit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Lead Info */}
        <div className="space-y-4">
          {/* Deal value + score card */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Deal Value</p>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">
                  {formatCurrency(lead.deal_value)}
                </p>
              </div>
              <div className="text-center">
                <LeadScore score={lead.lead_score} />
                <p className="text-[10px] text-gray-400 mt-1 font-medium">Score</p>
              </div>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${lead.lead_score || 0}%`,
                  background: 'linear-gradient(to right, #0071E3, #34C759)',
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-2">{lead.lead_score || 0}/100 lead score</p>
          </div>

          {/* Info fields */}
          <div className="card p-5 space-y-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Lead Details</p>
            {infoItems.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={12} className="text-gray-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors truncate block" onClick={(e) => e.stopPropagation()}>
                      {value || '—'}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-gray-800 truncate">{value || '—'}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Notes + Activity */}
        <div className="lg:col-span-2 space-y-4">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-fit">
            {[
              { id: 'notes', label: 'Notes', icon: MessageSquare, count: notes?.length },
              { id: 'activity', label: 'Activity', icon: Activity, count: activity?.length },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === tab.id ? 'bg-blue-50 text-blue-600' : 'bg-gray-200 text-gray-500'
                }`}>
                  {tab.count || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Notes tab */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              {/* Compose note */}
              <div className="card p-5">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Add Note</p>
                <form onSubmit={handleAddNote} className="space-y-3">
                  <textarea
                    id="note-input"
                    className="input-field resize-none"
                    rows={3}
                    placeholder="Write about a call, email, or meeting..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAddNote(e);
                    }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">⌘+Enter to submit</span>
                    <button
                      id="add-note-btn"
                      type="submit"
                      disabled={!newNote.trim() || noteMutation.isPending}
                      className="btn-blue text-sm"
                    >
                      {noteMutation.isPending
                        ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        : <Send size={13} />}
                      Add Note
                    </button>
                  </div>
                </form>
              </div>

              {/* Notes list */}
              {notes?.length === 0 ? (
                <div className="card p-10 text-center">
                  <MessageSquare size={24} className="mx-auto mb-3 text-gray-300" />
                  <p className="text-sm text-gray-400 font-medium">No notes yet</p>
                  <p className="text-xs text-gray-300 mt-1">Add a note above to start tracking conversations</p>
                </div>
              ) : (
                <div className="card p-5 space-y-4">
                  {notes?.map(note => <NoteCard key={note.id} note={note} />)}
                </div>
              )}
            </div>
          )}

          {/* Activity tab */}
          {activeTab === 'activity' && (
            <div className="card p-5 space-y-0">
              {activity?.length === 0
                ? <p className="text-gray-400 text-sm text-center py-6">No activity logged yet.</p>
                : activity?.map((item, i) => <ActivityItem key={i} item={item} />)
              }
            </div>
          )}
        </div>
      </div>

      {showEdit && <LeadFormModal lead={lead} onClose={() => setShowEdit(false)} />}
    </div>
  );
}
