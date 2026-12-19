import { useState, type FormEvent } from 'react';
import { Download, Plus, Search, Trash2, X } from 'lucide-react';
import type { WaitlistStatus, WaitlistSubmission } from '../../shared/cmsTypes';
import { cmsApi } from './api';
import { inputClass, SectionPanel } from './CmsFields';

const STATUS_LABELS: Record<WaitlistStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  vip: 'VIP',
};

const STATUS_TEXT_COLOR: Record<WaitlistStatus, string> = {
  new: 'text-[#2563EB]',
  contacted: 'text-[#D97706]',
  vip: 'text-[#16A34A]',
};

export function WaitlistPanel({
  items,
  interests,
  onChange,
  onNotify,
}: {
  items: WaitlistSubmission[];
  interests: string[];
  onChange: (next: WaitlistSubmission[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | WaitlistStatus>('all');
  const [interestFilter, setInterestFilter] = useState<string>('all');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    interest: interests[0] || 'Snapback Caps',
    notes: '',
  });
  const [busyId, setBusyId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (interestFilter !== 'all' && item.interest !== interestFilter) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.interest.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q)
    );
  });

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await cmsApi.addWaitlist(form);
      const exists = items.some((r) => r.id === res.item.id);
      onChange(
        exists
          ? items.map((r) => (r.id === res.item.id ? res.item : r))
          : [res.item, ...items]
      );
      setForm({ name: '', email: '', interest: interests[0] || 'Snapback Caps', notes: '' });
      setAdding(false);
      onNotify(`Saved ${res.item.email} to waitlist.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add signup.', true);
    }
  }

  async function handleStatus(id: string, status: WaitlistStatus) {
    setBusyId(id);
    try {
      const res = await cmsApi.updateWaitlist(id, { status });
      onChange(items.map((r) => (r.id === id ? res.item : r)));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update status.', true);
    } finally {
      setBusyId(null);
    }
  }

  async function handleNotes(id: string, notes: string) {
    const current = items.find((r) => r.id === id);
    if (!current || current.notes === notes.trim()) return;
    setBusyId(id);
    try {
      const res = await cmsApi.updateWaitlist(id, { notes });
      onChange(items.map((r) => (r.id === id ? res.item : r)));
      onNotify('Note saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save note.', true);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: WaitlistSubmission) {
    setBusyId(item.id);
    try {
      await cmsApi.deleteWaitlist(item.id);
      onChange(items.filter((r) => r.id !== item.id));
      onNotify(`Removed ${item.email}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', true);
    } finally {
      setBusyId(null);
    }
  }

  async function handleExport() {
    try {
      await cmsApi.exportWaitlistCsv();
      onNotify('Exported waitlist CSV.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Export failed.', true);
    }
  }

  return (
    <SectionPanel
      title="Waitlist Leads"
      description="All signups submitted through the hero popup and bottom waitlist form are stored here."
      actions={
        <>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-[#14161B] hover:bg-neutral-50 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Entry
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#14161B] text-white text-xs font-medium hover:bg-[#22252C] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </>
      }
    >
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, interest, or note…"
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
            {(['all', 'new', 'contacted', 'vip'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  statusFilter === st ? 'bg-white text-[#14161B] shadow-xs' : 'text-neutral-600'
                }`}
              >
                {st === 'all' ? 'All' : STATUS_LABELS[st]}
              </button>
            ))}
          </div>
          <select
            aria-label="Filter by interest"
            value={interestFilter}
            onChange={(e) => setInterestFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-neutral-300 bg-white text-xs text-[#14161B]"
          >
            <option value="all">All Interests</option>
            {interests.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-neutral-300 rounded-xl bg-neutral-50">
          <p className="text-sm font-medium text-neutral-700">
            {items.length === 0 ? 'No waitlist signups yet.' : 'No signups match your filters.'}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {items.length === 0
              ? 'Submissions from the live landing page will appear here immediately.'
              : 'Clear search or switch status filter to see more entries.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-neutral-200 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-neutral-50 text-xs font-medium text-neutral-600 border-b border-neutral-200">
              <tr>
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Interest</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Notes</th>
                <th className="py-2.5 px-3 text-right">Submitted</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-medium text-[#14161B] whitespace-nowrap">
                    {item.name || <span className="text-neutral-400">—</span>}
                  </td>
                  <td className="py-2.5 px-3 text-neutral-700 whitespace-nowrap font-mono text-xs">
                    {item.email}
                  </td>
                  <td className="py-2.5 px-3 text-neutral-600 text-xs whitespace-nowrap">
                    {item.interest}
                    <span className="text-neutral-400 ml-1.5">· {item.source}</span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <select
                      aria-label={`Status for ${item.email}`}
                      disabled={busyId === item.id}
                      value={item.status}
                      onChange={(e) => handleStatus(item.id, e.target.value as WaitlistStatus)}
                      className={`h-8 px-2 rounded-md border border-neutral-200 bg-white text-xs font-semibold ${STATUS_TEXT_COLOR[item.status]}`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="vip">VIP</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3 min-w-[180px]">
                    <input
                      type="text"
                      defaultValue={item.notes}
                      placeholder="Add note…"
                      aria-label={`Note for ${item.email}`}
                      onBlur={(e) => handleNotes(item.id, e.target.value)}
                      className="w-full h-8 px-2 rounded-md border border-transparent hover:border-neutral-200 focus:border-[#E8334A] focus:bg-white bg-transparent text-xs text-neutral-700 focus:outline-none"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-right text-xs text-neutral-500 font-mono tabular-nums whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.email}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-md text-neutral-400 hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adding ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add waitlist lead"
          onClick={() => setAdding(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-neutral-200 rounded-xl w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#14161B]">Add Waitlist Entry</h3>
              <button
                type="button"
                onClick={() => setAdding(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="add-wl-name" className="text-xs font-medium text-neutral-700 block mb-1">
                  Name
                </label>
                <input
                  id="add-wl-name"
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Rivera"
                />
              </div>
              <div>
                <label htmlFor="add-wl-email" className="text-xs font-medium text-neutral-700 block mb-1">
                  Email *
                </label>
                <input
                  id="add-wl-email"
                  type="email"
                  required
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@example.com"
                />
              </div>
              <div>
                <label htmlFor="add-wl-interest" className="text-xs font-medium text-neutral-700 block mb-1">
                  Interest
                </label>
                <select
                  id="add-wl-interest"
                  className={inputClass}
                  value={form.interest}
                  onChange={(e) => setForm({ ...form, interest: e.target.value })}
                >
                  {interests.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="add-wl-notes" className="text-xs font-medium text-neutral-700 block mb-1">
                  Notes
                </label>
                <input
                  id="add-wl-notes"
                  className={inputClass}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional internal note"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="h-9 px-4 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#E8334A] text-white text-xs font-medium hover:bg-[#d32a40] cursor-pointer"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </SectionPanel>
  );
}
