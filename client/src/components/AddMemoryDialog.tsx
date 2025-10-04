import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Video,
  Camera,
  Upload,
  Square,
  Circle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertDailyPhoto, InsertNote } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MoodSelector } from "@/components/MoodSelector";
import { RecordButton } from "@/components/RecordButton";
import { useToast } from "@/hooks/use-toast";

async function awardPoints(action: string): Promise<any> {
  await fetch("/api/gamification/award", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
}

interface AddMemoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// ... (uploadFile and createPhotoEntry functions remain the same)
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

async function createNote(newNote: InsertNote): Promise<any> {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newNote),
  });
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || "Failed to create note");
  }
  return res.json();
}

export function AddMemoryDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddMemoryDialogProps) {
  const { toast } = useToast();
  const [step, setStep] = useState("select"); // select, capture, preview
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [caption, setCaption] = useState("");
  const [mood, setMood] = useState<number | undefined>();
  const [note, setNote] = useState("");
  const [audioNoteBlob, setAudioNoteBlob] = useState<Blob | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const uploadMutation = useMutation({ mutationFn: uploadFile });
  const photoMutation = useMutation({ mutationFn: createPhotoEntry });
  const noteMutation = useMutation({ mutationFn: createNote });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setMediaBlob(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setMediaType(selectedFile.type.startsWith("video") ? "video" : "image");
      setStep("preview");
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setMediaStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStep("capture");
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("لا يمكن الوصول إلى الكاميرا. الرجاء التأكد من منح الإذن.");
    }
  };

  const stopCamera = useCallback(() => {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      setMediaStream(null);
    }
  }, [mediaStream]);

  const handleClose = () => {
    stopCamera();
    onOpenChange(false);
    setStep("select");
    setPreviewUrl(null);
    setMediaBlob(null);
    setCaption("");
    setMood(undefined);
    setNote("");
    setAudioNoteBlob(null);
  };

  const takePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            setMediaBlob(blob);
            setPreviewUrl(URL.createObjectURL(blob));
            setMediaType("image");
            setStep("preview");
            stopCamera();
          }
        }, "image/jpeg");
      }
    }
  };

  const toggleRecording = () => {
    if (!isRecording) {
      if (mediaStream) {
        mediaRecorderRef.current = new MediaRecorder(mediaStream);
        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = () => {
          const videoBlob = new Blob(audioChunksRef.current, {
            type: "video/webm",
          });
          setMediaBlob(videoBlob);
          setPreviewUrl(URL.createObjectURL(videoBlob));
          setMediaType("video");
          setStep("preview");
          audioChunksRef.current = [];
          stopCamera();
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
      }
    } else {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    }
  };

  const handleSave = async () => {
    if (!mediaBlob) return;

    try {
      const { fileUrl } = await uploadMutation.mutateAsync(mediaBlob);
      const photoRes = await photoMutation.mutateAsync({
        photoUrl: fileUrl,
        caption,
        mood,
      });

      if (note) {
        await noteMutation.mutateAsync({
          title: `ملاحظة على الصورة: ${caption || "بدون عنوان"}`,
          content: note,
          type: "text",
          linkedPhotoId: photoRes.id,
        });
      }

      if (audioNoteBlob) {
        const { fileUrl: audioUrl } =
          await uploadMutation.mutateAsync(audioNoteBlob);
        await noteMutation.mutateAsync({
          title: `ملاحظة صوتية على الصورة: ${caption || "بدون عنوان"}`,
          type: "audio",
          audioUrl,
          linkedPhotoId: photoRes.id,
        });
      }

      awardPoints("create_photo");

      toast({ title: "نجاح", description: "تم حفظ الذكرى بنجاح." });
      onSuccess();
      handleClose();
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error.message || "فشلت العملية.",
        variant: "destructive",
      });
    }
  };

  const mutationPending =
    uploadMutation.isPending ||
    photoMutation.isPending ||
    noteMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إضافة ذكرى جديدة</DialogTitle>
        </DialogHeader>

        {step === "select" && (
          <div className="grid grid-cols-2 gap-4 p-8">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="outline"
              className="h-32 flex-col gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-8 w-8" />
              <span>رفع ملف</span>
            </Button>
            <Button
              variant="outline"
              className="h-32 flex-col gap-2"
              onClick={startCamera}
            >
              <Camera className="h-8 w-8" />
              <span>التقاط صورة/فيديو</span>
            </Button>
          </div>
        )}

        {step === "capture" && (
          <div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full rounded-md"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex justify-center gap-4 mt-4">
              <Button onClick={takePicture} disabled={isRecording}>
                التقاط صورة
              </Button>
              <Button
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "default"}
              >
                {isRecording ? (
                  <Square className="h-4 w-4 ml-2" />
                ) : (
                  <Circle className="h-4 w-4 ml-2" />
                )}
                {isRecording ? "إيقاف التسجيل" : "بدء التسجيل"}
              </Button>
            </div>
          </div>
        )}

        {step === "preview" && previewUrl && (
          <div className="space-y-4">
            {mediaType === "image" ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full rounded-md max-h-[400px] object-contain"
              />
            ) : (
              <video
                src={previewUrl}
                controls
                autoPlay
                className="w-full rounded-md max-h-[400px]"
              />
            )}

            <div className="space-y-2">
              <Label htmlFor="caption">وصف</Label>
              <Textarea
                id="caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="صف هذه اللحظة..."
                disabled={mutationPending}
              />
            </div>

            <div className="space-y-2">
              <Label>تقييم اللحظة</Label>
              <MoodSelector value={mood} onChange={setMood} />
            </div>

            <div className="space-y-2">
              <Label>ملاحظة كتابية</Label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="أضف ملاحظة..."
                disabled={mutationPending}
              />
            </div>

            <div className="space-y-2">
              <Label>ملاحظة صوتية</Label>
              <RecordButton onRecordStop={setAudioNoteBlob} />
              {audioNoteBlob && (
                <p className="text-sm text-muted-foreground">
                  تم تسجيل ملاحظة صوتية.
                </p>
              )}
            </div>

            {(uploadMutation.isError ||
              photoMutation.isError ||
              noteMutation.isError) && (
              <div className="flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-md">
                <AlertCircle className="h-4 w-4" />
                <span>
                  {uploadMutation.error?.message ||
                    photoMutation.error?.message ||
                    noteMutation.error?.message}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep("select")}
                disabled={mutationPending}
              >
                إعادة
              </Button>
              <Button onClick={handleSave} disabled={mutationPending}>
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
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
