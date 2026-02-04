Project Description:React Geo Data Dashboard is a web application built with modern React practices to visualize spatial and tabular project data in an interactive and user-friendly way. It presents project details in a sortable and filterable table alongside an interactive map powered by Leaflet. The dashboard synchronizes table rows and map markers, allowing users to easily explore location-based data. The application is optimized to handle large datasets efficiently using React hooks and local state management.


Project Structure:
```react-geo-data-dashboard/
│
├── public/
│   └── index.html
│
├── src/
│   ├── api/
│   │   └── geoDataService.js        # Mock API / data fetching logic
│   │
│   ├── components/
│   │   ├── DataTable/
│   │   │   ├── DataTable.jsx        # Table UI logic
│   │   │   └── DataTable.css
│   │   │
│   │   ├── MapView/
│   │   │   ├── MapView.jsx          # Leaflet map & markers
│   │   │   └── MapView.css
│   │   │
│   │   ├── Filters/
│   │   │   ├── Filters.jsx          # Sorting & filtering UI
│   │   │   └── Filters.css
│   │   │
│   │   └── Pagination/
│   │       ├── Pagination.jsx
│   │       └── Pagination.css
│   │
│   ├── hooks/
│   │   └── useGeoData.js             # Custom hook for data handling
│   │
│   ├── utils/
│   │   ├── sortUtils.js              # Sorting helper functions
│   │   └── filterUtils.js            # Filtering helper functions
│   │
│   ├── pages/
│   │   └── Dashboard.jsx             # Main dashboard container
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── mock-data/
│   └── geoData.json                  # Provided mock API JSON
│
├── screenshots/
│   └── dashboard.png                 # UI screenshots / recording
│
├── README.md                         # Project explanation & decisions
├── package.json
├── vite.config.js (or craco.config.js)
└── .gitignore```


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
🌟 Benefits of the Project

Interactive Data Visualization
Combines tabular data with a map view, making it easy to understand and analyze location-based information visually.

Efficient Handling of Large Datasets
Optimized to manage 5,000+ records smoothly using pagination, memoization, and efficient rendering techniques.

Seamless Map–Table Synchronization
Selecting a table row highlights the corresponding map marker and vice versa, improving user experience and data exploration.

Clean and Scalable Architecture
Follows a well-structured folder organization with clear separation of UI, data logic, and utilities for easy maintenance and extension.

Modern React Best Practices
Built entirely with functional components and React hooks, demonstrating up-to-date frontend development skills.

Flexible UI Customization
Supports integration with UI libraries like MUI or Ant Design, allowing consistent styling and better accessibility.

Real-World Use Case Ready
Suitable for applications such as project tracking, logistics monitoring, urban planning, and location-based analytics.
