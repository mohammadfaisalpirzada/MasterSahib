'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  IoAlertCircleOutline,
  IoCheckmarkCircleOutline,
  IoDownloadOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoLockClosedOutline,
  IoLockOpenOutline,
  IoPrintOutline,
  IoSaveOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';

type NabSection = 'personal' | 'appointment' | 'service' | 'salary';

type NabFieldMeta = {
  index: number;
  key: string;
  label: string;
  urduHint: string;
  section: NabSection;
  locked: boolean;
  optional: boolean;
  placeholder: string;
  multiline: boolean;
};

type NabDirectoryItem = {
  rowId: string;
  srNo: string;
  name: string;
  missingCount: number;
  lastUpdated: string;
};

type AdminStaffItem = {
  srNo: string;
  name: string;
  pid: string;
  missingCount: number;
  missingFields: string[];
  lastUpdated: string;
};

type AdminSummary = {
  total: number;
  updatedCount: number;
  pendingCount: number;
  completeCount: number;
};

const SECTION_META: { id: NabSection; title: string; urduTitle: string }[] = [
  { id: 'personal', title: '1. Personal Particulars', urduTitle: 'ذاتی کوائف' },
  {
    id: 'appointment',
    title: '2. Appointment & Qualification Details',
    urduTitle: 'تقرری اور تعلیمی قابلیت کی تفصیلات',
  },
  {
    id: 'service',
    title: '3. Service Record & Current Posting',
    urduTitle: 'سروس ریکارڈ اور موجودہ تعیناتی',
  },
  {
    id: 'salary',
    title: '4. Bank & Salary Particulars',
    urduTitle: 'بینک اکاؤنٹ اور تنخواہ کی تفصیلات',
  },
];

export default function NabProformaPage() {
  const [directory, setDirectory] = useState<NabDirectoryItem[]>([]);
  const [loadingDir, setLoadingDir] = useState(true);
  const [dirError, setDirError] = useState('');

  const [selectedRowId, setSelectedRowId] = useState('');
  const [pidInput, setPidInput] = useState('');
  const [showPid, setShowPid] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  const [verifyToken, setVerifyToken] = useState('');
  const [fields, setFields] = useState<NabFieldMeta[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [lastUpdated, setLastUpdated] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'blank'>('all');

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  // Office Admin state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminSummary, setAdminSummary] = useState<AdminSummary | null>(null);
  const [adminStaff, setAdminStaff] = useState<AdminStaffItem[]>([]);
  const [exporting, setExporting] = useState(false);

  const fetchDirectory = useCallback(async () => {
    setLoadingDir(true);
    setDirError('');
    try {
      const res = await fetch('/api/ggss-nab-proforma', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to load staff list.');
      }
      setDirectory(data.items || []);
    } catch (err) {
      setDirError(err instanceof Error ? err.message : 'Unable to load staff directory.');
    } finally {
      setLoadingDir(false);
    }
  }, []);

  useEffect(() => {
    void fetchDirectory();
  }, [fetchDirectory]);

  const isUnlocked = Boolean(verifyToken && fields.length > 0);

  const { filledCount, blankCount } = useMemo(() => {
    let filled = 0;
    let blank = 0;
    for (const f of fields) {
      if (f.locked || f.optional) continue;
      if (String(formValues[f.key] ?? '').trim()) {
        filled += 1;
      } else {
        blank += 1;
      }
    }
    return { filledCount: filled, blankCount: blank };
  }, [fields, formValues]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    if (!selectedRowId) {
      setUnlockError('Please select your name from the dropdown list.');
      return;
    }
    if (!pidInput.trim()) {
      setUnlockError('Please enter your 8-digit Personal Number (PID).');
      return;
    }

    setUnlocking(true);
    try {
      const res = await fetch('/api/ggss-nab-proforma', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rowId: selectedRowId, pid: pidInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Verification failed.');
      }
      setFields(data.fields || []);
      setFormValues(data.record || {});
      setLastUpdated(data.lastUpdated || '');
      setVerifyToken(data.verifyToken || '');
      setFilterMode('all');
      setSaveMessage('');
      setSaveError('');
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Unable to unlock proforma.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleLock = () => {
    setVerifyToken('');
    setFields([]);
    setFormValues({});
    setLastUpdated('');
    setPidInput('');
    setSaveMessage('');
    setSaveError('');
    setUnlockError('');
  };

  const handleFieldChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (saveMessage) setSaveMessage('');
  };

  const handleSave = async () => {
    if (!verifyToken) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      const res = await fetch('/api/ggss-nab-proforma', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verifyToken, updates: formValues }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save updates.');
      }
      setFormValues(data.record || formValues);
      setLastUpdated(data.lastUpdated || '');
      setSaveMessage(data.message || 'Your NAB Proforma has been saved successfully.');
      void fetchDirectory();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save proforma.');
    } finally {
      setSaving(false);
    }
  };

  const handleAdminViewStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    if (!adminPassword.trim()) {
      setAdminError('Please enter admin password.');
      return;
    }
    setAdminLoading(true);
    try {
      const res = await fetch('/api/ggss-nab-proforma/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword, action: 'status' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to load admin status.');
      }
      setAdminSummary(data.summary);
      setAdminStaff(data.staff || []);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Admin request failed.');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleAdminExport = async () => {
    setAdminError('');
    if (!adminPassword.trim()) {
      setAdminError('Please enter admin password.');
      return;
    }
    setExporting(true);
    try {
      const res = await fetch('/api/ggss-nab-proforma/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword, action: 'export' }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Export failed.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Proforma_NAB_new_Updated.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to download Excel file.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f0f4f8] pb-24 print:bg-white print:pb-0">
      {/* Top School Header */}
      <header
        className="w-full border-b-4 border-[#c8a96e] text-white print:border-b-2 print:text-slate-900"
        style={{ background: 'linear-gradient(135deg, #1a3a6b 0%, #0f2347 100%)' }}
      >
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white p-1">
              <Image
                src="/images/ggssnishtar_mastersahib.png"
                alt="GGSS Nishtar Road Logo"
                width={48}
                height={48}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                GGSS Nishtar Road, Karachi
              </h1>
              <p className="text-xs text-blue-100 sm:text-sm print:text-slate-600">
                NAB Enquiry Proforma (1989–2020) — Staff Verification &amp; Update Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">
              SEMIS: 408070227 | KQ1170
            </span>
            {isUnlocked ? (
              <button
                type="button"
                onClick={handleLock}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <IoLockClosedOutline size={15} />
                Lock / Switch Staff
              </button>
            ) : (
              <Link
                href="/ggss-nishtar-road"
                className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                School Portal
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto mt-6 w-full max-w-5xl px-4 sm:px-6">
        {!isUnlocked ? (
          /* STATE 1: LOGIN / UNLOCK CARD */
          <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/70 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1a3a6b]/10 text-[#1a3a6b]">
                <IoShieldCheckmarkOutline size={24} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#0f2347]">
                  Verify &amp; Complete Your NAB Proforma
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Select your name from the list below and enter your 8-digit Personal Number (PID)
                  to view and complete your record.
                </p>
              </div>
            </div>

            {/* Bilingual Guidance Box */}
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800">
              <p className="font-bold text-[#0f2347]">Instructions for Staff Members:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <li>Select your full name from the dropdown menu.</li>
                <li>Enter your 8-digit Personal Number (PID) as your password.</li>
                <li>
                  Check all your details. Fields highlighted in amber are currently blank — please
                  fill them in if available, or correct any entry, then click Save.
                </li>
              </ul>
              <p
                dir="rtl"
                className="mt-3 border-t border-amber-200/80 pt-3 text-right text-sm leading-relaxed text-slate-800"
              >
                معزز اساتذہ کرام و اسٹاف ممبران: نیچے دی گئی فہرست سے اپنا نام منتخب کریں اور
                پاس ورڈ کی جگہ اپنا 8 ہندسوں پر مشتمل سرکاری پرسنل نمبر (PID) درج کر کے اپنا
                پروفارما اوپن کریں۔ پیلے رنگ سے نمایاں خالی خانوں کو پُر کریں یا موجودہ معلومات کی
                تصحیح کر کے Save بٹن دبائیں۔
              </p>
            </div>

            {dirError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <IoAlertCircleOutline size={18} className="shrink-0" />
                <span>{dirError}</span>
              </div>
            )}

            <form onSubmit={handleUnlock} autoComplete="off" className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="staff-select"
                  className="flex items-center justify-between gap-2 text-sm font-bold text-slate-800"
                >
                  <span>Staff Member Name</span>
                  <span dir="rtl" className="font-normal text-slate-500">
                    اپنا نام منتخب کریں
                  </span>
                </label>
                <select
                  id="staff-select"
                  value={selectedRowId}
                  onChange={(e) => {
                    setSelectedRowId(e.target.value);
                    setUnlockError('');
                  }}
                  disabled={loadingDir}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-sm focus:border-[#1a3a6b] focus:outline-none focus:ring-2 focus:ring-[#1a3a6b]/20"
                >
                  <option value="">
                    {loadingDir ? 'Loading staff list...' : '-- Select Your Name --'}
                  </option>
                  {directory.map((item) => (
                    <option key={item.rowId} value={item.rowId}>
                      {item.srNo.padStart(2, '0')}. {item.name}
                      {item.lastUpdated ? ' (Updated)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="nab-staff-pid-code"
                  className="flex items-center justify-between gap-2 text-sm font-bold text-slate-800"
                >
                  <span>Personal Number (PID)</span>
                  <span dir="rtl" className="font-normal text-slate-500">
                    پرسنل نمبر درج کریں
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="nab-staff-pid-code"
                    name="nab_staff_pid_code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    spellCheck={false}
                    style={
                      showPid
                        ? undefined
                        : ({ WebkitTextSecurity: 'disc' } as React.CSSProperties)
                    }
                    value={pidInput}
                    onChange={(e) => {
                      setPidInput(e.target.value);
                      setUnlockError('');
                    }}
                    placeholder="Enter your 8-digit Personal Number (PID)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm font-medium text-slate-900 shadow-sm focus:border-[#1a3a6b] focus:outline-none focus:ring-2 focus:ring-[#1a3a6b]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPid((v) => !v)}
                    aria-label={showPid ? 'Hide PID' : 'Show PID'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  >
                    {showPid ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                  </button>
                </div>
              </div>

              {unlockError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <IoAlertCircleOutline size={18} className="shrink-0" />
                  <span>{unlockError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={unlocking || loadingDir}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #1a3a6b, #2356a4)' }}
              >
                <IoLockOpenOutline size={18} />
                {unlocking ? 'Verifying...' : 'Unlock My Proforma'}
              </button>
            </form>
          </section>
        ) : (
          /* STATE 2: PERSONAL PROFORMA EDITOR */
          <div className="space-y-6">
            {/* Summary Bar */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-md sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-[#1a3a6b]/10 px-3 py-1 text-xs font-bold text-[#1a3a6b]">
                    Sr. No. {formValues.sr_no} | PID: {formValues.pid}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#0f2347]">
                    {formValues.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                    Last Updated:{' '}
                    <span className="font-semibold text-slate-800">
                      {lastUpdated || 'Not yet submitted online'}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 print:hidden">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-center">
                    <div className="text-lg font-extrabold text-emerald-700">{filledCount}</div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
                      Filled
                    </div>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-center">
                    <div className="text-lg font-extrabold text-amber-700">{blankCount}</div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                      Blank Fields
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter Pills */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 print:hidden">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      filterMode === 'all'
                        ? 'bg-[#1a3a6b] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    All Fields ({fields.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterMode('blank')}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      filterMode === 'blank'
                        ? 'bg-amber-600 text-white'
                        : 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    Only Blank Fields ({blankCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <IoPrintOutline size={16} />
                  Print My Copy
                </button>
              </div>
            </section>

            {/* Grouped Form Sections */}
            {SECTION_META.map((sec) => {
              const secFields = fields.filter((f) => {
                if (f.section !== sec.id) return false;
                if (filterMode === 'blank') {
                  return !f.locked && !f.optional && !String(formValues[f.key] ?? '').trim();
                }
                return true;
              });

              if (secFields.length === 0) return null;

              return (
                <section
                  key={sec.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:break-inside-avoid print:border-slate-300 print:shadow-none"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="text-base font-extrabold text-[#0f2347] sm:text-lg">
                      {sec.title}
                    </h3>
                    <span dir="rtl" className="text-sm font-semibold text-slate-600">
                      {sec.urduTitle}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {secFields.map((field) => {
                      const val = String(formValues[field.key] ?? '');
                      const isBlankRequired = !field.locked && !field.optional && !val.trim();

                      return (
                        <div
                          key={field.key}
                          className={`rounded-2xl border p-3.5 transition ${
                            field.multiline ? 'sm:col-span-2' : ''
                          } ${
                            field.locked
                              ? 'border-slate-200 bg-slate-50/80'
                              : isBlankRequired
                                ? 'border-amber-300 bg-amber-50/70'
                                : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <label
                              htmlFor={`field-${field.key}`}
                              className="text-xs font-bold leading-snug text-slate-800 sm:text-sm"
                            >
                              <span className="mr-1.5 inline-block rounded bg-[#1a3a6b]/10 px-1.5 py-0.5 text-[11px] font-extrabold text-[#1a3a6b]">
                                #{field.index + 1}
                              </span>
                              {field.label}
                            </label>

                            {field.locked ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                <IoLockClosedOutline size={11} />
                                Locked
                              </span>
                            ) : isBlankRequired ? (
                              <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                Blank — Please Fill
                              </span>
                            ) : field.optional ? (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                Optional
                              </span>
                            ) : null}
                          </div>

                          <p dir="rtl" className="mt-1 text-right text-xs text-slate-600">
                            {field.urduHint}
                          </p>

                          {field.multiline ? (
                            <textarea
                              id={`field-${field.key}`}
                              rows={2}
                              readOnly={field.locked}
                              value={val}
                              onChange={(e) => handleFieldChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className={`mt-2 w-full rounded-xl border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
                                field.locked
                                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-600'
                                  : 'border-slate-300 bg-white focus:border-[#1a3a6b] focus:ring-2 focus:ring-[#1a3a6b]/15'
                              }`}
                            />
                          ) : (
                            <input
                              id={`field-${field.key}`}
                              type="text"
                              readOnly={field.locked}
                              value={val}
                              onChange={(e) => handleFieldChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className={`mt-2 w-full rounded-xl border px-3 py-2 text-sm text-slate-900 focus:outline-none ${
                                field.locked
                                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-600'
                                  : 'border-slate-300 bg-white focus:border-[#1a3a6b] focus:ring-2 focus:ring-[#1a3a6b]/15'
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Save Confirmation / Error */}
            {saveMessage && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 print:hidden">
                <IoCheckmarkCircleOutline size={20} className="shrink-0" />
                <span>
                  {saveMessage} ({lastUpdated})
                </span>
              </div>
            )}
            {saveError && (
              <div className="flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 print:hidden">
                <IoAlertCircleOutline size={20} className="shrink-0" />
                <span>{saveError}</span>
              </div>
            )}

            {/* Sticky Action Bar */}
            <div className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  Review your entries carefully before saving to the official NAB Proforma sheet.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <IoPrintOutline size={18} />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #1a3a6b, #2356a4)' }}
                  >
                    <IoSaveOutline size={18} />
                    {saving ? 'Saving...' : 'Save & Submit Proforma'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Discreet Office Admin Section */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm print:hidden">
          <button
            type="button"
            onClick={() => setAdminOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-[#1a3a6b]"
          >
            <span>Office Admin: Completion Status &amp; Excel Download</span>
            <span>{adminOpen ? 'Hide' : 'Open'}</span>
          </button>

          {adminOpen && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <form onSubmit={handleAdminViewStatus} autoComplete="off" className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  name="nab_office_admin_key"
                  autoComplete="new-password"
                  data-lpignore="true"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter GGSS Office Admin Password"
                  className="min-w-[240px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1a3a6b] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={adminLoading}
                  className="rounded-xl bg-[#1a3a6b] px-4 py-2 text-sm font-bold text-white hover:bg-[#0f2347] disabled:opacity-60"
                >
                  {adminLoading ? 'Loading...' : 'View Status'}
                </button>
                <button
                  type="button"
                  onClick={handleAdminExport}
                  disabled={exporting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                >
                  <IoDownloadOutline size={16} />
                  {exporting ? 'Preparing...' : 'Download Updated Excel (.xlsx)'}
                </button>
              </form>

              {adminError && (
                <p className="mt-2 text-xs font-semibold text-red-600">{adminError}</p>
              )}

              {adminSummary && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-xl bg-slate-100 p-3 text-center">
                      <div className="text-lg font-extrabold text-slate-900">
                        {adminSummary.total}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600">Total Staff</div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-3 text-center">
                      <div className="text-lg font-extrabold text-emerald-700">
                        {adminSummary.updatedCount}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-800">
                        Submitted Online
                      </div>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3 text-center">
                      <div className="text-lg font-extrabold text-amber-700">
                        {adminSummary.pendingCount}
                      </div>
                      <div className="text-[11px] font-semibold text-amber-800">
                        Not Yet Submitted
                      </div>
                    </div>
                    <div className="rounded-xl bg-blue-50 p-3 text-center">
                      <div className="text-lg font-extrabold text-blue-700">
                        {adminSummary.completeCount}
                      </div>
                      <div className="text-[11px] font-semibold text-blue-800">
                        Zero Blank Fields
                      </div>
                    </div>
                  </div>

                  <div className="max-h-96 overflow-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-slate-100 text-slate-700">
                        <tr>
                          <th className="px-3 py-2">Sr.</th>
                          <th className="px-3 py-2">Name</th>
                          <th className="px-3 py-2">PID</th>
                          <th className="px-3 py-2">Blank Fields</th>
                          <th className="px-3 py-2">Last Updated</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {adminStaff.map((s) => (
                          <tr key={s.pid}>
                            <td className="px-3 py-2 font-semibold">{s.srNo}</td>
                            <td className="px-3 py-2 font-bold text-slate-900">{s.name}</td>
                            <td className="px-3 py-2 font-mono text-slate-600">{s.pid}</td>
                            <td className="px-3 py-2">
                              {s.missingCount === 0 ? (
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                                  Complete
                                </span>
                              ) : (
                                <span
                                  title={s.missingFields.join(', ')}
                                  className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800"
                                >
                                  {s.missingCount} blank
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {s.lastUpdated || 'Pending'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
