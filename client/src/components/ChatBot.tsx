import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, Send, User, Paperclip, X, File } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ChatMessage } from "@shared/schema";

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  path: string;
  preview?: string;
}

export function ChatBot() {
  const { language, t } = useLanguage();
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: chatHistory = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/history"],
  });

  const messages: Message[] = chatHistory.map((msg) => ({
    id: msg.id,
    role: msg.role as "user" | "model",
    content: msg.content,
    timestamp: new Date(msg.timestamp),
  }));

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/chat/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
      return await response.json();
    },
  });

  const chatMutation = useMutation({
    mutationFn: async ({
      message,
      attachmentIds,
    }: {
      message: string;
      attachmentIds?: string[];
    }) => {
      const response = await apiRequest("POST", "/api/chat", {
        message,
        language,
        attachmentIds,
      });
      const data = await response.json();
      return data as { response: string; timestamp: string };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/history"] });
      setAttachments([]);
    },
  });

  const handleFileSelect = async (files: FileList | null) => {
    if (!files) return;

    for (const file of Array.from(files)) {
      try {
        const result = await uploadMutation.mutateAsync(file);
        const newAttachment: FileAttachment = result.file;

        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setAttachments((prev) => [
              ...prev,
              {
                ...newAttachment,
                preview: e.target?.result as string,
              },
            ]);
          };
          reader.readAsDataURL(file);
        } else {
          setAttachments((prev) => [...prev, newAttachment]);
        }
      } catch (error) {
        console.error("File upload error:", error);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSend = () => {
    if (!input.trim() && attachments.length === 0) return;
    if (chatMutation.isPending) return;

    const attachmentIds = attachments.map((a) => a.id);
    chatMutation.mutate({
      message: input || "ما رأيك في هذه الصورة/الملف؟",
      attachmentIds: attachmentIds.length > 0 ? attachmentIds : undefined,
    });
    setInput("");
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatMutation.isPending]);

  const initialMessage =
    language === "ar"
      ? "مرحباً! أنا مريم، صديقتك وساعدتك الشخصية. كيف يمكنني مساعدتك اليوم؟ 💙"
      : "Hello! I'm Mariam, your friend and personal assistant. How can I help you today? 💙";

  const displayMessages =
    messages.length === 0
      ? [
          {
            id: "initial",
            role: "model" as const,
            content: initialMessage,
            timestamp: new Date(),
          },
        ]
      : messages;

  return (
    <Card className="flex flex-col h-[600px] overflow-hidden">
      <div className="p-4 border-b flex items-center gap-3 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="p-2 rounded-full bg-primary/20 shadow-sm">
          <Bot className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">{t("aiAssistant")}</h3>
          <p className="text-xs text-muted-foreground">
            {t("alwaysAvailable")}
          </p>
        </div>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn("flex-1 relative", isDragging && "bg-primary/5")}
      >
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4">
            {displayMessages.map((message, index) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                  message.role === "user" ? "flex-row-reverse" : "flex-row",
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Avatar className="h-8 w-8 shadow-sm">
                  <AvatarFallback
                    className={cn(
                      "transition-colors",
                      message.role === "model"
                        ? "bg-primary/10 text-primary"
                        : "bg-gradient-to-br from-blue-500 to-purple-500 text-white",
                    )}
                  >
                    {message.role === "model" ? (
                      <Bot className="h-4 w-4" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    "flex-1 space-y-1",
                    message.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "inline-block max-w-[85%] p-3 rounded-2xl whitespace-pre-wrap shadow-md transition-all hover:shadow-lg hover:scale-[1.02]",
                      message.role === "user"
                        ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white rounded-br-sm"
                        : "bg-muted/80 backdrop-blur-sm rounded-bl-sm",
                    )}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  </div>
                  <p
                    className={cn(
                      "text-xs text-muted-foreground px-1",
                      message.role === "user" ? "text-right" : "text-left",
                    )}
                  >
                    {message.timestamp.toLocaleTimeString(
                      language === "ar" ? "ar-EG" : "en-US",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </p>
                </div>
              </div>
            ))}

            {chatMutation.isError && (
              <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2">
                <Avatar className="h-8 w-8 shadow-sm">
                  <AvatarFallback className="bg-destructive/10 text-destructive">
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="inline-block p-3 rounded-2xl bg-destructive/10 text-destructive rounded-bl-sm shadow-md">
                    <p className="text-sm leading-relaxed">
                      {chatMutation.error.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {chatMutation.isPending && (
              <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2">
                <Avatar className="h-8 w-8 shadow-sm">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="inline-block p-3 rounded-2xl bg-muted/80 backdrop-blur-sm rounded-bl-sm shadow-md">
                    <div className="flex gap-1">
                      <div
                        className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="w-2 h-2 rounded-full bg-primary/60 animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {isDragging && (
          <div className="absolute inset-0 bg-primary/10 backdrop-blur-sm flex items-center justify-center border-2 border-dashed border-primary rounded-lg m-4 animate-in fade-in">
            <div className="text-center">
              <Paperclip className="h-12 w-12 text-primary mx-auto mb-2" />
              <p className="text-lg font-semibold text-primary">
                {language === "ar" ? "أسقط الملفات هنا" : "Drop files here"}
              </p>
            </div>
          </div>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="px-4 py-2 border-t bg-muted/50">
          <div className="flex gap-2 flex-wrap">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="relative group animate-in fade-in slide-in-from-bottom-2"
              >
                {attachment.preview ? (
                  <div className="relative">
                    <img
                      src={attachment.preview}
                      alt={attachment.name}
                      className="h-20 w-20 object-cover rounded-lg shadow-md"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeAttachment(attachment.id)}
                      data-testid={`button-remove-attachment-${attachment.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-background px-3 py-2 rounded-lg shadow-md">
                    <File className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs max-w-[100px] truncate">
                      {attachment.name}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeAttachment(attachment.id)}
                      data-testid={`button-remove-attachment-${attachment.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t bg-muted/30">
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
            accept="image/*,.txt,.pdf,.doc,.docx"
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => fileInputRef.current?.click()}
            disabled={chatMutation.isPending}
            className="shrink-0 hover:bg-primary/10 transition-colors"
            data-testid="button-attach-file"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={t("typeMessage")}
            data-testid="input-chat"
            className="flex-1 bg-background shadow-sm focus-visible:ring-primary transition-all"
            disabled={chatMutation.isPending}
          />
          <Button
            onClick={handleSend}
            size="icon"
            data-testid="button-send-message"
            disabled={
              chatMutation.isPending ||
              (!input.trim() && attachments.length === 0)
            }
            className="shrink-0 shadow-md hover:shadow-lg transition-all hover:scale-105"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
