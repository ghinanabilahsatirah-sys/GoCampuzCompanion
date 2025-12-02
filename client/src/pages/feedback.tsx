import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  MessageSquare, 
  Star,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  Bus,
  Route,
  Headphones,
  Wrench
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Feedback as FeedbackType, Bus as BusType } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const CATEGORIES = [
  { value: "service", label: "Pelayanan", icon: Headphones },
  { value: "bus", label: "Kondisi Bus", icon: Bus },
  { value: "route", label: "Rute & Jadwal", icon: Route },
  { value: "facility", label: "Fasilitas", icon: Wrench },
];

const feedbackFormSchema = z.object({
  busId: z.string().optional(),
  rating: z.number().min(1, "Pilih rating").max(5),
  category: z.string().min(1, "Pilih kategori"),
  message: z.string().min(10, "Pesan minimal 10 karakter").max(500, "Pesan maksimal 500 karakter"),
});

type FeedbackFormData = z.infer<typeof feedbackFormSchema>;

function StarRating({ 
  rating, 
  onRatingChange,
  readonly = false,
  size = "default"
}: { 
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "small" | "default";
}) {
  const starSize = size === "small" ? "h-4 w-4" : "h-6 w-6";
  
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onRatingChange?.(star)}
          className={`${readonly ? "cursor-default" : "cursor-pointer"} transition-transform ${
            !readonly && "hover:scale-110"
          }`}
          data-testid={`star-${star}`}
        >
          <Star
            className={`${starSize} ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-none text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function FeedbackCard({ feedback }: { feedback: FeedbackType }) {
  const category = CATEGORIES.find((c) => c.value === feedback.category);
  const Icon = category?.icon || MessageSquare;
  const createdAt = new Date(feedback.createdAt);

  const statusConfig = {
    pending: { 
      label: "Menunggu", 
      color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" 
    },
    reviewed: { 
      label: "Ditinjau", 
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" 
    },
    resolved: { 
      label: "Selesai", 
      color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
    },
  };

  const status = statusConfig[feedback.status as keyof typeof statusConfig] || statusConfig.pending;

  return (
    <Card className="hover-elevate" data-testid={`card-feedback-${feedback.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-xs">
                  {category?.label || "Lainnya"}
                </Badge>
                <StarRating rating={feedback.rating} readonly size="small" />
              </div>
              <p className="text-sm mt-2">{feedback.message}</p>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{format(createdAt, "d MMM yyyy, HH:mm", { locale: id })}</span>
              </div>
            </div>
          </div>
          <Badge className={`${status.color} text-xs`}>
            {status.label}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function FeedbackForm() {
  const { toast } = useToast();
  const [charCount, setCharCount] = useState(0);

  const { data: buses } = useQuery<BusType[]>({
    queryKey: ["/api/buses"],
  });

  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: {
      busId: "",
      rating: 0,
      category: "",
      message: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FeedbackFormData) => {
      const response = await apiRequest("POST", "/api/feedbacks", {
        ...data,
        busId: data.busId === "none" ? undefined : data.busId,
        userId: "current-user",
        status: "pending",
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedbacks"] });
      toast({
        title: "Feedback Terkirim",
        description: "Terima kasih atas masukan Anda!",
      });
      form.reset({
        busId: "",
        rating: 0,
        category: "",
        message: "",
      });
      setCharCount(0);
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat mengirim feedback.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FeedbackFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Send className="h-5 w-5" />
          Kirim Feedback
        </CardTitle>
        <CardDescription>
          Bantu kami meningkatkan layanan transportasi kampus
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategori</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Pilih kategori feedback" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <div className="flex items-center gap-2">
                            <cat.icon className="h-4 w-4" />
                            <span>{cat.label}</span>
                          </div>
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
              name="busId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bus (Opsional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-bus">
                        <SelectValue placeholder="Pilih bus terkait" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">Tidak ada</SelectItem>
                      {buses?.map((bus) => (
                        <SelectItem key={bus.id} value={bus.id}>
                          {bus.code} - {bus.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Pilih bus jika feedback terkait bus tertentu
                  </FormDescription>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <StarRating 
                      rating={field.value} 
                      onRatingChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pesan</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tuliskan masukan atau keluhan Anda..."
                      className="resize-none min-h-[120px]"
                      data-testid="textarea-message"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setCharCount(e.target.value.length);
                      }}
                    />
                  </FormControl>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <FormMessage />
                    <span>{charCount}/500</span>
                  </div>
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full"
              disabled={createMutation.isPending}
              data-testid="button-submit-feedback"
            >
              {createMutation.isPending ? (
                "Mengirim..."
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Kirim Feedback
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function Feedback() {
  const { data: feedbacks, isLoading } = useQuery<FeedbackType[]>({
    queryKey: ["/api/feedbacks"],
  });

  const sortedFeedbacks = feedbacks?.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ) || [];

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-title">
          Feedback
        </h1>
        <p className="text-muted-foreground mt-1">
          Berikan masukan untuk layanan yang lebih baik
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <FeedbackForm />

        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Riwayat Feedback
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : sortedFeedbacks.length > 0 ? (
            <div className="space-y-3">
              {sortedFeedbacks.map((feedback) => (
                <FeedbackCard key={feedback.id} feedback={feedback} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="p-4 rounded-full bg-muted mb-4">
                  <MessageSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Belum Ada Feedback</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Kirim feedback pertama Anda untuk membantu kami
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
