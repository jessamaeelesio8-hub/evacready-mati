import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  AlertTriangle,
  ShoppingCart,
  Droplets,
  FileText,
  ArrowRight,
  CloudRain,
} from 'lucide-react';
import { PageHeader, AlertBanner, KpiCard, OfflineBanner } from '../../components/common/Common';
import { DisasterMap } from '../../components/maps/DisasterMap';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Feedback';
import { useAuth } from '../../contexts/AuthContext';
import { useMapData } from '../../hooks/useMapData';
import { EMPTY_SUMMARY, getAnnouncements, getDashboardSummary } from '../../services/supabase/dataService';
import type { Announcement, DashboardSummary } from '../../types/models';
import { PRIORITIES, optionOf } from '../../utils/constants';
import { formatRelative, pad2 } from '../../utils/format';

export function UserHomePage() {
  const { profile } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const { centers, stores, areas, supplies, isStale, cachedAt } = useMapData(false);

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardSummary(), getAnnouncements()])
      .then(([sumRes, annRes]) => {
        if (!active) return;
        setSummary(sumRes.data);
        setAnnouncements(annRes.data.filter((a) => a.status === 'published').slice(0, 3));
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
        eyebrow="MATI CITY / COMMUNITY PREPAREDNESS"
        title={profile?.full_name ? `Welcome, ${profile.full_name}` : 'Welcome to EvacReady Mati'}
        subtitle="Find nearby evacuation centers, essential supplies, hazard updates, and emergency notices."
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_240px]">
        <AlertBanner
          title={urgentAlert ? urgentAlert.title : 'No active emergency alerts'}
          description={
            urgentAlert
              ? urgentAlert.body.slice(0, 120)
              : 'Stay prepared and check official Mati City advisories regularly.'
          }
          actionTo="/app/announcements"
        />
        <div className="card flex items-center gap-3 px-4 py-2.5">
          <CloudRain className="h-5 w-5 shrink-0 text-info" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-ink">Mati City</p>
            <p className="text-[11px] text-muted">Confirm weather via PAGASA</p>
          </div>
        </div>
      </div>

      {/* Map preview + Announcements */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        <DisasterMap
          centers={centers}
          stores={stores}
          areas={areas}
          supplies={supplies}
          heightClass="h-[320px] md:h-[360px]"
          compactLegend
          headerAction={
            <Link
              to="/app/map"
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
              <Skeleton className="h-28 w-full" />
            ) : announcements.length === 0 ? (
              <p className="text-[13px] text-muted">No announcements published right now.</p>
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
                      <p className="text-[11px] text-muted">{formatRelative(a.published_at ?? a.created_at)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <Link to="/app/announcements">
            <Button variant="secondary" size="sm" fullWidth rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              All announcements
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Resource Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={<Building2 className="h-4 w-4" />}
          iconBg="bg-navy"
          value={pad2(summary.total_centers)}
          label="Evacuation centers"
          sublabel={`${summary.available_centers} available`}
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
      </div>

      {/* Quick Actions */}
      <div className="card p-4 shadow-[var(--shadow-card)]">
        <h2 className="text-card-title text-ink">Quick actions</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/app/evacuation-centers">
            <Button variant="secondary" fullWidth leftIcon={<Building2 className="h-4 w-4" />}>
              Find Evacuation Center
            </Button>
          </Link>
          <Link to="/app/food-water?type=food">
            <Button variant="secondary" fullWidth leftIcon={<ShoppingCart className="h-4 w-4" />}>
              Find Food
            </Button>
          </Link>
          <Link to="/app/food-water?type=water">
            <Button variant="secondary" fullWidth leftIcon={<Droplets className="h-4 w-4" />}>
              Find Drinking Water
            </Button>
          </Link>
          <Link to="/app/report-incident">
            <Button fullWidth leftIcon={<FileText className="h-4 w-4" />}>
              Report an Incident
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
