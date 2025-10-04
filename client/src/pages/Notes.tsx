import { AddAudioNoteDialog } from "@/components/AddAudioNoteDialog";
import { NoteCard } from "@/components/NoteCard";
import { RecordButton } from "@/components/RecordButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  FileText,
  Mic,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Note } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { AddNoteDialog } from "@/components/AddNoteDialog";

async function fetchNotes(): Promise<Note[]> {
  const res = await fetch("/api/notes");
  if (!res.ok) {
    throw new Error("Network response was not ok");
  }
  return res.json();
}

export default function Notes() {
  const [addNoteOpen, setAddNoteOpen] = useState(false);
  const [addAudioNoteOpen, setAddAudioNoteOpen] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "text" | "audio">("all");

  const {
    data: allNotes = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<Note[]>({
    queryKey: ["notes"],
    queryFn: fetchNotes,
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: string) =>
      fetch(`/api/notes/${noteId}`, { method: "DELETE" }),
    onSuccess: () => {
      refetch();
    },
  });

  const handleDeleteNote = (noteId: string) => {
    deleteNoteMutation.mutate(noteId);
  };

  const handleRecordStop = (blob: Blob, mimeType: string) => {
    setAudioBlob(blob);
    setAudioMimeType(mimeType);
    setAddAudioNoteOpen(true);
  };

  const filteredNotes = allNotes.filter((note) => {
    const matchesSearch = !searchQuery || note.title.includes(searchQuery);
    const matchesType = filterType === "all" || note.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">الملاحظات</h1>
        <Button
          onClick={() => setAddNoteOpen(true)}
          data-testid="button-add-note"
        >
          <Plus className="h-4 w-4 ml-2" />
          ملاحظة جديدة
        </Button>
      </div>

      <Card className="p-4">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الملاحظات..."
              className="pr-10"
              data-testid="input-search-notes"
            />
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant={filterType === "all" ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setFilterType("all")}
              data-testid="badge-filter-all"
            >
              الكل
            </Badge>
            <Badge
              variant={filterType === "text" ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setFilterType("text")}
              data-testid="badge-filter-text"
            >
              <FileText className="h-3 w-3 ml-1" />
              نصية
            </Badge>
            <Badge
              variant={filterType === "audio" ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setFilterType("audio")}
              data-testid="badge-filter-audio"
            >
              <Mic className="h-3 w-3 ml-1" />
              صوتية
            </Badge>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))
        ) : isError ? (
          <div className="col-span-full">
            <Card className="p-12 text-center">
              <AlertTriangle className="mx-auto h-12 w-12 text-destructive" />
              <p className="mt-4 text-destructive">
                حدث خطأ أثناء جلب الملاحظات.
              </p>
              <Button className="mt-4" onClick={() => refetch()}>
                حاول مرة أخرى
              </Button>
            </Card>
          </div>
        ) : filteredNotes.length > 0 ? (
          filteredNotes.map((note) => (
            <NoteCard key={note.id} {...note} onDelete={handleDeleteNote} />
          ))
        ) : (
          <div className="col-span-full">
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">لا توجد ملاحظات بعد</p>
              <Button className="mt-4" onClick={() => setAddNoteOpen(true)}>
                <Plus className="h-4 w-4 ml-2" />
                إضافة أول ملاحظة
              </Button>
            </Card>
          </div>
        )}
      </div>

      <RecordButton onRecordStop={handleRecordStop} />

      <AddNoteDialog
        open={addNoteOpen}
        onOpenChange={setAddNoteOpen}
        onSuccess={() => refetch()}
      />
      <AddAudioNoteDialog
        open={addAudioNoteOpen}
        onOpenChange={setAddAudioNoteOpen}
        onSuccess={() => refetch()}
        audioBlob={audioBlob}
        audioMimeType={audioMimeType}
      />
    </div>
  );
}
