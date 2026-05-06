import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Building2, Mail, Phone, DollarSign, ChevronDown } from 'lucide-react';
import { createLead, updateLead, getUsers } from '../../api/client';
import { LEAD_SOURCES, STATUSES } from '../../utils/helpers';

const EMPTY_FORM = {
  lead_name: '', company_name: '', email: '', phone: '',
  lead_source: 'Website', assigned_to: '', status: 'New', deal_value: '',
};

export default function LeadFormModal({ lead, onClose }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers().then(r => r.data),
  });

  useEffect(() => {
    if (lead) {
      setForm({
        lead_name: lead.lead_name || '',
        company_name: lead.company_name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        lead_source: lead.lead_source || 'Website',
        assigned_to: lead.assigned_to || '',
        status: lead.status || 'New',
        deal_value: lead.deal_value || '',
      });
    }
  }, [lead]);

  const isEdit = lead && lead.id;

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updateLead(lead.id, data) : createLead(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      if (isEdit) qc.invalidateQueries({ queryKey: ['lead', String(lead.id)] });
      onClose();
    },
  });

  const set = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.lead_name.trim()) errs.lead_name = 'Required';
    if (!form.company_name.trim()) errs.company_name = 'Required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      ...form,
      deal_value: form.deal_value ? parseFloat(form.deal_value) : 0,
      assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null,
    });
  };

  const InputField = ({ label, name, type = 'text', icon: Icon, placeholder, required }) => (
    <div>
      <label className="input-label">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
      <div className="relative">
        {Icon && (
          <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        )}
        <input
          type={type}
          className={`input-field ${Icon ? 'pl-9' : ''} ${errors[name] ? 'ring-red-300 focus:ring-red-400' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          onChange={set(name)}
        />
      </div>
      {errors[name] && <p className="text-xs text-red-500 mt-1 font-medium">{errors[name]}</p>}
    </div>
  );

  const SelectField = ({ label, name, options, placeholder }) => (
    <div>
      <label className="input-label">{label}</label>
      <div className="relative">
        <select className="input-field pr-8" value={form[name]} onChange={set(name)}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(o => (
            typeof o === 'string'
              ? <option key={o} value={o}>{o}</option>
              : <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 bg-black/25 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-modal animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-7 pb-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              {isEdit ? 'Edit Lead' : 'New Lead'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {isEdit ? 'Update lead information' : 'Add a new lead to your pipeline'}
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 -mr-1">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="px-7 py-5 space-y-4 max-h-[65vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Full Name" name="lead_name" icon={User} placeholder="Jane Smith" required />
              <InputField label="Company" name="company_name" icon={Building2} placeholder="Acme Corp" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Email Address" name="email" type="email" icon={Mail} placeholder="jane@acme.com" />
              <InputField label="Phone Number" name="phone" icon={Phone} placeholder="+1 555-0100" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SelectField label="Lead Source" name="lead_source" options={LEAD_SOURCES} />
              <SelectField label="Pipeline Stage" name="status" options={STATUSES} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Deal Value ($)" name="deal_value" type="number" icon={DollarSign} placeholder="50,000" />
              <SelectField
                label="Assigned To"
                name="assigned_to"
                options={usersData?.users?.map(u => ({ value: u.id, label: u.name })) || []}
                placeholder="Unassigned"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-7 py-5 border-t border-gray-100 bg-gray-50">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button
              type="submit"
              id={isEdit ? 'edit-lead-submit' : 'create-lead-submit'}
              disabled={mutation.isPending}
              className="btn-primary text-sm"
            >
              {mutation.isPending ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : <Save size={14} />}
              {isEdit ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
