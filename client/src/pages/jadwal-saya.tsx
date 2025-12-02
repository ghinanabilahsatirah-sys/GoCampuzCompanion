import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Bell, 
  Bus, 
  Clock, 
  MapPin, 
  Plus,
  Navigation,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Trash2
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserSchedule, Bus as BusType } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const LOCATIONS = [
  "Gerbang Utama",
  "Asrama Mahasiswa",
  "Gedung A",
  "Gedung B",
  "Perpustakaan",
  "Kantin Pusat",
  "Stadion",
  "Lab Terpadu",
];
const DESTINATIONS = [
  "Kampus A",
  "Kampus B",
  "Kampus C",
  "Stasiun Kereta",
  "Terminal Bus",
  "Asrama Mahasiswa",
];

const scheduleFormSchema = z.object({
  pickupTime: z.string().min(1, "Waktu penjemputan harus diisi"),
  pickupLocation: z.string().min(1, "Lokasi penjemputan harus dipilih"),
  destination: z.string().min(1, "Tujuan harus dipilih"),
  dayOfWeek: z.number().min(0).max(6),
  busId: z.string().optional(),
});

type ScheduleFormData = z.infer<typeof scheduleFormSchema>;

function ReminderNotification({ schedule }: { schedule: UserSchedule }) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDay = tomorrow.getDay();
  
  if (schedule.dayOfWeek !== tomorrowDay) return null;

  return (
    <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/50">
            <Bell className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-amber-800 dark:text-amber-200">
              Pengingat Penjemputan Besok
            </h3>
            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
              Anda memiliki jadwal penjemputan besok pukul{" "}
              <strong>{schedule.pickupTime}</strong> di{" "}
              <strong>{schedule.pickupLocation}</strong>
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-amber-600 dark:text-amber-400">
              <MapPin className="h-3 w-3" />
              <span>Tujuan: {schedule.destination}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LiveTrackingCard() {
  const { data: buses } = useQuery<BusType[]>({
    queryKey: ["/api/buses"],
  });

  const enRouteBuses = buses?.filter((b) => b.status === "en-route") || [];

  if (enRouteBuses.length === 0) return null;

  return (
    <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-blue-800 dark:text-blue-200">
          <Navigation className="h-5 w-5" />
          Bus Dalam Perjalanan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {enRouteBuses.map((bus) => (
          <div 
            key={bus.id}
            className="flex items-center gap-4 p-3 rounded-md bg-blue-100/50 dark:bg-blue-900/30"
          >
            <div className="relative">
              <Bus className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-800 dark:text-blue-200">
                  {bus.code}
                </span>
                <Badge className="bg-blue-500 text-xs">Live</Badge>
              </div>
              {bus.currentRoute && (
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-0.5">
                  {bus.currentRoute}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-600 dark:text-blue-400">ETA</p>
              <p className="font-semibold text-blue-800 dark:text-blue-200">~10 menit</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ScheduleCard({ 
  schedule, 
  onDelete 
}: { 
  schedule: UserSchedule;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="hover-elevate" data-testid={`card-schedule-${schedule.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{DAYS[schedule.dayOfWeek]}</span>
                <Badge variant="outline" className="text-xs">
                  {schedule.pickupTime}
                </Badge>
              </div>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3" />
                  <span>Dari: {schedule.pickupLocation}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Navigation className="h-3 w-3" />
                  <span>Ke: {schedule.destination}</span>
                </div>
              </div>
            </div>
          </div>
          <Button 
            size="icon" 
            variant="ghost" 
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(schedule.id)}
            data-testid={`button-delete-schedule-${schedule.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AddScheduleDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  
  const form = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      pickupTime: "07:00",
      pickupLocation: "",
      destination: "",
      dayOfWeek: 1,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ScheduleFormData) => {
      const response = await apiRequest("POST", "/api/user-schedules", {
        ...data,
        userId: "current-user",
        isActive: true,
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-schedules"] });
      toast({
        title: "Jadwal Ditambahkan",
        description: "Jadwal penjemputan berhasil disimpan.",
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan jadwal.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ScheduleFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Jadwal Penjemputan</DialogTitle>
          <DialogDescription>
            Isi form berikut untuk menambahkan jadwal penjemputan baru.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="dayOfWeek"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hari</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    defaultValue={field.value.toString()}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-day">
                        <SelectValue placeholder="Pilih hari" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DAYS.map((day, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pickupTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Waktu Penjemputan</FormLabel>
                  <FormControl>
                    <Input 
                      type="time" 
                      {...field} 
                      data-testid="input-pickup-time"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pickupLocation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lokasi Penjemputan</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-pickup-location">
                        <SelectValue placeholder="Pilih lokasi" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>
                          {loc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tujuan</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-destination">
                        <SelectValue placeholder="Pilih tujuan" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DESTINATIONS.map((dest) => (
                        <SelectItem key={dest} value={dest}>
                          {dest}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                data-testid="button-submit-schedule"
              >
                {createMutation.isPending ? "Menyimpan..." : "Simpan Jadwal"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function JadwalSaya() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: schedules, isLoading } = useQuery<UserSchedule[]>({
    queryKey: ["/api/user-schedules"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/user-schedules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-schedules"] });
      toast({
        title: "Jadwal Dihapus",
        description: "Jadwal penjemputan berhasil dihapus.",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus jadwal.",
        variant: "destructive",
      });
    },
  });

  const activeSchedules = schedules?.filter((s) => s.isActive) || [];
  const tomorrowSchedule = activeSchedules.find((s) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return s.dayOfWeek === tomorrow.getDay();
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-title">
            Jadwal Saya
          </h1>
          <p className="text-muted-foreground mt-1">
            Kelola jadwal penjemputan Anda
          </p>
        </div>
        <Button 
          onClick={() => setDialogOpen(true)}
          data-testid="button-add-schedule"
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah Jadwal
        </Button>
      </div>

      {tomorrowSchedule && (
        <ReminderNotification schedule={tomorrowSchedule} />
      )}

      <LiveTrackingCard />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Jadwal Penjemputan
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : activeSchedules.length > 0 ? (
          <div className="grid gap-3">
            {activeSchedules.map((schedule) => (
              <ScheduleCard 
                key={schedule.id} 
                schedule={schedule}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="p-4 rounded-full bg-muted mb-4">
                <Calendar className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Belum Ada Jadwal</h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Tambahkan jadwal penjemputan untuk mendapatkan pengingat
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Jadwal Pertama
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <AddScheduleDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
