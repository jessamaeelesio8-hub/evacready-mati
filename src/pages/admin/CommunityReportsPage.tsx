import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Field, Select, Textarea } from '../../components/ui/FormFields';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Pagination, Skeleton } from '../../components/ui/Feedback';
import { useBarangays } from '../../hooks/useBarangays';
import { useToast } from '../../contexts/ToastContext';
import {
  getCommunityReports,
  getReportStatusHistory,
  getSignedReportImageUrl,
  updateReportStatus,
} from '../../services/supabase/dataService';
import type { CommunityReport, ReportStatus, ReportStatusHistory } from '../../types/models';
import { REPORT_CATEGORIES, REPORT_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatDateTime, formatRelative } from '../../utils/format';

const PAGE_SIZE = 10;

export function CommunityReportsPage() {
  const barangays = useBarangays();
  const { success, error: toastError } = useToast();
  const [rows, setRows] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [barangayFilter, setBarangayFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<CommunityReport | null>(null);
  const [nextStatus, setNextStatus] = useState<ReportStatus>('under_review');
  const [adminNotes, setAdminNotes] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<ReportStatusHistory[]>([]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const data = await getCommunityReports();
      setRows(data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load community reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openReport = async (r: CommunityReport) => {
    setSelected(r);
    setNextStatus(r.status);
    setAdminNotes(r.admin_notes ?? '');
    setImageUrl(null);
    setHistory([]);
    const [signed, hist] = await Promise.all([
      getSignedReportImageUrl(r.image_path),
      getReportStatusHistory(r.id).catch(() => []),
    ]);
    setImageUrl(signed);
    setHistory(hist);
  };

  const handleStatusSave = async (overrideStatus?: ReportStatus) => {
    if (!selected) return;
    const statusToSave = overrideStatus ?? nextStatus;
    setSaving(true);
    try {
      await updateReportStatus(selected.id, statusToSave, adminNotes.trim() || null);
      success('Report updated', `Status changed to ${labelOf(REPORT_STATUS, statusToSave)}.`);
      setSelected(null);
      await load();
    } catch (e) {
      toastError('Update failed', e instanceof Error ? e.message : 'Unable to update report.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (barangayFilter && String(r.barangay_id) !== barangayFilter) return false;
      if (q && !`${r.title} ${r.description} ${r.barangay?.name ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, search, statusFilter, barangayFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="RESPONSE OPERATIONS / MATI CITY"
        title="Community Reports"
        subtitle="Triage, review, verify, and resolve incident reports submitted by Mati City residents."
      />

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reports"
            className="w-full min-h-[40px] rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Statuses</option>
            {REPORT_STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => {
              setBarangayFilter(e.target.value);
              setPage(1);
            }}
            className="min-h-[40px] rounded-[8px] border border-line bg-surface px-3 text-[12px] font-semibold text-ink"
          >
            <option value="">All Barangays</option>
            {barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No community reports" description="Resident incident reports will appear here for review." />
      ) : (
        <>
          <div className="card hidden overflow-x-auto md:block shadow-[var(--shadow-card)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-bg/70 text-[12px] font-semibold text-deep-blue">
                  <th className="px-4 py-3">Report</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[13px]">
                {paged.map((r) => (
                  <tr key={r.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-semibold text-ink">
                      <div>{r.title}</div>
                      <div className="text-[11px] font-normal text-muted">
                        By {r.reporter?.full_name ?? 'Resident'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{labelOf(REPORT_CATEGORIES, r.category)}</td>
                    <td className="px-4 py-3 text-muted">{r.barangay?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={optionOf(REPORT_STATUS, r.status)?.tone}>{labelOf(REPORT_STATUS, r.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatRelative(r.updated_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="secondary" size="sm" onClick={() => void openReport(r)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {paged.map((r) => (
              <div key={r.id} className="card flex flex-col gap-2 p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={optionOf(REPORT_STATUS, r.status)?.tone}>{labelOf(REPORT_STATUS, r.status)}</Badge>
                  <span className="text-[11px] text-muted">{formatRelative(r.updated_at)}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-ink">{r.title}</h3>
                <p className="text-[12px] text-muted">
                  {labelOf(REPORT_CATEGORIES, r.category)} · {r.barangay?.name}
                </p>
                <Button variant="secondary" size="sm" onClick={() => void openReport(r)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Review report
                </Button>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
        </>
      )}

      {/* Report Review Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Report Details'}
        subtitle={
          selected
            ? `${labelOf(REPORT_CATEGORIES, selected.category)} · ${selected.barangay?.name ?? 'Mati City'} · Submitted ${formatDateTime(selected.created_at)}`
            : undefined
        }
        size="lg"
      >
        {selected && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={optionOf(REPORT_STATUS, selected.status)?.tone}>
                {labelOf(REPORT_STATUS, selected.status)}
              </Badge>
              <span className="text-[12px] text-muted">
                Reporter: {selected.reporter?.full_name ?? 'Resident'} ({selected.reporter?.email ?? '—'})
              </span>
            </div>

            <p className="rounded-[10px] bg-bg p-3.5 text-[13px] leading-6 text-ink">{selected.description}</p>

            {selected.latitude != null && selected.longitude != null && (
              <p className="text-[12px] text-muted">
                Map location:{' '}
                <span className="font-mono text-ink">
                  {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}
                </span>
              </p>
            )}

            {imageUrl && (
              <div className="overflow-hidden rounded-[10px] border border-line">
                <img src={imageUrl} alt="Supporting incident evidence" className="max-h-72 w-full object-contain bg-bg" />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <Field label="Update status">
                <Select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ReportStatus)}>
                  {REPORT_STATUS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="flex items-end gap-2">
                <Button
                  size="sm"
                  onClick={() => void handleStatusSave('verified')}
                  loading={saving}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                >
                  Quick Verify
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => void handleStatusSave('rejected')}
                  loading={saving}
                  leftIcon={<XCircle className="h-4 w-4" />}
                >
                  Reject
                </Button>
              </div>
            </div>

            <Field label="Review notes">
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Optional verification notes recorded in status history"
              />
            </Field>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button onClick={() => void handleStatusSave()} loading={saving}>
                Save status
              </Button>
            </div>

            {history.length > 0 && (
              <div className="border-t border-line pt-3">
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">Status history</p>
                <ul className="flex flex-col gap-1.5 text-[12px]">
                  {history.map((h) => (
                    <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-bg px-3 py-1.5">
                      <span>
                        <strong className="text-ink">{labelOf(REPORT_STATUS, h.new_status)}</strong>
                        {h.note && <span className="text-muted"> — {h.note}</span>}
                      </span>
                      <span className="text-[11px] text-muted">{formatDateTime(h.changed_at)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
