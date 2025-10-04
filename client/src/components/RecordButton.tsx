import { Button } from "@/components/ui/button";
import { Mic, Square } from "lucide-react";
import { useState, useRef } from "react";
import { cn } from "@/lib/utils";

interface RecordButtonProps {
  onRecordStart?: () => void;
  onRecordStop?: (audioBlob: Blob, mimeType: string) => void;
}

export function RecordButton({
  onRecordStart,
  onRecordStop,
}: RecordButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleToggle = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        mediaRecorderRef.current = new MediaRecorder(stream);
        const mimeType = mediaRecorderRef.current.mimeType;

        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mimeType,
          });
          onRecordStop?.(audioBlob, mimeType);
          audioChunksRef.current = [];
          stream.getTracks().forEach((track) => track.stop()); // Stop the stream
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);
        onRecordStart?.();
      } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("لا يمكن الوصول إلى الميكروفون. الرجاء التأكد من منح الإذن.");
      }
    } else {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    }
  };

  return (
    <Button
      size="icon"
      onClick={handleToggle}
      data-testid="button-record"
      className={cn(
        "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50 transition-all",
        isRecording
          ? "bg-destructive hover:bg-destructive/90 animate-pulse"
          : "bg-chart-5 hover:bg-chart-5/90",
      )}
    >
      {isRecording ? (
        <Square className="h-6 w-6 text-white" />
      ) : (
        <Mic className="h-6 w-6 text-white" />
      )}
    </Button>
  );
}
