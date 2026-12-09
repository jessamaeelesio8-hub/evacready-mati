import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  ShoppingCart,
  Droplets,
  FileText,
  ArrowRight,
  CloudRain,
} from 'lucide-react';
import { PageHeader, AlertBanner, KpiCard, OfflineBanner } from '../../components/common/Common';
import { DisasterMap } from '../../components/maps/DisasterMap';
import { ResourceAvailabilityChart, HazardBreakdownChart } from '../../components/charts/DashboardCharts';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Feedback';
import { useMapData } from '../../hooks/useMapData';
import {
  EMPTY_SUMMARY,
  getActivityLogs,
  getAnnouncements,
  getCommunityReports,
  getDashboardSummary,
} from '../../services/supabase/dataService';
import type { ActivityLog, Announcement, CommunityReport, DashboardSummary } from '../../types/models';
import { PRIORITIES, REPORT_STATUS, labelOf, optionOf } from '../../utils/constants';
import { formatRelative, pad2 } from '../../utils/format';

export function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { centers, stores, areas, supplies, isStale, cachedAt } = useMapData(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDashboardSummary(),
      getAnnouncements(),
      getCommunityReports().catch(() => []),
      getActivityLogs().catch(() => []),
    ])
      .then(([sumRes, annRes, repRes, logRes]) => {
        if (!active) return;
        setSummary(sumRes.data);
        setAnnouncements(annRes.data.filter((a) => a.status === 'published').slice(0, 3));
        setReports(repRes.slice(0, 4));
        setLogs(logRes.slice(0, 5));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const urgentAlert = announcements.find((a) => a.priority === 'urgent') ?? announcements[0];

  return (
    <div className="flex flex-col gap-4">
      <OfflineBanner isStale={isStale} cachedAt={cachedAt} />

      <PageHeader
        eyebrow="MATI CITY / RESPONSE OPERATIONS"
        title="Response Dashboard"
        subtitle="Monitor shelters, hazards, community reports, and essential supplies."
        badge="Live Database"
      />

      {/* Alert banner + Weather info card (matches Figma desktop/tablet layout) */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_240px]">
        <AlertBanner
          title={urgentAlert ? urgentAlert.title : 'No active emergency alerts'}
          description={
            urgentAlert
              ? urgentAlert.body.slice(0, 120)
              : 'Publish an urgent announcement from Announcements to notify Mati City residents.'
          }
          actionTo="/admin/announcements"
        />
        <div className="card flex items-center gap-3 px-4 py-2.5">
          <CloudRain className="h-5 w-5 shrink-0 text-info" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-ink">Mati City</p>
            <p className="text-[11px] text-muted">Monitor PAGASA for live weather</p>
          </div>
        </div>
      </div>

      {/* Main Map + Emergency Announcements panel */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        <DisasterMap
          centers={centers}
          stores={stores}
          areas={areas}
          supplies={supplies}
          reports={reports}
          heightClass="h-[320px] md:h-[360px]"
          compactLegend
          headerAction={
            <Link
              to="/admin/map"
              className="inline-flex items-center gap-1 rounded-[8px] bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-bg"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              Open map
            </Link>
          }
        />

        <div className="card flex flex-col justify-between gap-3 p-4 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-3">
            <h2 className="text-card-title text-ink">Emergency announcements</h2>
            {loading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : announcements.length === 0 ? (
              <p className="text-[13px] text-muted">No published announcements yet.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {announcements.map((a) => {
                  const p = optionOf(PRIORITIES, a.priority);
                  return (
                    <div key={a.id} className="flex flex-col gap-1 border-b border-line pb-2.5 last:border-b-0 last:pb-0">
                      <Badge tone={p?.tone} className="w-fit uppercase">
                        {p?.label}
                      </Badge>
                      <p className="text-[13px] font-semibold leading-5 text-ink">{a.title}</p>
                      <p className="text-[11px] text-muted">
                        {a.is_sample ? 'Sample · ' : ''}
                        {formatRelative(a.published_at ?? a.created_at)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <Link to="/admin/announcements">
            <Button variant="secondary" size="sm" fullWidth rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              All announcements
            </Button>
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          icon={<Building2 className="h-4 w-4" />}
          iconBg="bg-navy"
          value={pad2(summary.total_centers)}
          label="Evacuation centers"
          sublabel={`${summary.available_centers} available`}
        />
        <KpiCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          iconBg="bg-success"
          value={pad2(summary.available_centers)}
          label="Available centers"
          sublabel="Open for intake"
        />
        <KpiCard
          icon={<AlertTriangle className="h-4 w-4" />}
          iconBg="bg-emergency"
          value={pad2(summary.affected_areas)}
          label="Affected areas"
          sublabel={`${summary.high_risk_areas} high-risk`}
        />
        <KpiCard
          icon={<ShoppingCart className="h-4 w-4" />}
          iconBg="bg-[#b45309]"
          value={pad2(summary.food_stores)}
          label="Food stores"
          sublabel="Groceries & markets"
        />
        <KpiCard
          icon={<Droplets className="h-4 w-4" />}
          iconBg="bg-info"
          value={pad2(summary.water_stations)}
          label="Water stations"
          sublabel="Refilling & suppliers"
        />
        <KpiCard
          icon={<FileText className="h-4 w-4" />}
          iconBg="bg-relief"
          value={pad2(summary.pending_reports)}
          label="Pending reports"
          sublabel="Needs review"
        />
      </div>

      {/* Bottom 3-column analytics row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent Community Reports */}
        <div className="card flex flex-col justify-between gap-3 p-4 shadow-[var(--shadow-card)]">
          <div>
            <h2 className="text-card-title text-ink">Recent community reports</h2>
            {reports.length === 0 ? (
              <p className="mt-3 text-[13px] text-muted">No community reports submitted yet.</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5">
                {reports.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate text-ink">{r.title}</span>
                    <Badge tone={optionOf(REPORT_STATUS, r.status)?.tone}>{labelOf(REPORT_STATUS, r.status)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/admin/community-reports">
            <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Review reports
            </Button>
          </Link>
        </div>

        <ResourceAvailabilityChart summary={summary} />
        <HazardBreakdownChart summary={summary} />
      </div>

      {/* Recent Activity */}
      <div className="card p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-card-title text-ink">Recent activity</h2>
          <Link to="/admin/activity-logs" className="text-[12px] font-semibold text-deep-blue hover:underline">
            View all logs
          </Link>
        </div>
        {logs.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted">No administrative actions recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {logs.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[13px]">
                <div className="min-w-0">
                  <span className="font-semibold text-ink">{l.action}</span>
                  {l.record_label && <span className="text-muted"> · {l.record_label}</span>}
                </div>
                <span className="text-[11px] text-muted">{formatRelative(l.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
