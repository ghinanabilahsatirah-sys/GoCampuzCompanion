import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bus, 
  Clock, 
  Phone, 
  MessageCircle, 
  MapPin, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  Navigation
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Bus as BusType, BusSchedule, Contact } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function BusStatusCard({ bus }: { bus: BusType }) {
  const isAvailable = bus.isAvailable;
  const isEnRoute = bus.status === "en-route";
  
  return (
    <Card 
      className={`relative overflow-visible transition-all ${
        isAvailable 
          ? "hover-elevate" 
          : "opacity-60"
      }`}
      data-testid={`card-bus-${bus.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-md ${
              isAvailable 
                ? isEnRoute 
                  ? "bg-blue-100 dark:bg-blue-900/30" 
                  : "bg-green-100 dark:bg-green-900/30"
                : "bg-muted"
            }`}>
              <Bus className={`h-5 w-5 ${
                isAvailable 
                  ? isEnRoute 
                    ? "text-blue-600 dark:text-blue-400" 
                    : "text-green-600 dark:text-green-400"
                  : "text-muted-foreground"
              }`} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">{bus.code}</h3>
              <p className="text-xs text-muted-foreground">{bus.name}</p>
            </div>
          </div>
          <Badge 
            variant={isAvailable ? "default" : "secondary"} 
            className={`text-xs ${
              isEnRoute 
                ? "bg-blue-500 hover:bg-blue-600" 
                : isAvailable 
                  ? "bg-green-500 hover:bg-green-600" 
                  : ""
            }`}
          >
            {isEnRoute ? (
              <span className="flex items-center gap-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                Dalam Perjalanan
              </span>
            ) : isAvailable ? (
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Tersedia
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <XCircle className="h-3 w-3" />
                Tidak Tersedia
              </span>
            )}
          </Badge>
        </div>
        
        {bus.currentRoute && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Navigation className="h-3 w-3" />
            <span>{bus.currentRoute}</span>
          </div>
        )}
        
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <span>Kapasitas: {bus.capacity} kursi</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ScheduleTimeline({ schedules }: { schedules: BusSchedule[] }) {
  const currentHour = new Date().getHours();
  
  const groupedSchedules = schedules.reduce((acc, schedule) => {
    const hour = schedule.departureTime.split(":")[0];
    if (!acc[hour]) acc[hour] = [];
    acc[hour].push(schedule);
    return acc;
  }, {} as Record<string, BusSchedule[]>);

  const hours = Object.keys(groupedSchedules).sort((a, b) => parseInt(a) - parseInt(b));

  if (hours.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Clock className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-sm">Tidak ada jadwal untuk hari ini</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hours.map((hour) => {
        const hourNum = parseInt(hour);
        const isPast = hourNum < currentHour;
        const isCurrent = hourNum === currentHour;
        
        return (
          <div 
            key={hour} 
            className={`relative pl-8 pb-4 border-l-2 ${
              isCurrent 
                ? "border-primary" 
                : isPast 
                  ? "border-muted opacity-60" 
                  : "border-border"
            }`}
          >
            <div className={`absolute -left-2.5 top-0 w-5 h-5 rounded-full flex items-center justify-center ${
              isCurrent 
                ? "bg-primary" 
                : isPast 
                  ? "bg-muted" 
                  : "bg-background border-2 border-border"
            }`}>
              {isCurrent && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-foreground opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-foreground"></span>
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-lg font-semibold ${isCurrent ? "text-primary" : ""}`}>
                {hour}:00
              </span>
              {isCurrent && (
                <Badge variant="default" className="text-xs">Sekarang</Badge>
              )}
            </div>
            
            <div className="grid gap-2">
              {groupedSchedules[hour].map((schedule) => (
                <div 
                  key={schedule.id}
                  className="flex items-center gap-3 p-3 rounded-md bg-card border border-card-border"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Bus className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm font-medium truncate">{schedule.route}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
                    <Clock className="h-3 w-3" />
                    <span>{schedule.departureTime} - {schedule.arrivalTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ContactCard({ contact }: { contact: Contact }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-md bg-card border border-card-border hover-elevate">
      <div className={`p-3 rounded-full ${
        contact.isEmergency 
          ? "bg-red-100 dark:bg-red-900/30" 
          : "bg-primary/10"
      }`}>
        <Phone className={`h-5 w-5 ${
          contact.isEmergency 
            ? "text-red-600 dark:text-red-400" 
            : "text-primary"
        }`} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm">{contact.name}</h4>
        <p className="text-xs text-muted-foreground">{contact.role}</p>
        <a 
          href={`tel:${contact.phone}`} 
          className="text-sm text-primary hover:underline"
          data-testid={`link-contact-${contact.id}`}
        >
          {contact.phone}
        </a>
      </div>
      {contact.whatsapp && (
        <Button 
          size="sm" 
          variant="outline"
          className="flex-shrink-0"
          data-testid={`button-whatsapp-${contact.id}`}
          onClick={() => window.open(`https://wa.me/${contact.whatsapp}`, "_blank")}
        >
          <MessageCircle className="h-4 w-4 mr-1" />
          WhatsApp
        </Button>
      )}
    </div>
  );
}

function FrequentRoutes() {
  const routes = [
    { code: "GC-01", name: "Kampus A - Kampus B" },
    { code: "GC-02", name: "Asrama - Kampus A" },
    { code: "GC-03", name: "Stasiun - Kampus B" },
    { code: "GC-04", name: "Terminal - Kampus A" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {routes.map((route) => (
        <Badge 
          key={route.code}
          variant="secondary"
          className="px-3 py-1.5 text-sm cursor-pointer"
          data-testid={`badge-route-${route.code}`}
        >
          <MapPin className="h-3 w-3 mr-1.5" />
          {route.code}: {route.name}
        </Badge>
      ))}
    </div>
  );
}

export default function Beranda() {
  const today = new Date();
  const dayName = DAYS[today.getDay()];
  const dateString = today.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const { data: buses, isLoading: busesLoading } = useQuery<BusType[]>({
    queryKey: ["/api/buses"],
  });

  const { data: schedules, isLoading: schedulesLoading } = useQuery<BusSchedule[]>({
    queryKey: ["/api/schedules", today.getDay()],
  });

  const { data: contacts, isLoading: contactsLoading } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });

  const availableBuses = buses?.filter((b) => b.isAvailable) || [];
  const unavailableBuses = buses?.filter((b) => !b.isAvailable) || [];

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-welcome">
          Selamat Datang
        </h1>
        <p className="text-muted-foreground" data-testid="text-date">
          {dateString}
        </p>
      </div>

      <Card className="bg-primary text-primary-foreground border-primary-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary-foreground/20">
                <Bus className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm opacity-90">Status Hari Ini</p>
                <p className="text-2xl font-bold" data-testid="text-available-count">
                  {busesLoading ? "-" : availableBuses.length} Bus Tersedia
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">Tidak Tersedia</p>
              <p className="text-xl font-semibold" data-testid="text-unavailable-count">
                {busesLoading ? "-" : unavailableBuses.length} Bus
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Ketersediaan Bus</h2>
          <Badge variant="outline" className="text-xs">
            {dayName}
          </Badge>
        </div>
        
        {busesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {buses?.map((bus) => (
              <BusStatusCard key={bus.id} bus={bus} />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Kode Rute Populer</h2>
        <FrequentRoutes />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Jadwal Hari Ini
          </CardTitle>
        </CardHeader>
        <CardContent>
          {schedulesLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : (
            <ScheduleTimeline schedules={schedules || []} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Kontak Penanggung Jawab
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {contactsLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : contacts && contacts.length > 0 ? (
            contacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">Tidak ada kontak tersedia</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
