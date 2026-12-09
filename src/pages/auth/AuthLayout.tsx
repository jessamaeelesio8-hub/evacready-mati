import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo, SetupNotice } from '../../components/common/Common';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-bg lg:grid-cols-12">
      {/* Left branding panel on desktop */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-center bg-navy px-12 py-14 text-white">
        <BrandLogo dark />
        <p className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-nav-text/80">
          City Disaster Preparedness
        </p>
        <h1 className="mt-3 text-[40px] font-bold leading-[1.15] tracking-tight">
          Be Prepared. Stay Safe. Stay Informed.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-6 text-nav-text">
          Find evacuation centers, view affected areas, and stay informed about emergency resources in Mati City, Davao
          Oriental.
        </p>
        <p className="mt-10 text-[12px] text-nav-text/70">
          Information platform only · Does not replace official emergency services.
        </p>
      </div>

      {/* Right form container */}
      <div className="flex flex-col items-center justify-center px-4 py-8 md:px-8 lg:col-span-7">
        <div className="w-full max-w-[460px]">
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>
          <SetupNotice />
          <div className="card mt-3 p-6 shadow-[var(--shadow-card)] md:p-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-line px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-bg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
            <h2 className="mt-5 text-[24px] font-semibold leading-8 text-navy">{title}</h2>
            <p className="mt-1 text-[13px] text-muted">{subtitle}</p>
            <div className="mt-5">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
