## Packages
react-leaflet | For the interactive map component
leaflet | Core mapping library
lucide-react | Beautiful icons
date-fns | For date formatting
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes safely

## Notes
The map implementation requires `leaflet.css` to be imported in `index.css` or the main entry point.
We will use OpenStreetMap tiles for the map layer.
Data synchronization between table and map will be handled via a shared state for `selectedProjectId`.
Pagination is server-side as per the API contract.
