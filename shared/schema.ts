import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name"),
  studentId: text("student_id"),
  major: text("major"),
  profilePhoto: text("profile_photo"),
});

export const buses = pgTable("buses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull().default(40),
  isAvailable: boolean("is_available").notNull().default(true),
  status: text("status").notNull().default("available"),
  currentRoute: text("current_route"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  lastLocationUpdate: timestamp("last_location_update"),
});

export const busSchedules = pgTable("bus_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  busId: varchar("bus_id").notNull(),
  departureTime: text("departure_time").notNull(),
  arrivalTime: text("arrival_time").notNull(),
  route: text("route").notNull(),
  dayOfWeek: integer("day_of_week").notNull(),
});

export const userSchedules = pgTable("user_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  busId: varchar("bus_id"),
  pickupTime: text("pickup_time").notNull(),
  pickupLocation: text("pickup_location").notNull(),
  destination: text("destination").notNull(),
  dayOfWeek: integer("day_of_week").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const feedbacks = pgTable("feedbacks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  busId: varchar("bus_id"),
  rating: integer("rating").notNull(),
  message: text("message").notNull(),
  category: text("category").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  status: text("status").notNull().default("pending"),
});

export const academicEvents = pgTable("academic_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  eventDate: timestamp("event_date").notNull(),
  eventType: text("event_type").notNull(),
  location: text("location"),
  requiresTransport: boolean("requires_transport").default(false),
  autoBookBus: boolean("auto_book_bus").default(false),
});

export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  phone: text("phone").notNull(),
  whatsapp: text("whatsapp"),
  isEmergency: boolean("is_emergency").default(false),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertBusSchema = createInsertSchema(buses).omit({ id: true });
export const insertBusScheduleSchema = createInsertSchema(busSchedules).omit({ id: true });
export const insertUserScheduleSchema = createInsertSchema(userSchedules).omit({ id: true });
export const insertFeedbackSchema = createInsertSchema(feedbacks).omit({ id: true, createdAt: true });
export const insertAcademicEventSchema = createInsertSchema(academicEvents).omit({ id: true });
export const insertContactSchema = createInsertSchema(contacts).omit({ id: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertBus = z.infer<typeof insertBusSchema>;
export type Bus = typeof buses.$inferSelect;

export type InsertBusSchedule = z.infer<typeof insertBusScheduleSchema>;
export type BusSchedule = typeof busSchedules.$inferSelect;

export type InsertUserSchedule = z.infer<typeof insertUserScheduleSchema>;
export type UserSchedule = typeof userSchedules.$inferSelect;

export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedbacks.$inferSelect;

export type InsertAcademicEvent = z.infer<typeof insertAcademicEventSchema>;
export type AcademicEvent = typeof academicEvents.$inferSelect;

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;
