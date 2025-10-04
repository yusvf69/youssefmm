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
import { useToast } from "@/hooks/use-toast";
import { Music2, FolderPlus, Upload, Search, Download, Play, Trash2, Folder } from "lucide-react";
import { motion } from "framer-motion";

export default function MusicLibrary() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState("#3b82f6");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadArtist, setUploadArtist] = useState("");
  const [uploadAlbum, setUploadAlbum] = useState("");
  const [uploadFolderId, setUploadFolderId] = useState("");

  const { data: folders = [] } = useQuery({
    queryKey: ["/api/folders", "music"],
    queryFn: () => fetch("/api/folders?type=music").then(r => r.json()),
  });

  const { data: music = [] } = useQuery({
    queryKey: ["/api/music", selectedFolder],
    queryFn: () => {
      const url = selectedFolder ? `/api/music?folderId=${selectedFolder}` : "/api/music";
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

  const uploadMusicMutation = useMutation({
    mutationFn: async () => {
      if (!uploadFile) throw new Error("No file selected");
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("title", uploadTitle || uploadFile.name);
      formData.append("artist", uploadArtist);
      formData.append("album", uploadAlbum);
      if (uploadFolderId) formData.append("folderId", uploadFolderId);
      
      const response = await fetch("/api/music/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/music"] });
      setIsUploadDialogOpen(false);
      setUploadFile(null);
      setUploadTitle("");
      setUploadArtist("");
      setUploadAlbum("");
      setUploadFolderId("");
      toast({ title: isRTL ? "تم رفع الملف بنجاح" : "File uploaded successfully" });
    },
    onError: (error: any) => {
      toast({
        title: isRTL ? "فشل رفع الملف" : "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMusicMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/music/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/music"] });
      toast({ title: isRTL ? "تم حذف الأغنية" : "Music deleted" });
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
            <Music2 className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">{isRTL ? "مكتبة الموسيقى" : "Music Library"}</h1>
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
                    onClick={() => createFolderMutation.mutate({ name: folderName, type: "music", color: folderColor, icon: "music" })}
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
                <Button variant="outline" size="sm" data-testid="button-upload-music">
                  <Upload className="w-4 h-4 mr-2" />
                  {isRTL ? "رفع أغنية" : "Upload Music"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? "رفع أغنية جديدة" : "Upload New Music"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>{isRTL ? "الملف" : "File"}</Label>
                    <Input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      data-testid="input-music-file"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "العنوان" : "Title"}</Label>
                    <Input
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder={isRTL ? "عنوان الأغنية" : "Song title"}
                      data-testid="input-music-title"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "الفنان" : "Artist"}</Label>
                    <Input
                      value={uploadArtist}
                      onChange={(e) => setUploadArtist(e.target.value)}
                      placeholder={isRTL ? "اسم الفنان" : "Artist name"}
                      data-testid="input-music-artist"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "الألبوم" : "Album"}</Label>
                    <Input
                      value={uploadAlbum}
                      onChange={(e) => setUploadAlbum(e.target.value)}
                      placeholder={isRTL ? "اسم الألبوم" : "Album name"}
                      data-testid="input-music-album"
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? "المجلد" : "Folder"}</Label>
                    <Select value={uploadFolderId} onValueChange={setUploadFolderId}>
                      <SelectTrigger data-testid="select-music-folder">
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
                    onClick={() => uploadMusicMutation.mutate()}
                    disabled={!uploadFile || uploadMusicMutation.isPending}
                    className="w-full"
                    data-testid="button-upload-confirm"
                  >
                    {uploadMusicMutation.isPending ? (isRTL ? "جاري الرفع..." : "Uploading...") : (isRTL ? "رفع" : "Upload")}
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
                  <DialogTitle>{isRTL ? "البحث عن موسيقى أونلاين" : "Search Music Online"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isRTL ? "ابحث عن أغنية..." : "Search for a song..."}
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
                  <p className="font-medium">{isRTL ? "كل الأغاني" : "All Music"}</p>
                  <p className="text-sm text-muted-foreground">{music.length}</p>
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
                      {music.filter((m: any) => m.folderId === folder.id).length}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Music List */}
        <div>
          <h2 className="text-lg font-semibold mb-3">
            {selectedFolder
              ? folders.find((f: any) => f.id === selectedFolder)?.name
              : isRTL ? "كل الأغاني" : "All Music"}
          </h2>
          {music.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Music2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {isRTL ? "لا توجد أغاني حتى الآن" : "No music yet"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {music.map((track: any) => (
                <motion.div
                  key={track.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card data-testid={`music-card-${track.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-16 h-16 bg-primary/10 rounded flex items-center justify-center">
                          <Music2 className="w-8 h-8 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{track.title}</h3>
                          {track.artist && (
                            <p className="text-sm text-muted-foreground truncate">{track.artist}</p>
                          )}
                          {track.album && (
                            <p className="text-xs text-muted-foreground truncate">{track.album}</p>
                          )}
                          <div className="flex gap-2 mt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(track.fileUrl, "_blank")}
                              data-testid={`button-play-${track.id}`}
                            >
                              <Play className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteMusicMutation.mutate(track.id)}
                              data-testid={`button-delete-${track.id}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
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
