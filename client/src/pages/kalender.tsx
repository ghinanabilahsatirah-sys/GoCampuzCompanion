import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { 
  CalendarDays, 
  Bus, 
  MapPin, 
  Clock,
  CheckCircle2,
  Link2,
  GraduationCap,
  BookOpen,
  Users,
  AlertCircle
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AcademicEvent } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isSameDay, parseISO, startOfMonth, endOfMonth } from "date-fns";
import { id } from "date-fns/locale";

const EVENT_TYPE_CONFIG: Record<string, { icon: typeof GraduationCap; color: string; label: string }> = {
  academic: { 
    icon: GraduationCap, 
    color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    label: "Akademik"
  },
  exam: { 
    icon: BookOpen, 
    color: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    label: "Ujian"
  },
  seminar: { 
    icon: Users, 
    color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
    label: "Seminar"
  },
  holiday: { 
    icon: CalendarDays, 
    color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    label: "Libur"
  },
};

function GoogleCalendarSync() {
  const [isSynced, setIsSynced] = useState(false);

  const handleSync = () => {
    setIsSynced(true);
  };

  return (
    <Card className={isSynced ? "border-green-200 dark:border-green-800" : ""}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-md ${
              isSynced 
                ? "bg-green-100 dark:bg-green-900/30" 
                : "bg-muted"
            }`}>
              <Link2 className={`h-5 w-5 ${
                isSynced 
                  ? "text-green-600 dark:text-green-400" 
                  : "text-muted-foreground"
              }`} />
            </div>
            <div>
              <h3 className="font-medium text-sm">Google Calendar</h3>
              <p className="text-xs text-muted-foreground">
                {isSynced 
                  ? "Tersinkronisasi" 
                  : "Hubungkan untuk sinkronisasi otomatis"}
              </p>
            </div>
          </div>
          <Button 
            variant={isSynced ? "outline" : "default"}
            size="sm"
            onClick={handleSync}
            data-testid="button-sync-calendar"
          >
            {isSynced ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Terhubung
              </>
            ) : (
              "Hubungkan"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function EventCard({ 
  event, 
  onAutoBook 
}: { 
  event: AcademicEvent;
  onAutoBook: (eventId: string) => void;
}) {
  const config = EVENT_TYPE_CONFIG[event.eventType] || EVENT_TYPE_CONFIG.academic;
  const Icon = config.icon;
  const eventDate = new Date(event.eventDate);

  return (
    <Card className="hover-elevate" data-testid={`card-event-${event.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={`p-2.5 rounded-md ${config.color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-semibold">{event.title}</h3>
                <Badge variant="secondary" className="mt-1 text-xs">
                  {config.label}
                </Badge>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <div className="flex items-center gap-1 justify-end">
                  <CalendarDays className="h-3 w-3" />
                  <span>{format(eventDate, "d MMM yyyy", { locale: id })}</span>
                </div>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  <Clock className="h-3 w-3" />
                  <span>{format(eventDate, "HH:mm", { locale: id })}</span>
                </div>
              </div>
            </div>
            
            {event.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                {event.description}
              </p>
            )}
            
            {event.location && (
              <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>{event.location}</span>
              </div>
            )}
            
            {event.requiresTransport && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-sm">
                    <Bus className="h-4 w-4 text-primary" />
                    <span className="font-medium">Transportasi Diperlukan</span>
                  </div>
                  {event.autoBookBus ? (
                    <Badge variant="default" className="bg-green-500">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Auto-Book Aktif
                    </Badge>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onAutoBook(event.id)}
                      data-testid={`button-autobook-${event.id}`}
                    >
                      Aktifkan Auto-Book
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Kalender() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { toast } = useToast();

  const { data: events, isLoading } = useQuery<AcademicEvent[]>({
    queryKey: ["/api/academic-events"],
  });

  const autoBookMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await apiRequest("PATCH", `/api/academic-events/${eventId}`, {
        autoBookBus: true,
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/academic-events"] });
      toast({
        title: "Auto-Book Diaktifkan",
        description: "Transportasi akan otomatis dibooking untuk acara ini.",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan.",
        variant: "destructive",
      });
    },
  });

  const selectedDateEvents = events?.filter((event) => 
    isSameDay(new Date(event.eventDate), selectedDate)
  ) || [];

  const upcomingEvents = events?.filter((event) => 
    new Date(event.eventDate) >= new Date()
  ).sort((a, b) => 
    new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
  ).slice(0, 5) || [];

  const eventDates = events?.map((e) => new Date(e.eventDate)) || [];

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-title">
          Kalender Akademik
        </h1>
        <p className="text-muted-foreground mt-1">
          Lihat jadwal akademik dan atur transportasi
        </p>
      </div>

      <GoogleCalendarSync />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Kalender</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-md"
              modifiers={{
                hasEvent: eventDates,
              }}
              modifiersStyles={{
                hasEvent: {
                  fontWeight: "bold",
                  textDecoration: "underline",
                  textDecorationColor: "hsl(var(--primary))",
                  textUnderlineOffset: "4px",
                },
              }}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              {format(selectedDate, "d MMMM yyyy", { locale: id })}
            </h2>
            
            {selectedDateEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDateEvents.map((event) => (
                  <EventCard 
                    key={event.id} 
                    event={event}
                    onAutoBook={(id) => autoBookMutation.mutate(id)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Tidak ada acara pada tanggal ini
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Acara Mendatang
          </CardTitle>
          <CardDescription>
            5 acara terdekat yang akan datang
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : upcomingEvents.length > 0 ? (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <EventCard 
                  key={event.id} 
                  event={event}
                  onAutoBook={(id) => autoBookMutation.mutate(id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8">
              <CalendarDays className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Tidak ada acara mendatang
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
