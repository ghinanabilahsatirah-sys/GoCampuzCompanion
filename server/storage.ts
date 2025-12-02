import { 
  type User, type InsertUser,
  type Bus, type InsertBus,
  type BusSchedule, type InsertBusSchedule,
  type UserSchedule, type InsertUserSchedule,
  type Feedback, type InsertFeedback,
  type AcademicEvent, type InsertAcademicEvent,
  type Contact, type InsertContact,
  users, buses, busSchedules, userSchedules, feedbacks, academicEvents, contacts,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;

  getAllBuses(): Promise<Bus[]>;
  getBus(id: string): Promise<Bus | undefined>;
  createBus(bus: InsertBus): Promise<Bus>;
  updateBus(id: string, data: Partial<Bus>): Promise<Bus | undefined>;

  getAllBusSchedules(dayOfWeek?: number): Promise<BusSchedule[]>;
  getBusSchedule(id: string): Promise<BusSchedule | undefined>;
  createBusSchedule(schedule: InsertBusSchedule): Promise<BusSchedule>;

  getUserSchedules(userId?: string): Promise<UserSchedule[]>;
  getUserSchedule(id: string): Promise<UserSchedule | undefined>;
  createUserSchedule(schedule: InsertUserSchedule): Promise<UserSchedule>;
  deleteUserSchedule(id: string): Promise<boolean>;

  getAllFeedbacks(userId?: string): Promise<Feedback[]>;
  getFeedback(id: string): Promise<Feedback | undefined>;
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  updateFeedback(id: string, data: Partial<Feedback>): Promise<Feedback | undefined>;

  getAllAcademicEvents(): Promise<AcademicEvent[]>;
  getAcademicEvent(id: string): Promise<AcademicEvent | undefined>;
  createAcademicEvent(event: InsertAcademicEvent): Promise<AcademicEvent>;
  updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined>;

  getAllContacts(): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;

  seedDataIfEmpty(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    if (id === "current-user") {
      const [user] = await db.select().from(users).where(eq(users.username, "mahasiswa"));
      return user || undefined;
    }
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const actualId = id === "current-user" 
      ? (await this.getUser("current-user"))?.id 
      : id;
    
    if (!actualId) return undefined;
    
    const [user] = await db.update(users).set(data).where(eq(users.id, actualId)).returning();
    return user || undefined;
  }

  async getAllBuses(): Promise<Bus[]> {
    return db.select().from(buses);
  }

  async getBus(id: string): Promise<Bus | undefined> {
    const [bus] = await db.select().from(buses).where(eq(buses.id, id));
    return bus || undefined;
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const [bus] = await db.insert(buses).values(insertBus).returning();
    return bus;
  }

  async updateBus(id: string, data: Partial<Bus>): Promise<Bus | undefined> {
    const [bus] = await db.update(buses).set(data).where(eq(buses.id, id)).returning();
    return bus || undefined;
  }

  async getAllBusSchedules(dayOfWeek?: number): Promise<BusSchedule[]> {
    if (dayOfWeek !== undefined) {
      return db.select().from(busSchedules).where(eq(busSchedules.dayOfWeek, dayOfWeek));
    }
    return db.select().from(busSchedules);
  }

  async getBusSchedule(id: string): Promise<BusSchedule | undefined> {
    const [schedule] = await db.select().from(busSchedules).where(eq(busSchedules.id, id));
    return schedule || undefined;
  }

  async createBusSchedule(insertSchedule: InsertBusSchedule): Promise<BusSchedule> {
    const [schedule] = await db.insert(busSchedules).values(insertSchedule).returning();
    return schedule;
  }

  async getUserSchedules(userId?: string): Promise<UserSchedule[]> {
    if (userId) {
      return db.select().from(userSchedules).where(eq(userSchedules.userId, userId));
    }
    return db.select().from(userSchedules);
  }

  async getUserSchedule(id: string): Promise<UserSchedule | undefined> {
    const [schedule] = await db.select().from(userSchedules).where(eq(userSchedules.id, id));
    return schedule || undefined;
  }

  async createUserSchedule(insertSchedule: InsertUserSchedule): Promise<UserSchedule> {
    const [schedule] = await db.insert(userSchedules).values(insertSchedule).returning();
    return schedule;
  }

  async deleteUserSchedule(id: string): Promise<boolean> {
    const result = await db.delete(userSchedules).where(eq(userSchedules.id, id)).returning();
    return result.length > 0;
  }

  async getAllFeedbacks(userId?: string): Promise<Feedback[]> {
    if (userId) {
      return db.select().from(feedbacks).where(eq(feedbacks.userId, userId)).orderBy(desc(feedbacks.createdAt));
    }
    return db.select().from(feedbacks).orderBy(desc(feedbacks.createdAt));
  }

  async getFeedback(id: string): Promise<Feedback | undefined> {
    const [feedback] = await db.select().from(feedbacks).where(eq(feedbacks.id, id));
    return feedback || undefined;
  }

  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const [feedback] = await db.insert(feedbacks).values(insertFeedback).returning();
    return feedback;
  }

  async updateFeedback(id: string, data: Partial<Feedback>): Promise<Feedback | undefined> {
    const [feedback] = await db.update(feedbacks).set(data).where(eq(feedbacks.id, id)).returning();
    return feedback || undefined;
  }

  async getAllAcademicEvents(): Promise<AcademicEvent[]> {
    return db.select().from(academicEvents);
  }

  async getAcademicEvent(id: string): Promise<AcademicEvent | undefined> {
    const [event] = await db.select().from(academicEvents).where(eq(academicEvents.id, id));
    return event || undefined;
  }

  async createAcademicEvent(insertEvent: InsertAcademicEvent): Promise<AcademicEvent> {
    const [event] = await db.insert(academicEvents).values(insertEvent).returning();
    return event;
  }

  async updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined> {
    const [event] = await db.update(academicEvents).set(data).where(eq(academicEvents.id, id)).returning();
    return event || undefined;
  }

  async getAllContacts(): Promise<Contact[]> {
    return db.select().from(contacts);
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db.insert(contacts).values(insertContact).returning();
    return contact;
  }

  async seedDataIfEmpty(): Promise<void> {
    const existingBuses = await db.select().from(buses);
    if (existingBuses.length > 0) {
      return;
    }

    const defaultUser = await this.createUser({
      username: "mahasiswa",
      password: "password123",
      fullName: "Ahmad Rizki",
      studentId: "2021123456",
      major: "Teknik Informatika",
      profilePhoto: null,
    });

    const busesData: InsertBus[] = [
      { code: "GC-01", name: "Bus Kampus A", capacity: 45, isAvailable: true, status: "available", currentRoute: "Gerbang Utama - Kampus A", latitude: -6.8915, longitude: 107.6107, lastLocationUpdate: new Date() },
      { code: "GC-02", name: "Bus Kampus B", capacity: 40, isAvailable: true, status: "en-route", currentRoute: "Asrama - Kampus B", latitude: -6.8942, longitude: 107.6125, lastLocationUpdate: new Date() },
      { code: "GC-03", name: "Bus Ekspres", capacity: 35, isAvailable: true, status: "available", currentRoute: null, latitude: -6.8890, longitude: 107.6080, lastLocationUpdate: new Date() },
      { code: "GC-04", name: "Bus Shuttle", capacity: 50, isAvailable: false, status: "maintenance", currentRoute: null, latitude: null, longitude: null, lastLocationUpdate: null },
      { code: "GC-05", name: "Bus Malam", capacity: 40, isAvailable: false, status: "off-duty", currentRoute: null, latitude: null, longitude: null, lastLocationUpdate: null },
      { code: "GC-06", name: "Bus Antar Kampus", capacity: 45, isAvailable: false, status: "maintenance", currentRoute: null, latitude: null, longitude: null, lastLocationUpdate: null },
      { code: "GC-07", name: "Bus Wisata", capacity: 55, isAvailable: false, status: "off-duty", currentRoute: null, latitude: null, longitude: null, lastLocationUpdate: null },
    ];

    const createdBuses: Bus[] = [];
    for (const bus of busesData) {
      const created = await this.createBus(bus);
      createdBuses.push(created);
    }

    const today = new Date().getDay();
    const schedulesData: InsertBusSchedule[] = [
      { busId: createdBuses[0].id, departureTime: "06:00", arrivalTime: "06:30", route: "Gerbang Utama - Kampus A", dayOfWeek: today },
      { busId: createdBuses[0].id, departureTime: "07:00", arrivalTime: "07:30", route: "Gerbang Utama - Kampus A", dayOfWeek: today },
      { busId: createdBuses[1].id, departureTime: "07:30", arrivalTime: "08:00", route: "Asrama - Kampus B", dayOfWeek: today },
      { busId: createdBuses[0].id, departureTime: "08:00", arrivalTime: "08:30", route: "Kampus A - Kampus B", dayOfWeek: today },
      { busId: createdBuses[2].id, departureTime: "09:00", arrivalTime: "09:20", route: "Stasiun - Kampus A (Ekspres)", dayOfWeek: today },
      { busId: createdBuses[1].id, departureTime: "10:00", arrivalTime: "10:30", route: "Kampus B - Perpustakaan", dayOfWeek: today },
      { busId: createdBuses[0].id, departureTime: "12:00", arrivalTime: "12:30", route: "Kampus A - Kantin Pusat", dayOfWeek: today },
      { busId: createdBuses[2].id, departureTime: "13:00", arrivalTime: "13:20", route: "Kampus A - Stasiun (Ekspres)", dayOfWeek: today },
      { busId: createdBuses[1].id, departureTime: "14:00", arrivalTime: "14:30", route: "Kampus B - Asrama", dayOfWeek: today },
      { busId: createdBuses[0].id, departureTime: "16:00", arrivalTime: "16:30", route: "Kampus A - Gerbang Utama", dayOfWeek: today },
      { busId: createdBuses[1].id, departureTime: "17:00", arrivalTime: "17:30", route: "Kampus B - Terminal", dayOfWeek: today },
      { busId: createdBuses[2].id, departureTime: "18:00", arrivalTime: "18:20", route: "Stasiun - Asrama (Ekspres)", dayOfWeek: today },
    ];

    for (const schedule of schedulesData) {
      await this.createBusSchedule(schedule);
    }

    const contactsData: InsertContact[] = [
      { name: "Bapak Hendra Wijaya", role: "Kepala Unit Transportasi", phone: "0812-3456-7890", whatsapp: "6281234567890", isEmergency: false },
      { name: "Ibu Siti Aminah", role: "Koordinator Jadwal Bus", phone: "0821-9876-5432", whatsapp: "6282198765432", isEmergency: false },
      { name: "Security Post", role: "Keamanan 24 Jam", phone: "0811-1234-5678", whatsapp: "6281112345678", isEmergency: true },
    ];

    for (const contact of contactsData) {
      await this.createContact(contact);
    }

    const eventsData: InsertAcademicEvent[] = [
      {
        title: "Ujian Akhir Semester",
        description: "Periode ujian akhir semester genap 2024/2025",
        eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        eventType: "exam",
        location: "Kampus A - Gedung Kuliah Bersama",
        requiresTransport: true,
        autoBookBus: false,
      },
      {
        title: "Wisuda Angkatan 2024",
        description: "Upacara wisuda mahasiswa angkatan 2024",
        eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        eventType: "academic",
        location: "Auditorium Utama",
        requiresTransport: true,
        autoBookBus: true,
      },
      {
        title: "Seminar Nasional Teknologi",
        description: "Seminar teknologi informasi dengan pembicara dari industri",
        eventDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        eventType: "seminar",
        location: "Kampus B - Aula Besar",
        requiresTransport: true,
        autoBookBus: false,
      },
      {
        title: "Libur Hari Raya",
        description: "Libur akademik dalam rangka hari raya",
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        eventType: "holiday",
        location: null,
        requiresTransport: false,
        autoBookBus: false,
      },
    ];

    for (const event of eventsData) {
      await this.createAcademicEvent(event);
    }

    console.log("Database seeded with initial data");
  }
}

export const storage = new DatabaseStorage();
