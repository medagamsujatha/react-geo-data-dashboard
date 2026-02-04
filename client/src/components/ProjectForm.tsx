import { useState, useEffect } from "react";
import { Button, Input, Select } from "./ui-components";
import { type InsertProject, type Project } from "@shared/schema";

interface ProjectFormProps {
  initialData?: Project;
  onSubmit: (data: InsertProject) => Promise<void>;
  onCancel: () => void;
}

export function ProjectForm({ initialData, onSubmit, onCancel }: ProjectFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<InsertProject>>({
    name: initialData?.name || "",
    status: initialData?.status || "Pending",
    latitude: initialData?.latitude || 0,
    longitude: initialData?.longitude || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Validate and coerce types if necessary before sending
      await onSubmit({
        name: formData.name!,
        status: formData.status!,
        latitude: Number(formData.latitude),
        longitude: Number(formData.longitude),
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">Project Name</label>
        <Input 
          required
          placeholder="Enter project name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Latitude</label>
          <Input 
            required
            type="number"
            step="any"
            placeholder="e.g. 34.0522"
            value={formData.latitude}
            onChange={(e) => setFormData(prev => ({ ...prev, latitude: parseFloat(e.target.value) }))}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Longitude</label>
          <Input 
            required
            type="number"
            step="any"
            placeholder="e.g. -118.2437"
            value={formData.longitude}
            onChange={(e) => setFormData(prev => ({ ...prev, longitude: parseFloat(e.target.value) }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">Status</label>
        <Select 
          value={formData.status}
          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
        >
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Maintenance">Maintenance</option>
        </Select>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? "Save Changes" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}
