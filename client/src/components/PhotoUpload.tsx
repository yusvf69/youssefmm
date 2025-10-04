import { useMutation } from "@tanstack/react-query";
import type { InsertDailyPhoto } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Upload, X, Loader2, AlertCircle } from "lucide-react";
import { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface PhotoUploadProps {
  onUpload?: () => void;
}

async function uploadFile(file: File): Promise<{ fileUrl: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/chat/upload", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error("Failed to upload file");
  }
  const result = await res.json();
  return { fileUrl: result.file.url };
}

async function createPhotoEntry(newPhoto: InsertDailyPhoto): Promise<any> {
  const res = await fetch("/api/photos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newPhoto),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create photo entry");
  }
  return res.json();
}

export function PhotoUpload({ onUpload }: PhotoUploadProps) {
  const { toast } = useToast();
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({ mutationFn: uploadFile });
  const photoMutation = useMutation({ mutationFn: createPhotoEntry });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      const { fileUrl } = await uploadMutation.mutateAsync(file);
      await photoMutation.mutateAsync({ photoUrl: fileUrl, caption });

      toast({ title: "نجاح", description: "تم تحميل الصورة بنجاح." });
      handleRemove();
      onUpload?.();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error.message || "فشلت العملية.",
        variant: "destructive",
      });
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setFile(null);
    setCaption("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const mutationPending = uploadMutation.isPending || photoMutation.isPending;

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {!preview ? (
          <div
            className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 text-center hover-elevate transition-all cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            data-testid="dropzone-photo"
          >
            <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">أضف صورة أو فيديو اليوم</p>
            <p className="text-sm text-muted-foreground mb-4">
              اضغط هنا للاختيار أو اسحب الملف هنا
            </p>
            <Button variant="outline" data-testid="button-select-photo">
              <Upload className="h-4 w-4 ml-2" />
              اختر ملف
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative rounded-lg overflow-hidden">
              {file?.type.startsWith("video") ? (
                <video
                  src={preview}
                  controls
                  className="w-full h-64 object-cover"
                />
              ) : (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-64 object-cover"
                  data-testid="img-preview"
                />
              )}
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-2 left-2"
                onClick={handleRemove}
                data-testid="button-remove-photo"
                disabled={mutationPending}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="caption">وصف (اختياري)</Label>
              <Textarea
                id="caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="اكتب وصف للحظة..."
                rows={3}
                data-testid="input-photo-caption"
                disabled={mutationPending}
              />
            </div>

            {(uploadMutation.isError || photoMutation.isError) && (
              <div className="flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-md">
                <AlertCircle className="h-4 w-4" />
                <span>
                  {uploadMutation.error?.message ||
                    photoMutation.error?.message}
                </span>
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleUpload}
              data-testid="button-upload-photo"
              disabled={mutationPending}
            >
              {mutationPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" /> جاري
                  الحفظ...
                </>
              ) : (
                "حفظ"
              )}
            </Button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
          className="hidden"
          data-testid="input-file"
        />
      </div>
    </Card>
  );
}
