import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InsertNote } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle } from "lucide-react";

async function awardPoints(action: string): Promise<any> {
  await fetch("/api/gamification/award", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
}

interface AddNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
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

export function AddNoteDialog({
  open,
  onOpenChange,
  onSuccess,
}: AddNoteDialogProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      toast({ title: "نجاح", description: "تمت إضافة الملاحظة بنجاح." });
      awardPoints("create_note");
      onSuccess();
      onOpenChange(false);
      // Reset form
      setTitle("");
      setContent("");
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message || "فشلت عملية إضافة الملاحظة.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!title) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال العنوان.",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({
      title,
      content,
      type: "text",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-add-note">
        <DialogHeader>
          <DialogTitle>إضافة ملاحظة جديدة</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">العنوان</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: أفكار للمشروع"
              data-testid="input-note-title"
              disabled={mutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">المحتوى</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="اكتب ملاحظتك هنا..."
              rows={5}
              data-testid="input-note-content"
              disabled={mutation.isPending}
            />
          </div>

          {mutation.isError && (
            <div className="flex items-center gap-2 text-red-600 bg-red-100 p-3 rounded-md">
              <AlertCircle className="h-4 w-4" />
              <span>{mutation.error.message}</span>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
              disabled={mutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              data-testid="button-save-note"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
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
