import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertNote } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle, Play, Pause } from "lucide-react";

async function awardPoints(action: string): Promise<any> {
  await fetch("/api/gamification/award", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
}

interface AddAudioNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  audioBlob: Blob | null;
  audioMimeType: string | null;
}

async function uploadAudio(
  audioBlob: Blob,
  mimeType: string,
): Promise<{ fileUrl: string }> {
  const formData = new FormData();
  formData.append("file", audioBlob, `recording.${mimeType.split("/")[1]}`);
  const res = await fetch("/api/chat/upload", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error("Failed to upload audio");
  }
  const result = await res.json();
  return { fileUrl: result.file.url };
}

async function createNote(newNote: InsertNote): Promise<any> {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newNote),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create note");
  }
  return res.json();
}

export function AddAudioNoteDialog({
  open,
  onOpenChange,
  onSuccess,
  audioBlob,
  audioMimeType,
}: AddAudioNoteDialogProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [audioBlob]);

  const uploadMutation = useMutation({
    mutationFn: (data: { audioBlob: Blob; audioMimeType: string }) =>
      uploadAudio(data.audioBlob, data.audioMimeType),
  });
  const noteMutation = useMutation({ mutationFn: createNote });

  const handleSubmit = async () => {
    if (!title || !audioBlob || !audioMimeType) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال العنوان.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { fileUrl } = await uploadMutation.mutateAsync({
        audioBlob,
        audioMimeType,
      });
      await noteMutation.mutateAsync({
        title,
        type: "audio",
        audioUrl: fileUrl,
      });

      toast({
        title: "نجاح",
        description: "تمت إضافة الملاحظة الصوتية بنجاح.",
      });
      onSuccess();
      onOpenChange(false);
      setTitle("");
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error.message || "فشلت العملية.",
        variant: "destructive",
      });
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const mutationPending = uploadMutation.isPending || noteMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-add-audio-note">
        <DialogHeader>
          <DialogTitle>إضافة ملاحظة صوتية</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">العنوان</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: أفكار للاجتماع"
              data-testid="input-note-title"
              disabled={mutationPending}
            />
          </div>

          {audioUrl && (
            <div className="space-y-2">
              <Label>التسجيل</Label>
              <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={togglePlay}
                  data-testid="button-play-audio"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5" />
                  )}
                </Button>
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                />
                <p className="text-sm text-muted-foreground">معاينة التسجيل</p>
              </div>
            </div>
          )}

          {(uploadMutation.isError || noteMutation.isError) && (
            <div className="flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-md">
              <AlertCircle className="h-4 w-4" />
              <span>
                {uploadMutation.error?.message || noteMutation.error?.message}
              </span>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
              disabled={mutationPending}
            >
              إلغاء
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              data-testid="button-save-note"
              disabled={mutationPending}
            >
              {mutationPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" /> جاري
                  الحفظ...
                </>
              ) : (
                "حفظ الملاحظة"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
