import { MessageSquare } from "lucide-react";

export default function ConversationsPage() {
  return (
    <div className="hidden md:flex flex-1 items-center justify-center h-full">
      <div className="text-center text-muted-foreground select-none">
        <div className="p-6 rounded-full bg-muted/30 mx-auto w-fit mb-6">
          <MessageSquare className="h-14 w-14 opacity-20" />
        </div>
        <p className="text-xl font-semibold">Your messages</p>
        <p className="text-sm mt-2 opacity-70">Select a conversation or find new people to chat with</p>
      </div>
    </div>
  );
}
