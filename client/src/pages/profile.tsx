import { useState, useRef } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User,
  Camera,
  Save,
  GraduationCap,
  IdCard,
  Edit3,
  Check,
  X
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User as UserType } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

const MAJORS = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Teknik Elektro",
  "Teknik Mesin",
  "Teknik Sipil",
  "Arsitektur",
  "Manajemen",
  "Akuntansi",
  "Psikologi",
  "Hukum",
  "Kedokteran",
  "Farmasi",
];

const profileFormSchema = z.object({
  fullName: z.string().min(2, "Nama minimal 2 karakter").max(100),
  studentId: z.string().regex(/^[0-9]{8,15}$/, "NIM harus berupa 8-15 digit angka").optional().or(z.literal("")),
  major: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

function ProfilePhotoUpload({ 
  currentPhoto,
  onPhotoChange,
}: { 
  currentPhoto?: string | null;
  onPhotoChange: (photo: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      onPhotoChange(base64String);
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const initials = "GC";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
          <AvatarImage src={currentPhoto || undefined} alt="Profile" />
          <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
        <Button
          size="icon"
          className="absolute bottom-0 right-0 h-10 w-10 rounded-full shadow-md"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          data-testid="button-upload-photo"
        >
          <Camera className="h-5 w-5" />
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          data-testid="input-photo"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Klik ikon kamera untuk mengganti foto
      </p>
    </div>
  );
}

function ProfileField({
  label,
  value,
  icon: Icon,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  editComponent,
}: {
  label: string;
  value: string;
  icon: typeof User;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  editComponent: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-card border border-card-border">
      <div className="p-2 rounded-md bg-primary/10 flex-shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        {isEditing ? (
          <div className="mt-1">{editComponent}</div>
        ) : (
          <p className="font-medium mt-0.5 truncate">
            {value || <span className="text-muted-foreground italic">Belum diisi</span>}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {isEditing ? (
          <>
            <Button 
              size="icon" 
              variant="ghost"
              onClick={onSave}
              className="h-8 w-8 text-green-600 hover:text-green-700"
              data-testid="button-save-field"
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button 
              size="icon" 
              variant="ghost"
              onClick={onCancel}
              className="h-8 w-8 text-red-600 hover:text-red-700"
              data-testid="button-cancel-field"
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button 
            size="icon" 
            variant="ghost"
            onClick={onEdit}
            className="h-8 w-8"
            data-testid={`button-edit-${label.toLowerCase().replace(/\s/g, "-")}`}
          >
            <Edit3 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function Profile() {
  const { toast } = useToast();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValues, setTempValues] = useState<Record<string, string>>({});
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const { data: user, isLoading, refetch } = useQuery<UserType>({
    queryKey: ["/api/profile"],
    retry: 3,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<ProfileFormData & { profilePhoto?: string }>) => {
      const response = await apiRequest("PATCH", "/api/profile", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      setEditingField(null);
      setTempValues({});
      refetch();
      toast({
        title: "Profil Diperbarui",
        description: "Perubahan berhasil disimpan.",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan perubahan.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (field: string, currentValue: string) => {
    setEditingField(field);
    setTempValues({ ...tempValues, [field]: currentValue });
  };

  const handleSave = (field: string) => {
    updateMutation.mutate({ [field]: tempValues[field] });
  };

  const handleCancel = () => {
    setEditingField(null);
    setTempValues({});
  };

  const handlePhotoChange = (photo: string) => {
    setProfilePhoto(photo);
    updateMutation.mutate({ profilePhoto: photo });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-20 md:pb-6">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-64 mt-2" />
        </div>
        <div className="flex flex-col items-center">
          <Skeleton className="h-32 w-32 rounded-full" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  const currentPhoto = profilePhoto || user?.profilePhoto;
  const currentName = editingField === "fullName" ? tempValues.fullName : (user?.fullName || "");
  const currentStudentId = editingField === "studentId" ? tempValues.studentId : (user?.studentId || "");
  const currentMajor = editingField === "major" ? tempValues.major : (user?.major || "");

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-title">
          Profil Saya
        </h1>
        <p className="text-muted-foreground mt-1">
          Kelola informasi akun Anda
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ProfilePhotoUpload 
            currentPhoto={currentPhoto}
            onPhotoChange={handlePhotoChange}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informasi Pribadi</CardTitle>
          <CardDescription>
            Klik ikon edit untuk mengubah informasi
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <ProfileField
            label="Nama Lengkap"
            value={user?.fullName || ""}
            icon={User}
            isEditing={editingField === "fullName"}
            onEdit={() => handleEdit("fullName", user?.fullName || "")}
            onSave={() => handleSave("fullName")}
            onCancel={handleCancel}
            editComponent={
              <Input
                value={tempValues.fullName || ""}
                onChange={(e) => setTempValues({ ...tempValues, fullName: e.target.value })}
                placeholder="Masukkan nama lengkap"
                data-testid="input-fullname"
              />
            }
          />

          <ProfileField
            label="Nomor Induk Mahasiswa (NIM)"
            value={user?.studentId || ""}
            icon={IdCard}
            isEditing={editingField === "studentId"}
            onEdit={() => handleEdit("studentId", user?.studentId || "")}
            onSave={() => handleSave("studentId")}
            onCancel={handleCancel}
            editComponent={
              <Input
                value={tempValues.studentId || ""}
                onChange={(e) => setTempValues({ ...tempValues, studentId: e.target.value })}
                placeholder="Masukkan NIM (8-15 digit)"
                data-testid="input-studentid"
              />
            }
          />

          <ProfileField
            label="Jurusan"
            value={user?.major || ""}
            icon={GraduationCap}
            isEditing={editingField === "major"}
            onEdit={() => handleEdit("major", user?.major || "")}
            onSave={() => handleSave("major")}
            onCancel={handleCancel}
            editComponent={
              <Select
                value={tempValues.major || ""}
                onValueChange={(value) => setTempValues({ ...tempValues, major: value })}
              >
                <SelectTrigger data-testid="select-major">
                  <SelectValue placeholder="Pilih jurusan" />
                </SelectTrigger>
                <SelectContent>
                  {MAJORS.map((major) => (
                    <SelectItem key={major} value={major}>
                      {major}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Akun</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
            <div className="p-2 rounded-md bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground">Username</Label>
              <p className="font-medium">{user?.username || "user"}</p>
            </div>
            <Badge variant="secondary">Terverifikasi</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
