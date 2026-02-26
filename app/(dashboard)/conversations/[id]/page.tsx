import ChatArea from "@/components/ChatArea";
import { use } from "react";

export default function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <ChatArea conversationId={id} />;
}
