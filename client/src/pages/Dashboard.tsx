import { useState, useEffect } from "react";
import { format } from "date-fns";
import { 
  useProjects, 
  useCreateProject, 
  useUpdateProject, 
  useDeleteProject 
} from "@/hooks/use-projects";
import { 
  Card, 
  Button, 
  Input, 
  Select, 
  Badge, 
  Dialog 
} from "@/components/ui-components";
import { ProjectForm } from "@/components/ProjectForm";
import MapComponent from "@/components/MapComponent";
import { 
  Plus, 
  Search, 
  MapPin, 
  Filter, 
  MoreHorizontal, 
  Edit2, 
  Trash2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { type InsertProject, type Project } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  
  // State for Filters & Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "lastUpdated" | "status">("lastUpdated");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // State for UI Interaction
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Queries
  const { data, isLoading, isError } = useProjects({
    page,
    limit,
    search: search || undefined,
    status,
    sortBy,
    sortOrder
  });

  // Mutations
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const deleteMutation = useDeleteProject();

  // Debounced search (simple implementation)
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setSearch(debouncedSearch), 500);
    return () => clearTimeout(timer);
  }, [debouncedSearch]);

  // Handlers
  const handleCreate = async (data: InsertProject) => {
    try {
      await createMutation.mutateAsync(data);
      setIsCreateOpen(false);
      toast({ title: "Success", description: "Project created successfully" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: (err as Error).message });
    }
  };

  const handleUpdate = async (data: InsertProject) => {
    if (!editingProject) return;
    try {
      await updateMutation.mutateAsync({ id: editingProject.id, ...data });
      setEditingProject(null);
      toast({ title: "Success", description: "Project updated successfully" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: (err as Error).message });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await deleteMutation.mutateAsync(id);
      if (selectedProjectId === id) setSelectedProjectId(null);
      toast({ title: "Success", description: "Project deleted successfully" });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: (err as Error).message });
    }
  };

  const getStatusVariant = (status: string) => {
    switch(status) {
      case 'Active': return 'success';
      case 'Pending': return 'warning';
      case 'Maintenance': return 'destructive';
      case 'Completed': return 'default';
      default: return 'outline';
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30 flex flex-col">
      {/* Navbar */}
      <header className="bg-background border-b border-border sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display leading-tight">GeoDash</h1>
            <p className="text-xs text-muted-foreground font-medium">Project Visualization</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={() => setIsCreateOpen(true)} className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 mr-2" /> New Project
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-80px)] overflow-hidden">
        
        {/* Left Panel: Filters & Table */}
        <Card className="lg:col-span-5 xl:col-span-4 flex flex-col h-full overflow-hidden shadow-xl border-border/60">
          {/* Filters Area */}
          <div className="p-4 border-b border-border space-y-4 bg-card z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search projects..." 
                className="pl-9 bg-secondary/50 border-transparent focus:bg-background focus:border-primary"
                value={debouncedSearch}
                onChange={(e) => setDebouncedSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <div className="w-1/2">
                <Select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-secondary/50 border-transparent"
                >
                  <option value="all">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Maintenance">Maintenance</option>
                </Select>
              </div>
              <div className="w-1/2">
                <Select 
                  value={`${sortBy}-${sortOrder}`} 
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortBy(field as any);
                    setSortOrder(order as any);
                  }}
                  className="bg-secondary/50 border-transparent"
                >
                  <option value="lastUpdated-desc">Newest First</option>
                  <option value="lastUpdated-asc">Oldest First</option>
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="status-asc">Status</option>
                </Select>
              </div>
            </div>
          </div>

          {/* Table Area */}
          <div className="flex-1 overflow-auto bg-card">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-48 gap-3 text-muted-foreground">
                <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-sm font-medium">Loading projects...</p>
              </div>
            ) : isError ? (
              <div className="flex items-center justify-center h-48 text-destructive font-medium">
                Failed to load data
              </div>
            ) : data?.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Filter className="w-8 h-8 opacity-50" />
                </div>
                <p>No projects found matching filters.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-background/95 backdrop-blur z-10 shadow-sm">
                  <tr className="border-b border-border text-left">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Project</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data?.items.map((project) => (
                    <tr 
                      key={project.id}
                      onClick={() => setSelectedProjectId(project.id)}
                      className={`
                        group transition-colors cursor-pointer hover:bg-muted/50
                        ${selectedProjectId === project.id ? 'bg-primary/5 hover:bg-primary/10 border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'}
                      `}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {project.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 flex gap-2">
                           <span>{format(new Date(project.lastUpdated), 'MMM d, yyyy')}</span>
                           <span className="opacity-50">•</span>
                           <span>{project.latitude.toFixed(2)}, {project.longitude.toFixed(2)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(project.status) as any}>
                          {project.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={(e) => { e.stopPropagation(); setEditingProject(project); }}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                            onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          <div className="p-3 border-t border-border bg-muted/20 flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium pl-1">
              Page {data?.page} of {data?.totalPages} ({data?.total} items)
            </span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                disabled={!data || page >= data.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Right Panel: Map */}
        <div className="lg:col-span-7 xl:col-span-8 h-full min-h-[400px]">
          <Card className="h-full shadow-xl border-border/60 overflow-hidden relative group">
            <MapComponent 
              projects={data?.items || []} 
              selectedProjectId={selectedProjectId}
              onProjectSelect={setSelectedProjectId}
            />
            {/* Optional Overlay Info */}
            {selectedProjectId && (
              <div className="absolute top-4 right-4 z-[400] bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/20 max-w-xs animate-in slide-in-from-top-4 duration-300">
                 {(() => {
                   const p = data?.items.find(i => i.id === selectedProjectId);
                   if (!p) return null;
                   return (
                     <div>
                       <h3 className="font-bold text-lg">{p.name}</h3>
                       <div className="flex gap-2 mt-2 mb-3">
                         <Badge variant={getStatusVariant(p.status) as any}>{p.status}</Badge>
                         <span className="text-xs text-muted-foreground py-0.5">ID: {p.id}</span>
                       </div>
                       <div className="text-xs space-y-1 text-muted-foreground">
                          <p>Lat: {p.latitude}</p>
                          <p>Long: {p.longitude}</p>
                          <p>Updated: {format(new Date(p.lastUpdated), 'PPP')}</p>
                       </div>
                     </div>
                   );
                 })()}
              </div>
            )}
          </Card>
        </div>
      </main>

      {/* Modals */}
      <Dialog 
        open={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        title="Create New Project"
      >
        <ProjectForm 
          onSubmit={handleCreate} 
          onCancel={() => setIsCreateOpen(false)} 
        />
      </Dialog>

      <Dialog 
        open={!!editingProject} 
        onClose={() => setEditingProject(null)} 
        title="Edit Project"
      >
        <ProjectForm 
          initialData={editingProject || undefined}
          onSubmit={handleUpdate} 
          onCancel={() => setEditingProject(null)} 
        />
      </Dialog>
    </div>
  );
}
