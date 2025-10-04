import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/lib/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, FolderPlus, Upload, Search, Trash2, Folder } from "lucide-react";
import { motion } from "framer-motion";

export default function BooksLibrary() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState("#10b981");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadAuthor, setUploadAuthor] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFolderId, setUploadFolderId] = useState("");

  const { data: folders = [] } = useQuery({
    queryKey: ["/api/folders", "books"],
    queryFn: () => fetch("/api/folders?type=books").then(r => r.json()),
  });

  const { data: books = [] } = useQuery({
    queryKey: ["/api/books", selectedFolder],
    queryFn: () => {
      const url = selectedFolder ? `/api/books?folderId=${selectedFolder}` : "/api/books";
      return fetch(url).then(r => r.json());
    },
  });

  const createFolderMutation = useMutation({
    mutationFn: async (data: { name: string; type: string; color: string; icon: string }) =>
      apiRequest("POST", "/api/folders", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      setIsFolderDialogOpen(false);
      setFolderName("");
      toast({ title: isRTL ? "تم إنشاء المجلد بنجاح" : "Folder created successfully" });
    },
  });

  const uploadBookMutation = useMutation({
    mutationFn: async () => {
      if (!uploadFile) throw new Error("No file selected");
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("title", uploadTitle || uploadFile.name);
      formData.append("author", uploadAuthor);
      formData.append("description", uploadDescription);
      if (uploadFolderId) formData.append("folderId", uploadFolderId);
      
      const response = await fetch("/api/books/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      setIsUploadDialogOpen(false);
      setUploadFile(null);
      setUploadTitle("");
      setUploadAuthor("");
      setUploadDescription("");
      setUploadFolderId("");
      toast({ title: isRTL ? "تم رفع الكتاب بنجاح" : "Book uploaded successfully" });
    },
    onError: (error: any) => {
      toast({
        title: isRTL ? "فشل رفع الكتاب" : "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteBookMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/books/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      toast({ title: isRTL ? "تم حذف الكتاب" : "Book deleted" });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/folders/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/folders"] });
      if (selectedFolder) setSelectedFolder(null);
      toast({ title: isRTL ? "تم حذف المجلد" : "Folder deleted" });
    },
  });

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">{isRTL ? "مكتبة الكتب" : "Books Library"}</h1>
          </div>
          <div className="flex gap-2">
            <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-create-folder">
                  <FolderPlus className="w-4 h-4 mr-2" />
                  {isRTL ? "مجلد جديد" : "New Folder"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? "إنشاء مجلد جديد" : "Create New Folder"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>{isRTL ? "اسم المجلد" : "Folder Name"}</Label>
                    <Input
                      value={folderName}
                      onChange={(e) => setFolderName(e.target.value)}
                      placeholder={isRTL ? "أدخل اسم المجلد" : "Enter folder name"}
                      data-testid="input-folder-name"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "اللون" : "Color"}</Label>
                    <Input
                      type="color"
                      value={folderColor}
                      onChange={(e) => setFolderColor(e.target.value)}
                      data-testid="input-folder-color"
                    />
                  </div>
                  <Button
                    onClick={() => createFolderMutation.mutate({ name: folderName, type: "books", color: folderColor, icon: "book" })}
                    disabled={!folderName || createFolderMutation.isPending}
                    className="w-full"
                    data-testid="button-save-folder"
                  >
                    {createFolderMutation.isPending ? (isRTL ? "جاري الحفظ..." : "Saving...") : (isRTL ? "حفظ" : "Save")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-upload-book">
                  <Upload className="w-4 h-4 mr-2" />
                  {isRTL ? "رفع كتاب" : "Upload Book"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? "رفع كتاب جديد" : "Upload New Book"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>{isRTL ? "الملف" : "File"}</Label>
                    <Input
                      type="file"
                      accept=".pdf,.epub,.mobi"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      data-testid="input-book-file"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "العنوان" : "Title"}</Label>
                    <Input
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder={isRTL ? "عنوان الكتاب" : "Book title"}
                      data-testid="input-book-title"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "المؤلف" : "Author"}</Label>
                    <Input
                      value={uploadAuthor}
                      onChange={(e) => setUploadAuthor(e.target.value)}
                      placeholder={isRTL ? "اسم المؤلف" : "Author name"}
                      data-testid="input-book-author"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "الوصف" : "Description"}</Label>
                    <Textarea
                      value={uploadDescription}
                      onChange={(e) => setUploadDescription(e.target.value)}
                      placeholder={isRTL ? "وصف الكتاب" : "Book description"}
                      data-testid="input-book-description"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "المجلد" : "Folder"}</Label>
                    <Select value={uploadFolderId} onValueChange={setUploadFolderId}>
                      <SelectTrigger data-testid="select-book-folder">
                        <SelectValue placeholder={isRTL ? "اختر مجلد" : "Select folder"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">{isRTL ? "بدون مجلد" : "No folder"}</SelectItem>
                        {folders.map((folder: any) => (
                          <SelectItem key={folder.id} value={folder.id}>
                            {folder.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={() => uploadBookMutation.mutate()}
                    disabled={!uploadFile || uploadBookMutation.isPending}
                    className="w-full"
                    data-testid="button-upload-confirm"
                  >
                    {uploadBookMutation.isPending ? (isRTL ? "جاري الرفع..." : "Uploading...") : (isRTL ? "رفع" : "Upload")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-search-online">
                  <Search className="w-4 h-4 mr-2" />
                  {isRTL ? "ابحث أونلاين" : "Search Online"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? "البحث عن كتب أونلاين" : "Search Books Online"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isRTL ? "ابحث عن كتاب..." : "Search for a book..."}
                    data-testid="input-search-query"
                  />
                  <div className="text-center text-muted-foreground">
                    {isRTL ? "سيتم إضافة هذه الميزة قريباً" : "This feature will be added soon"}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Folders */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">{isRTL ? "المجلدات" : "Folders"}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                className={`cursor-pointer transition-colors ${!selectedFolder ? "border-primary" : ""}`}
                onClick={() => setSelectedFolder(null)}
                data-testid="folder-all"
              >
                <CardContent className="p-4 text-center">
                  <Folder className="w-12 h-12 mx-auto mb-2 text-primary" />
                  <p className="font-medium">{isRTL ? "كل الكتب" : "All Books"}</p>
                  <p className="text-sm text-muted-foreground">{books.length}</p>
                </CardContent>
              </Card>
            </motion.div>

            {folders.map((folder: any) => (
              <motion.div
                key={folder.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card
                  className={`cursor-pointer transition-colors ${selectedFolder === folder.id ? "border-primary" : ""}`}
                  onClick={() => setSelectedFolder(folder.id)}
                  data-testid={`folder-${folder.id}`}
                >
                  <CardContent className="p-4 text-center relative">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-1 right-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFolderMutation.mutate(folder.id);
                      }}
                      data-testid={`button-delete-folder-${folder.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <Folder className="w-12 h-12 mx-auto mb-2" style={{ color: folder.color }} />
                    <p className="font-medium">{folder.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {books.filter((b: any) => b.folderId === folder.id).length}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Books List */}
        <div>
          <h2 className="text-lg font-semibold mb-3">
            {selectedFolder
              ? folders.find((f: any) => f.id === selectedFolder)?.name
              : isRTL ? "كل الكتب" : "All Books"}
          </h2>
          {books.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {isRTL ? "لا توجد كتب حتى الآن" : "No books yet"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {books.map((book: any) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card data-testid={`book-card-${book.id}`} className="h-full">
                    <CardContent className="p-4">
                      <div className="flex flex-col h-full">
                        <div className="flex-shrink-0 w-full aspect-[3/4] bg-primary/10 rounded mb-3 flex items-center justify-center">
                          <BookOpen className="w-16 h-16 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold line-clamp-2 mb-1">{book.title}</h3>
                          {book.author && (
                            <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{book.author}</p>
                          )}
                          {book.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{book.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => window.open(book.fileUrl, "_blank")}
                            data-testid={`button-open-${book.id}`}
                          >
                            {isRTL ? "فتح" : "Open"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteBookMutation.mutate(book.id)}
                            data-testid={`button-delete-${book.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
