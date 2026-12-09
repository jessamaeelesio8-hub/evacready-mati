import { PageHeader } from '../../components/common/Common';
import { MapWorkspace } from '../../components/maps/MapWorkspace';

export function AdminMapPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="MATI CITY / RESPONSE OPERATIONS"
        title="Disaster Map"
        subtitle="Inspect evacuation centers, affected areas, food and water locations, relief resources, and community reports."
      />
      <MapWorkspace mode="admin" />
    </div>
  );
}
