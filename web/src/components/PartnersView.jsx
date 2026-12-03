import React, { useState } from 'react';
import { Building2, Calendar, Mail, MapPin, Plus, Search, Users, X } from 'lucide-react';
import { CAMPUSES, PROGRAMS } from '../data/chmsuData';
import { StatusBadge } from './SharedUI';

const MOA_STATUSES = ['Active MOA', 'For Renewal', 'Pending Review'];

export default function PartnersView({
  activeRole,
  currentPartnerId = 'P-001',
  partners,
  onAddPartner,
  onUpdateMoaStatus,
}) {
  const canManagePartners = activeRole === 'instructor';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [programFilter, setProgramFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [createdPartnerNotice, setCreatedPartnerNotice] = useState(null);

  const [form, setForm] = useState({
    name: '',
    industry: '',
    city: 'Bacolod City',
    contactPerson: '',
    contactEmail: '',
    password: '',
    moaStatus: 'Active MOA',
    moaExpiry: '2028-05-30',
    totalSlots: 4,
    targetPrograms: ['BSIS', 'BSIT'],
    requiredSkills: 'System Analysis, Database Management, React/Web Dev',
    campusPreference: CAMPUSES[0],
  });

  const filtered = partners
    .filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.requiredSkills.some((s) => s.toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'All' || p.moaStatus === statusFilter;
      const matchesProgram = programFilter === 'All' || p.targetPrograms.includes(programFilter);
      return matchesSearch && matchesStatus && matchesProgram;
    })
    .sort((a, b) => {
      if (activeRole === 'hte') {
        if (a.id === currentPartnerId) return -1;
        if (b.id === currentPartnerId) return 1;
      }
      return 0;
    });

  const toggleProgramSelection = (code) => {
    setForm((prev) => {
      const exists = prev.targetPrograms.includes(code);
      const next = exists
        ? prev.targetPrograms.filter((c) => c !== code)
        : [...prev.targetPrograms, code];
      return { ...prev, targetPrograms: next.length ? next : [code] };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const slug = form.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 18);
    const assignedEmail = form.contactEmail.trim() || `hr@${slug || 'partner'}.ph`;
    const assignedPassword = form.password.trim() || 'chmsu123';

    onAddPartner({
      id: `P-${String(partners.length + 1).padStart(3, '0')}`,
      name: form.name.trim(),
      industry: form.industry.trim() || 'Technology & Services',
      city: form.city.trim() || 'Bacolod City',
      contactPerson: form.contactPerson.trim() || 'HR Supervisor',
      contactEmail: assignedEmail,
      password: assignedPassword,
      moaStatus: form.moaStatus,
      moaExpiry: form.moaExpiry,
      totalSlots: Number(form.totalSlots) || 2,
      filledSlots: 0,
      targetPrograms: form.targetPrograms,
      requiredSkills: form.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      campusPreference: form.campusPreference,
    });
    setCreatedPartnerNotice({
      name: form.name.trim(),
      email: assignedEmail,
      password: assignedPassword,
    });
    setShowAddModal(false);
    setForm({
      name: '',
      industry: '',
      city: 'Bacolod City',
      contactPerson: '',
      contactEmail: '',
      password: '',
      moaStatus: 'Active MOA',
      moaExpiry: '2028-05-30',
      totalSlots: 4,
      targetPrograms: ['BSIS', 'BSIT'],
      requiredSkills: 'System Analysis, Database Management, React/Web Dev',
      campusPreference: CAMPUSES[0],
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {activeRole === 'student'
              ? 'Accredited Host Training Establishments (HTE)'
              : activeRole === 'hte'
              ? 'HTE Slots & MOA Status'
              : 'Host Training Establishments (HTE) & MOA Registry'}
          </h2>
          <p className="text-xs text-slate-600">
            Track accredited CHMSU Host Training Establishments, MOA expiration dates, program
            alignment, and open training slots.
          </p>
        </div>
        {canManagePartners && (
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-chmsu-green-800 text-white text-xs font-semibold hover:bg-chmsu-green-900 shadow-sm self-start"
          >
            <Plus className="w-4 h-4" /> Add HTE Partner
          </button>
        )}
      </div>

      {createdPartnerNotice && canManagePartners && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start justify-between gap-3 text-xs text-emerald-900">
          <div>
            <p className="font-bold">
              HTE Account Created for {createdPartnerNotice.name}
            </p>
            <p className="mt-0.5 text-emerald-800">
              Login Email:{' '}
              <span className="font-mono font-semibold">{createdPartnerNotice.email}</span> •
              Password:{' '}
              <span className="font-mono font-semibold">{createdPartnerNotice.password}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreatedPartnerNotice(null)}
            className="p-1 text-emerald-700 hover:text-emerald-900 shrink-0"
            aria-label="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partner name, city, industry, or skill tag..."
            className="w-full pl-9 pr-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-chmsu-green-600"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All MOA Statuses</option>
          {MOA_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All CHMSU Programs</option>
          {PROGRAMS.map((pr) => (
            <option key={pr.code} value={pr.code}>
              {pr.code} — {pr.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((partner) => {
          const openSlots = Math.max(0, partner.totalSlots - partner.filledSlots);
          return (
            <div
              key={partner.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-chmsu-green-50 border border-chmsu-green-100 text-chmsu-green-800 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">
                        {partner.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {partner.industry}
                        {activeRole === 'hte' && partner.id === currentPartnerId && (
                          <span className="ml-1.5 text-[10px] font-bold text-chmsu-green-800">
                            (Your HTE Profile)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={partner.moaStatus} />
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {partner.city} (Prefers {partner.campusPreference})
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {partner.contactPerson} • {partner.contactEmail}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    MOA Valid Until:{' '}
                    <span className="font-semibold text-slate-800">{partner.moaExpiry}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Slots:{' '}
                    <span className="font-semibold text-chmsu-green-800">{openSlots} open</span> (
                    {partner.filledSlots}/{partner.totalSlots} filled)
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {partner.targetPrograms.map((prog) => (
                      <span
                        key={prog}
                        className="px-2 py-0.5 rounded bg-chmsu-green-50 text-chmsu-green-800 border border-chmsu-green-100 text-[11px] font-semibold"
                      >
                        {prog}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {partner.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {canManagePartners ? (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <label className="text-[11px] font-medium text-slate-500">Update MOA:</label>
                  <select
                    value={partner.moaStatus}
                    onChange={(e) => onUpdateMoaStatus(partner.id, e.target.value)}
                    className="text-xs border border-slate-300 rounded-lg px-2.5 py-1 bg-slate-50 font-medium text-slate-800"
                  >
                    {MOA_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>MOA Accredited by CHMSU OJT Office</span>
                  <span className="font-semibold text-slate-700">{openSlots} slot(s) open</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          No industry partners match the current search or filters.
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-chmsu-green-900 text-white rounded-t-2xl">
              <h3 className="text-sm font-bold">Register New CHMSU Industry Partner</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-white/10 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Company / Organization Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Western Visayas Software Labs"
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Industry Sector</label>
                  <input
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    placeholder="e.g., IT / Manufacturing"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City / Municipality</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Contact Supervisor
                  </label>
                  <input
                    value={form.contactPerson}
                    onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    HTE Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    placeholder="hr@company.ph"
                    className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Initial Account Password
                </label>
                <input
                  type="text"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Leave blank to use default: chmsu123"
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  The HTE supervisor will sign in with the HTE Login Email and this password.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">MOA Status</label>
                  <select
                    value={form.moaStatus}
                    onChange={(e) => setForm({ ...form, moaStatus: e.target.value })}
                    className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {MOA_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">MOA Expiry</label>
                  <input
                    type="date"
                    value={form.moaExpiry}
                    onChange={(e) => setForm({ ...form, moaExpiry: e.target.value })}
                    className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Intern Slots</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={form.totalSlots}
                    onChange={(e) => setForm({ ...form, totalSlots: e.target.value })}
                    className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Preferred CHMSU Campus
                </label>
                <select
                  value={form.campusPreference}
                  onChange={(e) => setForm({ ...form, campusPreference: e.target.value })}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {CAMPUSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Target Programs</label>
                <div className="flex flex-wrap gap-2">
                  {PROGRAMS.map((pr) => {
                    const selected = form.targetPrograms.includes(pr.code);
                    return (
                      <button
                        type="button"
                        key={pr.code}
                        onClick={() => toggleProgramSelection(pr.code)}
                        className={`px-2.5 py-1 rounded-lg border font-semibold ${
                          selected
                            ? 'bg-chmsu-green-800 text-white border-chmsu-green-800'
                            : 'bg-slate-50 text-slate-600 border-slate-300'
                        }`}
                      >
                        {pr.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  value={form.requiredSkills}
                  onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                  className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-chmsu-green-800 text-white font-semibold hover:bg-chmsu-green-900"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
