import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  FileText,
  Mic,
  Play,
  Pause,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

interface NoteCardProps {
  id: string;
  title: string;
  content?: string;
  type: "text" | "audio";
  audioUrl?: string;
  linkedTask?: string;
  createdAt: string;
  onPlay?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function NoteCard({
  id,
  title,
  content,
  type,
  audioUrl,
  linkedTask,
  createdAt,
  onPlay,
  onDelete,
}: NoteCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    console.log("audioUrl:", audioUrl);
    if (type === "audio" && audioUrl) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.oncanplay = () => {
        setDuration(audioRef.current?.duration || 0);
      };
      audioRef.current.onloadedmetadata = () => {
        setDuration(audioRef.current?.duration || 0);
      };
      audioRef.current.ontimeupdate = () => {
        setCurrentTime(audioRef.current?.currentTime || 0);
      };
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
    }
    return () => {
      audioRef.current?.pause();
    };
  }, [type, audioUrl]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <Card
      className="p-4 hover-elevate transition-all"
      data-testid={`card-note-${id}`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "p-1.5 rounded-md",
                type === "audio" ? "bg-chart-5/10" : "bg-primary/10",
              )}
            >
              {type === "audio" ? (
                <Mic className="h-4 w-4 text-chart-5" />
              ) : (
                <FileText className="h-4 w-4 text-primary" />
              )}
            </div>
            <h3 className="font-medium text-sm">{title}</h3>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">{createdAt}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onDelete?.(id)}
            >
              <Trash2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {content && type === "text" && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {content}
          </p>
        )}

        {type === "audio" && audioUrl && (
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              onClick={handlePlayPause}
              data-testid={`button-play-${id}`}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-chart-5 transition-all"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {duration
                ? `${new Date(currentTime * 1000).toISOString().substr(14, 5)} / ${new Date(duration * 1000).toISOString().substr(14, 5)}`
                : "00:00 / 00:00"}
            </span>
          </div>
        )}

        {linkedTask && (
          <Badge variant="outline" className="text-xs gap-1">
            <LinkIcon className="h-3 w-3" />
            {linkedTask}
          </Badge>
        )}
      </div>
    </Card>
  );
}
