import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Project } from '@shared/schema';
import { Badge } from './ui-components';

// Fix for default marker icon in React Leaflet
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: iconUrl,
  iconRetinaUrl: iconRetinaUrl,
  shadowUrl: shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom Marker Component that handles selection
const ProjectMarker = ({ 
  project, 
  isSelected, 
  onClick 
}: { 
  project: Project; 
  isSelected: boolean; 
  onClick: (id: number) => void;
}) => {
  const map = useMap();

  useEffect(() => {
    if (isSelected) {
      map.flyTo([project.latitude, project.longitude], 13, {
        animate: true,
        duration: 1.5
      });
    }
  }, [isSelected, project.latitude, project.longitude, map]);

  // Create a custom icon for selected state
  const icon = useMemo(() => {
    if (isSelected) {
      return L.divIcon({
        className: 'custom-marker-selected',
        html: `<div style="
          background-color: var(--primary);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
          transform: translate(-50%, -50%);
        "></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
    }
    return DefaultIcon;
  }, [isSelected]);

  return (
    <Marker 
      position={[project.latitude, project.longitude]}
      icon={isSelected ? icon : DefaultIcon}
      eventHandlers={{
        click: () => {
          onClick(project.id);
          map.flyTo([project.latitude, project.longitude], 13);
        }
      }}
    >
      <Popup>
        <div className="p-1 min-w-[150px]">
          <h3 className="font-bold text-sm mb-1">{project.name}</h3>
          <Badge variant={project.status === 'Active' ? 'success' : 'default'} className="mb-2">
            {project.status}
          </Badge>
          <div className="text-xs text-muted-foreground">
            <p>Lat: {project.latitude.toFixed(4)}</p>
            <p>Long: {project.longitude.toFixed(4)}</p>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

interface MapComponentProps {
  projects: Project[];
  selectedProjectId: number | null;
  onProjectSelect: (id: number) => void;
}

export default function MapComponent({ projects, selectedProjectId, onProjectSelect }: MapComponentProps) {
  // Default center (San Francisco roughly) or calculate bounds
  const center: [number, number] = [37.7749, -122.4194];

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-border shadow-inner relative z-0">
       <MapContainer 
        center={center} 
        zoom={5} 
        style={{ height: "100%", width: "100%" }}
        className="bg-slate-100"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {projects.map((project) => (
          <ProjectMarker
            key={project.id}
            project={project}
            isSelected={project.id === selectedProjectId}
            onClick={onProjectSelect}
          />
        ))}
      </MapContainer>
    </div>
  );
}
