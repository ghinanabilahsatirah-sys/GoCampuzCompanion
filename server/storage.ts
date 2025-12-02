import { 
  type User, type InsertUser,
  type Bus, type InsertBus,
  type BusSchedule, type InsertBusSchedule,
  type UserSchedule, type InsertUserSchedule,
  type Feedback, type InsertFeedback,
  type AcademicEvent, type InsertAcademicEvent,
  type Contact, type InsertContact,
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private buses: Map<string, Bus>;
  private busSchedules: Map<string, BusSchedule>;
  private userSchedules: Map<string, UserSchedule>;
  private feedbacks: Map<string, Feedback>;
  private academicEvents: Map<string, AcademicEvent>;
  private contacts: Map<string, Contact>;

  constructor() {
    this.users = new Map();
    this.buses = new Map();
    this.busSchedules = new Map();
    this.userSchedules = new Map();
    this.feedbacks = new Map();
    this.academicEvents = new Map();
    this.contacts = new Map();

    this.seedData();
  }

  private seedData() {
    const defaultUser: User = {
      id: "current-user",
      username: "mahasiswa",
      password: "password123",
      fullName: "Ahmad Rizki",
      studentId: "2021123456",
      major: "Teknik Informatika",
      profilePhoto: null,
    };
    this.users.set(defaultUser.id, defaultUser);

    const busIds: string[] = [];
    const busesData: InsertBus[] = [
      { code: "GC-01", name: "Bus Kampus A", capacity: 45, isAvailable: true, status: "available", currentRoute: "Gerbang Utama - Kampus A" },
      { code: "GC-02", name: "Bus Kampus B", capacity: 40, isAvailable: true, status: "en-route", currentRoute: "Asrama - Kampus B" },
      { code: "GC-03", name: "Bus Ekspres", capacity: 35, isAvailable: true, status: "available", currentRoute: null },
      { code: "GC-04", name: "Bus Shuttle", capacity: 50, isAvailable: false, status: "maintenance", currentRoute: null },
      { code: "GC-05", name: "Bus Malam", capacity: 40, isAvailable: false, status: "off-duty", currentRoute: null },
      { code: "GC-06", name: "Bus Antar Kampus", capacity: 45, isAvailable: false, status: "maintenance", currentRoute: null },
      { code: "GC-07", name: "Bus Wisata", capacity: 55, isAvailable: false, status: "off-duty", currentRoute: null },
    ];

    busesData.forEach((bus) => {
      const id = randomUUID();
      busIds.push(id);
      this.buses.set(id, { ...bus, id });
    });

    const today = new Date().getDay();
    const schedulesData: InsertBusSchedule[] = [
      { busId: busIds[0], departureTime: "06:00", arrivalTime: "06:30", route: "Gerbang Utama - Kampus A", dayOfWeek: today },
      { busId: busIds[0], departureTime: "07:00", arrivalTime: "07:30", route: "Gerbang Utama - Kampus A", dayOfWeek: today },
      { busId: busIds[1], departureTime: "07:30", arrivalTime: "08:00", route: "Asrama - Kampus B", dayOfWeek: today },
      { busId: busIds[0], departureTime: "08:00", arrivalTime: "08:30", route: "Kampus A - Kampus B", dayOfWeek: today },
      { busId: busIds[2], departureTime: "09:00", arrivalTime: "09:20", route: "Stasiun - Kampus A (Ekspres)", dayOfWeek: today },
      { busId: busIds[1], departureTime: "10:00", arrivalTime: "10:30", route: "Kampus B - Perpustakaan", dayOfWeek: today },
      { busId: busIds[0], departureTime: "12:00", arrivalTime: "12:30", route: "Kampus A - Kantin Pusat", dayOfWeek: today },
      { busId: busIds[2], departureTime: "13:00", arrivalTime: "13:20", route: "Kampus A - Stasiun (Ekspres)", dayOfWeek: today },
      { busId: busIds[1], departureTime: "14:00", arrivalTime: "14:30", route: "Kampus B - Asrama", dayOfWeek: today },
      { busId: busIds[0], departureTime: "16:00", arrivalTime: "16:30", route: "Kampus A - Gerbang Utama", dayOfWeek: today },
      { busId: busIds[1], departureTime: "17:00", arrivalTime: "17:30", route: "Kampus B - Terminal", dayOfWeek: today },
      { busId: busIds[2], departureTime: "18:00", arrivalTime: "18:20", route: "Stasiun - Asrama (Ekspres)", dayOfWeek: today },
    ];

    schedulesData.forEach((schedule) => {
      const id = randomUUID();
      this.busSchedules.set(id, { ...schedule, id });
    });

    const contactsData: InsertContact[] = [
      { name: "Bapak Hendra Wijaya", role: "Kepala Unit Transportasi", phone: "0812-3456-7890", whatsapp: "6281234567890", isEmergency: false },
      { name: "Ibu Siti Aminah", role: "Koordinator Jadwal Bus", phone: "0821-9876-5432", whatsapp: "6282198765432", isEmergency: false },
      { name: "Security Post", role: "Keamanan 24 Jam", phone: "0811-1234-5678", whatsapp: "6281112345678", isEmergency: true },
    ];

    contactsData.forEach((contact) => {
      const id = randomUUID();
      this.contacts.set(id, { ...contact, id });
    });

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

    eventsData.forEach((event) => {
      const id = randomUUID();
      this.academicEvents.set(id, { ...event, id });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...data };
    this.users.set(id, updated);
    return updated;
  }

  async getAllBuses(): Promise<Bus[]> {
    return Array.from(this.buses.values());
  }

  async getBus(id: string): Promise<Bus | undefined> {
    return this.buses.get(id);
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const id = randomUUID();
    const bus: Bus = { ...insertBus, id };
    this.buses.set(id, bus);
    return bus;
  }

  async updateBus(id: string, data: Partial<Bus>): Promise<Bus | undefined> {
    const bus = this.buses.get(id);
    if (!bus) return undefined;
    const updated = { ...bus, ...data };
    this.buses.set(id, updated);
    return updated;
  }

  async getAllBusSchedules(dayOfWeek?: number): Promise<BusSchedule[]> {
    const schedules = Array.from(this.busSchedules.values());
    if (dayOfWeek !== undefined) {
      return schedules.filter((s) => s.dayOfWeek === dayOfWeek);
    }
    return schedules;
  }

  async getBusSchedule(id: string): Promise<BusSchedule | undefined> {
    return this.busSchedules.get(id);
  }

  async createBusSchedule(insertSchedule: InsertBusSchedule): Promise<BusSchedule> {
    const id = randomUUID();
    const schedule: BusSchedule = { ...insertSchedule, id };
    this.busSchedules.set(id, schedule);
    return schedule;
  }

  async getUserSchedules(userId?: string): Promise<UserSchedule[]> {
    const schedules = Array.from(this.userSchedules.values());
    if (userId) {
      return schedules.filter((s) => s.userId === userId);
    }
    return schedules;
  }

  async getUserSchedule(id: string): Promise<UserSchedule | undefined> {
    return this.userSchedules.get(id);
  }

  async createUserSchedule(insertSchedule: InsertUserSchedule): Promise<UserSchedule> {
    const id = randomUUID();
    const schedule: UserSchedule = { ...insertSchedule, id };
    this.userSchedules.set(id, schedule);
    return schedule;
  }

  async deleteUserSchedule(id: string): Promise<boolean> {
    return this.userSchedules.delete(id);
  }

  async getAllFeedbacks(userId?: string): Promise<Feedback[]> {
    const feedbacks = Array.from(this.feedbacks.values());
    if (userId) {
      return feedbacks.filter((f) => f.userId === userId);
    }
    return feedbacks;
  }

  async getFeedback(id: string): Promise<Feedback | undefined> {
    return this.feedbacks.get(id);
  }

  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const id = randomUUID();
    const feedback: Feedback = { 
      ...insertFeedback, 
      id,
      createdAt: new Date(),
    };
    this.feedbacks.set(id, feedback);
    return feedback;
  }

  async updateFeedback(id: string, data: Partial<Feedback>): Promise<Feedback | undefined> {
    const feedback = this.feedbacks.get(id);
    if (!feedback) return undefined;
    const updated = { ...feedback, ...data };
    this.feedbacks.set(id, updated);
    return updated;
  }

  async getAllAcademicEvents(): Promise<AcademicEvent[]> {
    return Array.from(this.academicEvents.values());
  }

  async getAcademicEvent(id: string): Promise<AcademicEvent | undefined> {
    return this.academicEvents.get(id);
  }

  async createAcademicEvent(insertEvent: InsertAcademicEvent): Promise<AcademicEvent> {
    const id = randomUUID();
    const event: AcademicEvent = { ...insertEvent, id };
    this.academicEvents.set(id, event);
    return event;
  }

  async updateAcademicEvent(id: string, data: Partial<AcademicEvent>): Promise<AcademicEvent | undefined> {
    const event = this.academicEvents.get(id);
    if (!event) return undefined;
    const updated = { ...event, ...data };
    this.academicEvents.set(id, updated);
    return updated;
  }

  async getAllContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values());
  }

  async getContact(id: string): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = randomUUID();
    const contact: Contact = { ...insertContact, id };
    this.contacts.set(id, contact);
    return contact;
  }
}

export const storage = new MemStorage();
