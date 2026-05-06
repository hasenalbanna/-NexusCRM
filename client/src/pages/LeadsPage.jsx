import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Download, ChevronUp, ChevronDown,
  Eye, Edit2, Trash2, X, SlidersHorizontal, ChevronDown as ChevDwn
} from 'lucide-react';
import { getLeads, deleteLead, getUsers, updateLead } from '../api/client';
import { formatCurrency, formatDate, LEAD_SOURCES, STATUSES, exportToCSV } from '../utils/helpers';
import StatusBadge from '../components/ui/StatusBadge';
import Avatar from '../components/ui/Avatar';
import LeadScore from '../components/ui/LeadScore';
import LeadFormModal from '../components/leads/LeadFormModal';

function DeleteModal({ lead, onConfirm, onClose, isLoading }) {
  return (
    <div className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-modal animate-scale-in p-7 text-center">
        <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2 tracking-tight">Delete Lead?</h3>
        <p className="text-sm text-gray-500 mb-6">
          <span className="font-semibold text-gray-700">{lead.lead_name}</span> from {lead.company_name} will be permanently removed.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center text-sm">Cancel</button>
          <button
            id="confirm-delete"
            onClick={onConfirm}
            disabled={isLoading}
            className="btn-danger flex-1 justify-center text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LeadsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [deletingLead, setDeletingLead] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    search: '', status: '', lead_source: '', assigned_to: '',
    sort_by: 'created_at', sort_dir: 'desc',
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers().then(r => r.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['leads', filters],
    queryFn: () => getLeads({
      search: filters.search || undefined,
      status: filters.status || undefined,
      lead_source: filters.lead_source || undefined,
      assigned_to: filters.assigned_to || undefined,
      sort_by: filters.sort_by,
      sort_dir: filters.sort_dir,
    }).then(r => r.data),
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteLead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setDeletingLead(null);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateLead(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
    clearTimeout(window._searchTimeout);
    window._searchTimeout = setTimeout(() => {
      setFilters(p => ({ ...p, search: e.target.value }));
    }, 350);
  };

  const setFilter = (key) => (e) => setFilters(p => ({ ...p, [key]: e.target.value }));

  const handleSort = (field) => {
    setFilters(p => ({
      ...p, sort_by: field,
      sort_dir: p.sort_by === field && p.sort_dir === 'desc' ? 'asc' : 'desc',
    }));
  };

  const activeFiltersCount = [filters.status, filters.lead_source, filters.assigned_to].filter(Boolean).length;
  const leads = data?.leads || [];
  const total = data?.pagination?.total || 0;

  const SortIcon = ({ field }) => {
    if (filters.sort_by !== field) return <ChevronDown size={12} className="text-gray-300 ml-1" />;
    return filters.sort_dir === 'asc'
      ? <ChevronUp size={12} className="text-gray-600 ml-1" />
      : <ChevronDown size={12} className="text-gray-600 ml-1" />;
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Leads</h1>
          <p className="text-sm text-gray-500 mt-1">{total} total leads in your pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToCSV(leads)} className="btn-secondary text-sm">
            <Download size={14} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            id="new-lead-btn"
            onClick={() => { setEditLead(null); setShowForm(true); }}
            className="btn-primary text-sm"
          >
            <Plus size={15} />
            Add Lead
          </button>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="card p-4 space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-56">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="leads-search"
              type="text"
              className="input-field pl-9"
              placeholder="Search by name, company, or email..."
              value={searchInput}
              onChange={handleSearchChange}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary text-sm relative ${showFilters ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
          >
            <SlidersHorizontal size={14} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-gray-100 animate-slide-up">
            {[
              { label: 'Status', key: 'status', opts: STATUSES, placeholder: 'All Statuses' },
              { label: 'Lead Source', key: 'lead_source', opts: LEAD_SOURCES, placeholder: 'All Sources' },
            ].map(({ label, key, opts, placeholder }) => (
              <div key={key}>
                <label className="input-label">{label}</label>
                <div className="relative">
                  <select id={`filter-${key}`} className="input-field pr-7" value={filters[key]} onChange={setFilter(key)}>
                    <option value="">{placeholder}</option>
                    {opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
            ))}
            <div>
              <label className="input-label">Assigned To</label>
              <div className="relative">
                <select id="filter-assigned" className="input-field pr-7" value={filters.assigned_to} onChange={setFilter('assigned_to')}>
                  <option value="">All Salespeople</option>
                  {usersData?.users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            {activeFiltersCount > 0 && (
              <button
                onClick={() => setFilters(p => ({ ...p, status: '', lead_source: '', assigned_to: '' }))}
                className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 col-span-full"
              >
                <X size={12} /> Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-100 bg-gray-50/80">
              <tr>
                <th className="table-header text-left">
                  <button onClick={() => handleSort('lead_name')} className="flex items-center hover:text-gray-700 transition-colors">
                    Lead <SortIcon field="lead_name" />
                  </button>
                </th>
                <th className="table-header text-left hidden sm:table-cell">
                  <button onClick={() => handleSort('status')} className="flex items-center hover:text-gray-700 transition-colors">
                    Status <SortIcon field="status" />
                  </button>
                </th>
                <th className="table-header text-left hidden md:table-cell">Source</th>
                <th className="table-header text-left hidden lg:table-cell">Assigned</th>
                <th className="table-header text-right">
                  <button onClick={() => handleSort('deal_value')} className="flex items-center justify-end ml-auto hover:text-gray-700 transition-colors">
                    Value <SortIcon field="deal_value" />
                  </button>
                </th>
                <th className="table-header text-center hidden xl:table-cell">Score</th>
                <th className="table-header text-right hidden md:table-cell">
                  <button onClick={() => handleSort('created_at')} className="flex items-center justify-end ml-auto hover:text-gray-700 transition-colors">
                    Created <SortIcon field="created_at" />
                  </button>
                </th>
                <th className="table-header text-center w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="table-cell">
                        <div className="h-4 bg-gray-100 rounded-lg animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
                        <Search size={18} className="text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">No leads found</p>
                      <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
                      <button onClick={() => { setShowForm(true); setEditLead(null); }} className="btn-primary text-sm mt-1">
                        <Plus size={14} /> Add Lead
                      </button>
                    </div>
                  </td>
                </tr>
              ) : leads.map((lead) => (
                <tr
                  key={lead.id}
                  className="hover:bg-gray-50/80 transition-colors group cursor-pointer"
                  onClick={() => navigate(`/leads/${lead.id}`)}
                >
                  {/* Name + company */}
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-gray-500">
                          {lead.lead_name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate max-w-[140px] text-sm group-hover:text-blue-600 transition-colors">
                          {lead.lead_name}
                        </p>
                        <p className="text-xs text-gray-400 truncate max-w-[140px]">{lead.company_name}</p>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="table-cell hidden sm:table-cell" onClick={(e) => e.stopPropagation()}>
                    <div className="relative">
                      <StatusBadge status={lead.status} />
                      <select
                        className="absolute inset-0 opacity-0 cursor-pointer w-full"
                        value={lead.status}
                        onChange={(e) => statusMutation.mutate({ id: lead.id, status: e.target.value })}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>

                  {/* Source */}
                  <td className="table-cell hidden md:table-cell">
                    <span className="text-xs px-2.5 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
                      {lead.lead_source}
                    </span>
                  </td>

                  {/* Assigned */}
                  <td className="table-cell hidden lg:table-cell">
                    {lead.assigned_name ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={lead.assigned_name} color={lead.assigned_color} size="xs" />
                        <span className="text-xs text-gray-600 truncate max-w-[90px] font-medium">
                          {lead.assigned_name.split(' ')[0]}
                        </span>
                      </div>
                    ) : <span className="text-gray-300 text-xs">—</span>}
                  </td>

                  {/* Value */}
                  <td className="table-cell text-right">
                    <span className="font-semibold text-gray-900 text-sm">{formatCurrency(lead.deal_value)}</span>
                  </td>

                  {/* Score */}
                  <td className="table-cell text-center hidden xl:table-cell" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-center">
                      <LeadScore score={lead.lead_score} />
                    </div>
                  </td>

                  {/* Date */}
                  <td className="table-cell text-right hidden md:table-cell">
                    <span className="text-xs text-gray-400">{formatDate(lead.created_at)}</span>
                  </td>

                  {/* Actions */}
                  <td className="table-cell" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => navigate(`/leads/${lead.id}`)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-blue-50 rounded-lg transition-colors text-gray-400 hover:text-blue-600"
                        title="View"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        onClick={() => { setEditLead(lead); setShowForm(true); }}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-gray-700"
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => setDeletingLead(lead)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-500"
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {leads.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <p className="text-xs text-gray-400 font-medium">
              {leads.length} of {total} leads
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Sort:</span>
              <div className="relative">
                <select
                  className="text-xs bg-white border border-gray-200 text-gray-600 rounded-lg px-2.5 py-1.5 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  value={filters.sort_by}
                  onChange={(e) => setFilters(p => ({ ...p, sort_by: e.target.value }))}
                >
                  <option value="created_at">Date Created</option>
                  <option value="deal_value">Deal Value</option>
                  <option value="lead_name">Name</option>
                  <option value="lead_score">Lead Score</option>
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <LeadFormModal lead={editLead} onClose={() => { setShowForm(false); setEditLead(null); }} />
      )}
      {deletingLead && (
        <DeleteModal
          lead={deletingLead}
          onConfirm={() => deleteMutation.mutate(deletingLead.id)}
          onClose={() => setDeletingLead(null)}
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
