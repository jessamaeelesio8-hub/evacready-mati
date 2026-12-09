import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo, PageHeader, SetupNotice } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { MapWorkspace } from '../../components/maps/MapWorkspace';
import { useAuth } from '../../contexts/AuthContext';

export function PublicMapPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  return (
    <div className="min-h-[100dvh] bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link to="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Home
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/app'}>
                <Button size="sm">Dashboard</Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button size="sm">Login</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-5 md:px-6">
        <SetupNotice />
        <PageHeader
          eyebrow="MATI CITY / PUBLIC MAP"
          title="Disaster Map"
          subtitle="Explore evacuation centers, food and water locations, and reported affected areas across Mati City."
          badge="Public View"
        />
        <MapWorkspace mode="public" />
      </main>
    </div>
  );
}
