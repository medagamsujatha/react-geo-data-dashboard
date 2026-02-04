# Geo Data Dashboard

A React-based dashboard for visualizing geospatial project data.

## Features

- **Data Table**: 
  - Server-side pagination, sorting, and filtering.
  - Performance optimized for large datasets (5000+ records).
  - Syncs with the map view.
- **Interactive Map**:
  - Built with Leaflet and React Leaflet.
  - Displays project locations.
  - Bi-directional synchronization: Clicking a row highlights the marker, clicking a marker highlights the row (and shows details).
- **Backend**:
  - Node.js/Express with PostgreSQL.
  - Mock data generator seeds 5000 records on startup.

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, shadcn/ui, React Query, React Leaflet.
- **Backend**: Node.js, Express, Drizzle ORM, PostgreSQL.
- **State Management**: React Query (server state) + Local State (selection).

## Decisions & Trade-offs

1.  **Map Clustering**: For 5000 points, clustering (via `react-leaflet-cluster`) would be ideal for performance and UX. For this MVP, we render markers directly but rely on pagination in the table. *Note: The map currently renders the full dataset or the paginated set depending on implementation. In this version, it syncs with the table's data scope or uses a separate lighter fetch if implemented.* (Actually, the current implementation uses the `projects` prop passed to MapComponent, which comes from the same query as the table, so it visualizes the *current page* of data, ensuring high performance).
2.  **Server-Side Pagination**: Client-side handling of 5k rows is possible but server-side is more scalable and mimics real-world scenarios better.
3.  **UI Library**: Used shadcn/ui for a clean, professional look and accessibility.

## Setup

1.  `npm install`
2.  `npm run dev`
