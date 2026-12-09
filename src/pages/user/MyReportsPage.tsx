import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useAuth } from '../../contexts/AuthContext';
import {
  getMyReports,
  getReportStatusHistory,
  getSignedReportImageUrl,
} from '../../services/supabase/dataService';
import type { CommunityReport, ReportStatusHistory } from '../../types/models';
import { REPORT_CATEGORIES, REPORT_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatDateTime, formatRelative } from '../../utils/format';

export function MyReportsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<CommunityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [selected, setSelected] = useState<CommunityReport | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<ReportStatusHistory[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErr(null);
    try {
      setRows(await getMyReports(user.id));
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load your reports.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetails = async (r: CommunityReport) => {
    setSelected(r);
    setImageUrl(null);
    setHistory([]);
    const [signed, hist] = await Promise.all([
      getSignedReportImageUrl(r.image_path),
      getReportStatusHistory(r.id).catch(() => []),
    ]);
    setImageUrl(signed);
    setHistory(hist);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="COMMUNITY PREPAREDNESS / MATI CITY"
        title="My Reports"
        subtitle="Track the verification status of incident reports you have submitted."
        actions={
          <Link to="/app/report-incident">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Report Incident</Button>
          </Link>
        }
      />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : err ? (
        <ErrorState message={err} onRetry={load} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="You have not submitted any reports yet"
          description="Help the Mati City community by reporting flooding, landslides, road damage, or unsafe areas."
          action={
            <Link to="/app/report-incident">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Report an Incident</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {rows.map((r) => (
            <div key={r.id} className="card flex flex-col justify-between gap-2.5 p-4 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={optionOf(REPORT_STATUS, r.status)?.tone}>{labelOf(REPORT_STATUS, r.status)}</Badge>
                  <span className="text-[11px] text-muted">{formatRelative(r.updated_at)}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-ink">{r.title}</h3>
                <p className="text-[12px] text-muted">
                  {labelOf(REPORT_CATEGORIES, r.category)} · {r.barangay?.name ?? 'Mati City'}
                </p>
                <p className="line-clamp-2 text-[13px] text-ink/90">{r.description}</p>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-2.5">
                <span className="text-[11px] text-muted">Submitted {formatDateTime(r.created_at)}</span>
                <Button variant="secondary" size="sm" onClick={() => void openDetails(r)} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View details
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Report Details'}
        subtitle={selected ? `${labelOf(REPORT_CATEGORIES, selected.category)} · ${selected.barangay?.name ?? 'Mati City'}` : undefined}
        size="lg"
      >
        {selected && (
          <div className="flex flex-col gap-4">
            <Badge tone={optionOf(REPORT_STATUS, selected.status)?.tone} className="w-fit">
              {labelOf(REPORT_STATUS, selected.status)}
            </Badge>
            <p className="rounded-[10px] bg-bg p-3.5 text-[13px] leading-6 text-ink">{selected.description}</p>
            {selected.admin_notes && (
              <div className="rounded-[10px] border border-line bg-tint-blue/40 p-3 text-[13px]">
                <p className="text-[11px] font-semibold uppercase text-deep-blue">Response desk note</p>
                <p className="mt-1 text-ink">{selected.admin_notes}</p>
              </div>
            )}
            {imageUrl && (
              <div className="overflow-hidden rounded-[10px] border border-line">
                <img src={imageUrl} alt="Uploaded report attachment" className="max-h-72 w-full object-contain bg-bg" />
              </div>
            )}
            {history.length > 0 && (
              <div className="border-t border-line pt-3">
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">Status updates</p>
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
