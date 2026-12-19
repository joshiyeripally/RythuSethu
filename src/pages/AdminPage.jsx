import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Edit3,
  Power,
  Users,
  Layers,
  CheckCircle2,
  RotateCcw,
  X,
} from 'lucide-react';
import { useSchemes } from '../context/SchemesContext';
import { fetchAdminStats, resetSchemesToDefaults } from '../services/localDataService';

const EMPTY_SCHEME_FORM = {
  id: '',
  name: '',
  nameTe: '',
  shortName: '',
  level: 'Central',
  category: 'Income Support',
  department: '',
  stateText: 'ALL',
  description: '',
  descriptionTe: '',
  officialApplicationUrl: '',
  officialSourceUrl: '',
  applicationDeadline: '',
  lastVerifiedDate: new Date().toISOString().slice(0, 10),
  verifiedBenefitsText: '',
  documentsText: 'Aadhaar Card | Identity verification',
  allowedOwnerships: ['owned', 'partial'],
  minHectares: '',
  maxHectares: '',
  minAge: '',
  maxAge: '',
  excludeIncomeTaxPayers: false,
  excludeGovtEmployees: false,
  requiresSeasonalPortalCheck: false,
  isActive: true,
};

export default function AdminPage() {
  const { schemes, adminSaveScheme, adminToggleActive, loadSchemes } = useSchemes();
  const [stats, setStats] = useState({ totalFarmers: 0, completedProfiles: 0, byState: {}, farmers: [] });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SCHEME_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetchAdminStats().then(setStats).catch(console.warn);
  }, []);

  const openCreate = () => {
    setForm(EMPTY_SCHEME_FORM);
    setEditing('new');
  };

  const openEdit = (s) => {
    setForm({
      id: s.id,
      name: s.name || '',
      nameTe: s.nameTe || '',
      shortName: s.shortName || '',
      level: s.level || 'Central',
      category: s.category || 'Income Support',
      department: s.department || '',
      stateText: (s.stateApplicability || ['ALL']).join(', '),
      description: s.description || '',
      descriptionTe: s.descriptionTe || '',
      officialApplicationUrl: s.officialApplicationUrl || '',
      officialSourceUrl: s.officialSourceUrl || '',
      applicationDeadline: s.applicationDeadline || '',
      lastVerifiedDate: s.lastVerifiedDate || new Date().toISOString().slice(0, 10),
      verifiedBenefitsText: (s.verifiedBenefits || []).join('\n'),
      documentsText: (s.requiredDocuments || [])
        .map((d) => `${d.name} | ${d.why}`)
        .join('\n'),
      allowedOwnerships: s.rules?.allowedOwnerships || ['owned', 'partial'],
      minHectares: s.rules?.minHectares ?? '',
      maxHectares: s.rules?.maxHectares ?? '',
      minAge: s.rules?.minAge ?? '',
      maxAge: s.rules?.maxAge ?? '',
      excludeIncomeTaxPayers: Boolean(s.rules?.excludeIncomeTaxPayers),
      excludeGovtEmployees: Boolean(s.rules?.excludeGovtEmployees),
      requiresSeasonalPortalCheck: Boolean(s.rules?.requiresSeasonalPortalCheck),
      isActive: s.isActive !== false,
    });
    setEditing(s.id);
  };

  const toggleOwnership = (val) => {
    setForm((prev) => {
      const exists = prev.allowedOwnerships.includes(val);
      return {
        ...prev,
        allowedOwnerships: exists
          ? prev.allowedOwnerships.filter((x) => x !== val)
          : [...prev.allowedOwnerships, val],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const stateApplicability = form.stateText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const verifiedBenefits = form.verifiedBenefitsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const requiredDocuments = form.documentsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line, i) => {
          const [name, why] = line.split('|').map((p) => p.trim());
          return {
            id: `doc-${i + 1}`,
            name: name || line,
            why: why || 'Required per scheme guidelines',
          };
        });

      await adminSaveScheme({
        id: form.id || undefined,
        name: form.name,
        nameTe: form.nameTe || form.name,
        shortName: form.shortName || form.name,
        level: form.level,
        category: form.category,
        department: form.department,
        stateApplicability: stateApplicability.length ? stateApplicability : ['ALL'],
        description: form.description,
        descriptionTe: form.descriptionTe || form.description,
        officialApplicationUrl: form.officialApplicationUrl,
        officialSourceUrl: form.officialSourceUrl || form.officialApplicationUrl,
        applicationDeadline: form.applicationDeadline || null,
        lastVerifiedDate: form.lastVerifiedDate,
        verifiedBenefits,
        requiredDocuments,
        applicationProcess: ['Apply through the official portal listed above.'],
        isActive: form.isActive,
        dataVerificationStatus: 'verified',
        rules: {
          requiresCultivableLand: Boolean(form.minHectares !== '' || form.maxHectares !== ''),
          minHectares: form.minHectares === '' ? null : Number(form.minHectares),
          maxHectares: form.maxHectares === '' ? null : Number(form.maxHectares),
          allowedOwnerships: form.allowedOwnerships,
          minAge: form.minAge === '' ? null : Number(form.minAge),
          maxAge: form.maxAge === '' ? null : Number(form.maxAge),
          excludeIncomeTaxPayers: form.excludeIncomeTaxPayers,
          excludeGovtEmployees: form.excludeGovtEmployees,
          requiresSeasonalPortalCheck: form.requiresSeasonalPortalCheck,
        },
      });
      setEditing(null);
      setNotice('Scheme saved successfully.');
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleReseed = async () => {
    await resetSchemesToDefaults();
    await loadSchemes();
    setNotice('Default verified schemes restored on this device.');
    setTimeout(() => setNotice(''), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-800">
            <ShieldCheck className="w-4 h-4" />
            <span>Protected Administrator Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Admin Scheme & Analytics Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReseed}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-green-800" />
            <span>Restore Default Schemes</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-green-900 hover:bg-green-800 text-white text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Scheme</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notice}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <p className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            <span>Total Schemes</span>
            <Layers className="w-4 h-4 text-green-800" />
          </p>
          <p className="text-3xl font-extrabold text-stone-900 mt-2">{schemes.length}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-semibold text-stone-500">Active Schemes</p>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">
            {schemes.filter((s) => s.isActive !== false).length}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            <span>Registered Farmers</span>
            <Users className="w-4 h-4 text-green-800" />
          </p>
          <p className="text-3xl font-extrabold text-stone-900 mt-2">{stats.totalFarmers}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-semibold text-stone-500">Completed Profiles</p>
          <p className="text-3xl font-extrabold text-green-900 mt-2">
            {stats.completedProfiles}
          </p>
        </div>
      </div>

      {/* Create / Edit Modal Form */}
      {editing && (
        <div className="card-surface p-6 sm:p-8 border-2 border-green-900/30 space-y-5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h2 className="text-lg font-extrabold text-green-950">
              {editing === 'new' ? 'Add New Government Scheme' : `Edit Scheme: ${form.name}`}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg hover:bg-stone-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Scheme Name (English) *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Scheme Name (Telugu)</label>
                <input
                  value={form.nameTe}
                  onChange={(e) => setForm({ ...form, nameTe: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Short Name *</label>
                <input
                  required
                  value={form.shortName}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Department</label>
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Level</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="Central">Central</option>
                  <option value="State">State</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  State Applicability (comma-separated or ALL)
                </label>
                <input
                  value={form.stateText}
                  onChange={(e) => setForm({ ...form, stateText: e.target.value })}
                  placeholder="ALL or Andhra Pradesh, Telangana"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Last Verified Date *</label>
                <input
                  type="date"
                  required
                  value={form.lastVerifiedDate}
                  onChange={(e) => setForm({ ...form, lastVerifiedDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Last Date to Submit Documents (optional)
                </label>
                <input
                  type="date"
                  value={form.applicationDeadline}
                  onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Official Application URL *</label>
                <input
                  type="url"
                  required
                  value={form.officialApplicationUrl}
                  onChange={(e) => setForm({ ...form, officialApplicationUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Official Source URL</label>
                <input
                  type="url"
                  value={form.officialSourceUrl}
                  onChange={(e) => setForm({ ...form, officialSourceUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Description (English) *</label>
              <textarea
                required
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Verified Benefits (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.verifiedBenefitsText}
                  onChange={(e) => setForm({ ...form, verifiedBenefitsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Required Documents (one per line: Name | Reason)
                </label>
                <textarea
                  rows={3}
                  value={form.documentsText}
                  onChange={(e) => setForm({ ...form, documentsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>

            {/* Deterministic Rules Editor */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
              <p className="text-xs font-extrabold uppercase text-green-900">
                Deterministic Eligibility Rules
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Min Hectares</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.minHectares}
                    onChange={(e) => setForm({ ...form, minHectares: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Max Hectares</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.maxHectares}
                    onChange={(e) => setForm({ ...form, maxHectares: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Min Age</label>
                  <input
                    type="number"
                    value={form.minAge}
                    onChange={(e) => setForm({ ...form, minAge: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Max Age</label>
                  <input
                    type="number"
                    value={form.maxAge}
                    onChange={(e) => setForm({ ...form, maxAge: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs pt-1">
                {['owned', 'partial', 'leased'].map((own) => (
                  <label key={own} className="inline-flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={form.allowedOwnerships.includes(own)}
                      onChange={() => toggleOwnership(own)}
                    />
                    <span>Allow {own}</span>
                  </label>
                ))}
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.excludeIncomeTaxPayers}
                    onChange={(e) => setForm({ ...form, excludeIncomeTaxPayers: e.target.checked })}
                  />
                  <span>Exclude Tax Payers</span>
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.excludeGovtEmployees}
                    onChange={(e) => setForm({ ...form, excludeGovtEmployees: e.target.checked })}
                  />
                  <span>Exclude Govt Employees</span>
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.requiresSeasonalPortalCheck}
                    onChange={(e) =>
                      setForm({ ...form, requiresSeasonalPortalCheck: e.target.checked })
                    }
                  />
                  <span>Requires Official Portal Check</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-xl bg-green-900 text-white text-sm font-bold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Scheme'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Scheme Catalog Table */}
      <div className="card-surface overflow-hidden">
        <div className="p-5 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-900">Manage Government Schemes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="py-3 px-4">Scheme</th>
                <th className="py-3 px-4">Level / State</th>
                <th className="py-3 px-4">Last Verified</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {schemes.map((s) => {
                const active = s.isActive !== false;
                return (
                  <tr key={s.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4">
                      <p className="font-bold text-stone-900">{s.name}</p>
                      <p className="text-xs text-stone-500">{s.category}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-semibold">{s.level}</span> •{' '}
                      {(s.stateApplicability || ['ALL']).join(', ')}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600">{s.lastVerifiedDate}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => adminToggleActive(s.id, !active)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{active ? 'Deactivate' : 'Activate'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Farmer Analytics */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="font-bold text-stone-900">Farmer Registration Summary by State</h2>
        {Object.keys(stats.byState).length === 0 ? (
          <p className="text-sm text-stone-500">
            No farmers registered in current storage yet. Sign in with demo farmer profiles or OTP to populate analytics.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {Object.entries(stats.byState).map(([state, count]) => (
              <div
                key={state}
                className="px-4 py-2.5 rounded-xl bg-[#faf8f4] border border-stone-200 text-sm"
              >
                <span className="font-bold text-stone-900">{state}:</span>{' '}
                <span className="text-green-900 font-extrabold">{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
