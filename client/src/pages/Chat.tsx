import { ChatBot } from "@/components/ChatBot";

export default function Chat() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">مساعدتك الذكية</h1>
        <p className="text-muted-foreground mt-1">
          اطلب أي شيء وسأساعدك في إدارة مهامك وأموالك
        </p>
      </div>

      <div className="max-w-4xl">
        <ChatBot />
      </div>
    </div>
  );
}
