import { db } from "./db";
import { projects, type InsertProject, type Project, type ProjectQueryParams, type PaginatedResponse } from "@shared/schema";
import { eq, ilike, count, desc, asc, and } from "drizzle-orm";

export interface IStorage {
  getProjects(params: ProjectQueryParams): Promise<PaginatedResponse<Project>>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  createProjectsBulk(projectsData: InsertProject[]): Promise<void>;
  updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getProjects(params: ProjectQueryParams): Promise<PaginatedResponse<Project>> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (params.search) {
      conditions.push(ilike(projects.name, `%${params.search}%`));
    }
    if (params.status) {
      conditions.push(eq(projects.status, params.status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [countResult] = await db
      .select({ count: count() })
      .from(projects)
      .where(whereClause);
    
    const total = countResult ? countResult.count : 0;
    const totalPages = Math.ceil(total / limit);

    // Get data
    let query = db.select().from(projects).where(whereClause);
    
    // Sorting
    if (params.sortBy) {
      const sortColumn = projects[params.sortBy];
      if (sortColumn) {
        query = query.orderBy(
          params.sortOrder === 'desc' ? desc(sortColumn) : asc(sortColumn)
        );
      } else {
        query = query.orderBy(desc(projects.lastUpdated)); // Default sort
      }
    } else {
        query = query.orderBy(desc(projects.lastUpdated));
    }

    const items = await query.limit(limit).offset(offset);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async createProjectsBulk(projectsData: InsertProject[]): Promise<void> {
    await db.insert(projects).values(projectsData);
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }
}

export const storage = new DatabaseStorage();
