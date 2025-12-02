import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  insertUserScheduleSchema, 
  insertFeedbackSchema,
  insertAcademicEventSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/buses", async (req, res) => {
    try {
      const buses = await storage.getAllBuses();
      res.json(buses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch buses" });
    }
  });

  app.get("/api/buses/:id", async (req, res) => {
    try {
      const bus = await storage.getBus(req.params.id);
      if (!bus) {
        return res.status(404).json({ error: "Bus not found" });
      }
      res.json(bus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bus" });
    }
  });

  app.patch("/api/buses/:id", async (req, res) => {
    try {
      const bus = await storage.updateBus(req.params.id, req.body);
      if (!bus) {
        return res.status(404).json({ error: "Bus not found" });
      }
      res.json(bus);
    } catch (error) {
      res.status(500).json({ error: "Failed to update bus" });
    }
  });

  app.get("/api/schedules", async (req, res) => {
    try {
      const dayOfWeek = req.query.dayOfWeek ? parseInt(req.query.dayOfWeek as string) : undefined;
      const schedules = await storage.getAllBusSchedules(dayOfWeek);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch schedules" });
    }
  });

  app.get("/api/schedules/:dayOfWeek", async (req, res) => {
    try {
      const dayOfWeek = parseInt(req.params.dayOfWeek);
      const schedules = await storage.getAllBusSchedules(dayOfWeek);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch schedules" });
    }
  });

  app.get("/api/user-schedules", async (req, res) => {
    try {
      const schedules = await storage.getUserSchedules();
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user schedules" });
    }
  });

  app.post("/api/user-schedules", async (req, res) => {
    try {
      const validated = insertUserScheduleSchema.parse(req.body);
      const schedule = await storage.createUserSchedule(validated);
      res.status(201).json(schedule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create schedule" });
    }
  });

  app.delete("/api/user-schedules/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteUserSchedule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Schedule not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete schedule" });
    }
  });

  app.get("/api/feedbacks", async (req, res) => {
    try {
      const feedbacks = await storage.getAllFeedbacks();
      res.json(feedbacks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch feedbacks" });
    }
  });

  app.post("/api/feedbacks", async (req, res) => {
    try {
      const validated = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(validated);
      res.status(201).json(feedback);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create feedback" });
    }
  });

  app.patch("/api/feedbacks/:id", async (req, res) => {
    try {
      const feedback = await storage.updateFeedback(req.params.id, req.body);
      if (!feedback) {
        return res.status(404).json({ error: "Feedback not found" });
      }
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to update feedback" });
    }
  });

  app.get("/api/academic-events", async (req, res) => {
    try {
      const events = await storage.getAllAcademicEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch academic events" });
    }
  });

  app.post("/api/academic-events", async (req, res) => {
    try {
      const validated = insertAcademicEventSchema.parse(req.body);
      const event = await storage.createAcademicEvent(validated);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create academic event" });
    }
  });

  app.patch("/api/academic-events/:id", async (req, res) => {
    try {
      const event = await storage.updateAcademicEvent(req.params.id, req.body);
      if (!event) {
        return res.status(404).json({ error: "Academic event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to update academic event" });
    }
  });

  app.get("/api/contacts", async (req, res) => {
    try {
      const contacts = await storage.getAllContacts();
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.get("/api/profile", async (req, res) => {
    try {
      const user = await storage.getUser("current-user");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profile", async (req, res) => {
    try {
      const user = await storage.updateUser("current-user", req.body);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  const wss = new WebSocketServer({ server: httpServer, path: "/ws/tracking" });
  
  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    clients.add(ws);
    console.log("WebSocket client connected");

    ws.on("close", () => {
      clients.delete(ws);
      console.log("WebSocket client disconnected");
    });
  });

  function broadcastBusLocations() {
    storage.getAllBuses().then((buses) => {
      const activeBuses = buses.filter(b => b.latitude && b.longitude);
      const message = JSON.stringify({
        type: "bus_locations",
        data: activeBuses.map(b => ({
          id: b.id,
          code: b.code,
          latitude: b.latitude,
          longitude: b.longitude,
          status: b.status,
          currentRoute: b.currentRoute,
          lastLocationUpdate: b.lastLocationUpdate,
        })),
      });

      clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    });
  }

  async function simulateBusMovement() {
    const buses = await storage.getAllBuses();
    const activeBuses = buses.filter(b => b.status === "en-route" && b.latitude && b.longitude);

    for (const bus of activeBuses) {
      const deltaLat = (Math.random() - 0.5) * 0.001;
      const deltaLng = (Math.random() - 0.5) * 0.001;
      
      await storage.updateBus(bus.id, {
        latitude: (bus.latitude || 0) + deltaLat,
        longitude: (bus.longitude || 0) + deltaLng,
        lastLocationUpdate: new Date(),
      });
    }

    broadcastBusLocations();
  }

  setInterval(simulateBusMovement, 5000);

  return httpServer;
}
