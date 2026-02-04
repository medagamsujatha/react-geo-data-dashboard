import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seeding logic
  async function seedDatabase() {
    try {
      const existing = await storage.getProjects({ limit: 1, page: 1 });
      if (existing.total === 0) {
        console.log("Seeding database with 5000 projects...");
        const statuses = ['Active', 'Pending', 'Completed', 'Maintenance'];
        const batchSize = 1000;
        
        for (let i = 0; i < 5000; i += batchSize) {
            const batch = [];
            for (let j = 0; j < batchSize; j++) {
                // Generate points roughly over the US
                const lat = 25 + Math.random() * 25; 
                const lng = -125 + Math.random() * 55;
                
                batch.push({
                    name: `Station ${i + j + 1}`,
                    latitude: lat,
                    longitude: lng,
                    status: statuses[Math.floor(Math.random() * statuses.length)],
                });
            }
            await storage.createProjectsBulk(batch);
            console.log(`Seeded batch ${i / batchSize + 1}`);
        }
        console.log("Seeding complete.");
      }
    } catch (err) {
      console.error("Error seeding database:", err);
    }
  }

  // Run seeding
  seedDatabase();


  // API Routes
  app.get(api.projects.list.path, async (req, res) => {
    try {
        const input = api.projects.list.input.parse(req.query);
        const result = await storage.getProjects(input);
        res.json(result);
    } catch (err) {
        console.error(err);
        if (err instanceof z.ZodError) {
            res.status(400).json({ message: "Invalid query parameters" });
        } else {
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
  });

  app.get(api.projects.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const project = await storage.getProject(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.projects.update.path, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
        
        const input = api.projects.update.input.parse(req.body);
        const project = await storage.updateProject(id, input);
        if (!project) return res.status(404).json({ message: "Project not found" });
        
        res.json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    const existing = await storage.getProject(id);
    if (!existing) return res.status(404).json({ message: "Project not found" });

    await storage.deleteProject(id);
    res.status(204).send();
  });

  return httpServer;
}
