import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.tasks.list.path, async (req, res) => {
    const allTasks = await storage.getTasks();
    res.json(allTasks);
  });

  app.get(api.tasks.get.path, async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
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

  app.put(api.tasks.update.path, async (req, res) => {
    try {
      const input = api.tasks.update.input.parse(req.body);
      const updated = await storage.updateTask(Number(req.params.id), input);
      if (!updated) {
        return res.status(404).json({ message: 'Task not found' });
      }
      res.json(updated);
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

  app.delete(api.tasks.delete.path, async (req, res) => {
    await storage.deleteTask(Number(req.params.id));
    res.json({ success: true });
  });

  // Seed data function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  try {
    const existingTasks = await storage.getTasks();
    if (existingTasks.length === 0) {
      await storage.createTask({
        title: "Welcome to Task Manager",
        description: "This is your first task. You can edit or delete it.",
        status: "Pending"
      });
      await storage.createTask({
        title: "Migrate database",
        description: "Migrate the backend from SQLite to PostgreSQL.",
        status: "In Progress"
      });
      await storage.createTask({
        title: "Review PR #42",
        description: "Check the PR for the new frontend components.",
        status: "Completed"
      });
    }
  } catch (err) {
    console.error("Failed to seed database:", err);
  }
}
