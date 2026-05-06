import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { getLeads, updateLead } from '../api/client';
import { formatCurrency, STATUS_CONFIG, STATUSES } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import LeadScore from '../components/ui/LeadScore';
import LeadFormModal from '../components/leads/LeadFormModal';
import { Plus, DollarSign } from 'lucide-react';

function LeadCard({ lead, onDragStart }) {
  const navigate = useNavigate();
  return (
    <div
      id={`lead-card-${lead.id}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('leadId', lead.id);
        e.dataTransfer.setData('fromStatus', lead.status);
        onDragStart(e, lead);
      }}
      onClick={() => navigate(`/leads/${lead.id}`)}
      className="card-hover p-4 cursor-pointer group animate-slide-up"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
            {lead.lead_name}
          </p>
          <p className="text-xs text-gray-400 truncate mt-0.5">{lead.company_name}</p>
        </div>
        <LeadScore score={lead.lead_score} />
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1 text-sm font-bold text-gray-900">
          {formatCurrency(lead.deal_value)}
        </div>
        {lead.assigned_name && (
          <div className="flex items-center gap-1.5">
            <Avatar name={lead.assigned_name} color={lead.assigned_color} size="xs" />
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span className="text-[10px] px-2 py-0.5 bg-gray-100 rounded-full text-gray-500 font-medium">
          {lead.lead_source}
        </span>
        {lead.notes_count > 0 && (
          <span className="text-[10px] text-gray-400">{lead.notes_count} notes</span>
        )}
      </div>
    </div>
  );
}

function Column({ status, leads, onDrop, onDragOver, totalValue }) {
  const config = STATUS_CONFIG[status];
  const [showForm, setShowForm] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div
      className={`flex flex-col rounded-2xl min-w-[270px] max-w-[300px] flex-shrink-0 h-full border transition-all ${
        isDragOver ? 'border-blue-300 bg-blue-50/50' : 'bg-gray-100/60 border-transparent'
      }`}
      onDrop={(e) => { setIsDragOver(false); onDrop(e, status); }}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
    >
      {/* Column header */}
      <div className="px-4 pt-4 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: config.hex }}
            />
            <span className="text-sm font-semibold text-gray-800">{status}</span>
          </div>
          <span className="text-xs font-semibold text-gray-400 bg-white px-2 py-0.5 rounded-full">
            {leads.length}
          </span>
        </div>
        <p className="text-xs text-gray-400 font-medium pl-4">{formatCurrency(totalValue)}</p>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2.5 min-h-[80px]">
        {leads.map(lead => (
          <LeadCard key={lead.id} lead={lead} onDragStart={(e) => {}} />
        ))}
        {leads.length === 0 && !isDragOver && (
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center">
            <p className="text-xs text-gray-400">Drop cards here</p>
          </div>
        )}
      </div>

      {/* Add button */}
      <div className="px-3 pb-3 flex-shrink-0">
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-gray-500 hover:text-gray-800 hover:bg-white rounded-xl transition-all font-medium"
        >
          <Plus size={12} />
          Add lead
        </button>
      </div>

      {showForm && (
        <LeadFormModal
          lead={{ status }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

export default function KanbanPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['leads', { kanban: true }],
    queryFn: () => getLeads({ limit: 200 }).then(r => r.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateLead(id, { status }),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['leads'] });
      const prev = qc.getQueryData(['leads', { kanban: true }]);
      qc.setQueryData(['leads', { kanban: true }], (old) => ({
        ...old,
        leads: old?.leads?.map(l => l.id === id ? { ...l, status } : l) || [],
      }));
      return { prev };
    },
    onError: (err, vars, ctx) => qc.setQueryData(['leads', { kanban: true }], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });

  const leads = data?.leads || [];

  const columnData = STATUSES.map(status => {
    const col = leads.filter(l => l.status === status);
    return { status, leads: col, totalValue: col.reduce((s, l) => s + (l.deal_value || 0), 0) };
  });

  const onDrop = (e, targetStatus) => {
    const leadId = parseInt(e.dataTransfer.getData('leadId'));
    const fromStatus = e.dataTransfer.getData('fromStatus');
    if (leadId && fromStatus !== targetStatus) {
      statusMutation.mutate({ id: leadId, status: targetStatus });
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map(s => (
            <div key={s} className="min-w-[270px] h-64 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ height: 'calc(100vh - 73px)' }}>
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Pipeline</h1>
          <p className="text-sm text-gray-500 mt-1">Drag and drop cards to update lead status</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          {columnData.map(({ status, leads: col }) => (
            <div key={status} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: STATUS_CONFIG[status].hex }} />
              <span className="text-xs text-gray-500 font-medium">{status}: <strong className="text-gray-800">{col.length}</strong></span>
            </div>
          ))}
        </div>
      </div>

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
        {columnData.map(({ status, leads: col, totalValue }) => (
          <Column
            key={status}
            status={status}
            leads={col}
            totalValue={totalValue}
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
          />
        ))}
      </div>
    </div>
  );
}
