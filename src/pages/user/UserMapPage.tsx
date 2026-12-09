import { PageHeader } from '../../components/common/Common';
import { MapWorkspace } from '../../components/maps/MapWorkspace';

export function UserMapPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="MATI CITY / COMMUNITY PREPAREDNESS"
        title="Disaster Map"
        subtitle="Explore evacuation centers, food and water locations, and reported affected areas in Mati City."
      />
      <MapWorkspace mode="user" />
    </div>
  );
}
