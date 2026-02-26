"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import ConversationList from "@/components/ConversationList";
import CreateGroupModal from "@/components/CreateGroupModal";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { MessageSquare, Users, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showGroupModal, setShowGroupModal] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();

  const isConversationOpen = pathname.startsWith("/conversations/");
  const isUsersPage = pathname === "/users";
  // Chats tab is active when on /conversations or inside a chat
  const isChatsTab = !isUsersPage;

  return (
    <div className="flex h-[100dvh] bg-background overflow-hidden font-sans">
      {showGroupModal && (
        <CreateGroupModal onClose={() => setShowGroupModal(false)} />
      )}

      {/* ── SIDEBAR (desktop) ─────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-80 bg-card border-r shrink-0">
        {/* Header */}
        <header className="px-4 pt-5 pb-3 space-y-3 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-md">
                <MessageSquare className="h-4.5 w-4.5 text-white" />
              </div>
              <h1 className="font-bold text-xl tracking-tight">LiveChat</h1>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => setShowGroupModal(true)}
                title="New Group"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <UserButton afterSignOutUrl="/sign-in" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            <span className="font-medium text-foreground">{user?.firstName ?? "..."}</span>
          </p>
          {/* Tabs */}
          <nav className="flex gap-1 bg-muted/50 rounded-xl p-1">
            <Link
              href="/conversations"
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all",
                isChatsTab
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Chats
            </Link>
            <Link
              href="/users"
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all",
                isUsersPage
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Users className="h-3.5 w-3.5" />
              People
            </Link>
          </nav>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isUsersPage ? children : <ConversationList />}
        </div>
      </aside>

      {/* ── MAIN AREA (desktop) ───────────────────────────────── */}
      <main className="hidden md:flex flex-1 flex-col relative overflow-hidden h-full">
        {!isConversationOpen && !isUsersPage ? (
          <div className="flex flex-1 items-center justify-center h-full text-muted-foreground">
            <div className="text-center space-y-3">
              <div className="h-20 w-20 mx-auto rounded-3xl bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-950/30 dark:to-indigo-950/30 flex items-center justify-center">
                <MessageSquare className="h-9 w-9 text-purple-500" />
              </div>
              <p className="text-xl font-semibold">Select a conversation</p>
              <p className="text-sm">Choose from your chats or find new people</p>
              <Button onClick={() => router.push("/users")} size="sm" className="rounded-full mt-2">
                <Users className="h-4 w-4 mr-1.5" />
                Find People
              </Button>
            </div>
          </div>
        ) : isUsersPage ? (
          <div className="flex flex-1 items-center justify-center h-full text-muted-foreground">
            <div className="text-center space-y-2">
              <Users className="h-12 w-12 mx-auto opacity-20" />
              <p className="text-lg font-medium">Find someone in the sidebar</p>
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      {/* ═══════════════════════════════════════════════════════
          MOBILE LAYOUT — full-screen panels with bottom tabs
         ═══════════════════════════════════════════════════════ */}
      <div className="flex md:hidden flex-col flex-1 h-full w-full relative overflow-hidden">

        {/* ── Panel: List (Chats or People) — visible when no chat open ── */}
        <div
          className={cn(
            "absolute inset-0 flex flex-col will-change-transform transition-transform duration-300 ease-in-out",
            isConversationOpen ? "-translate-x-full" : "translate-x-0"
          )}
        >
          {/* Mobile header */}
          <header className="flex items-center justify-between px-4 pt-safe-top pb-3 pt-4 border-b bg-card/90 backdrop-blur-xl z-10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <MessageSquare className="h-4 w-4 text-white" />
              </div>
              <h1 className="font-bold text-lg tracking-tight">
                {isUsersPage ? "People" : "Chats"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {!isUsersPage && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full bg-muted/50"
                  onClick={() => setShowGroupModal(true)}
                  title="New Group"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              )}
              <UserButton afterSignOutUrl="/sign-in" />
            </div>
          </header>

          {/* Mobile content */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {isUsersPage ? children : <ConversationList />}
          </div>

          {/* ── Mobile Bottom Tab Bar ── */}
          <nav className="shrink-0 border-t bg-card/95 backdrop-blur-xl pb-safe-bottom">
            <div className="flex items-stretch h-16">
              <Link
                href="/conversations"
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors",
                  isChatsTab
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <div className={cn(
                  "h-7 w-12 rounded-full flex items-center justify-center transition-colors",
                  isChatsTab && "bg-primary/10"
                )}>
                  <MessageSquare className="h-5 w-5" />
                </div>
                Chats
              </Link>
              <Link
                href="/users"
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors",
                  isUsersPage
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <div className={cn(
                  "h-7 w-12 rounded-full flex items-center justify-center transition-colors",
                  isUsersPage && "bg-primary/10"
                )}>
                  <Users className="h-5 w-5" />
                </div>
                People
              </Link>
              <button
                className="flex-1 flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground"
                onClick={() => setShowGroupModal(true)}
              >
                <div className="h-7 w-12 rounded-full flex items-center justify-center">
                  <Plus className="h-5 w-5" />
                </div>
                New Group
              </button>
            </div>
          </nav>
        </div>

        {/* ── Panel: Chat (slides in from right) ── */}
        <div
          className={cn(
            "absolute inset-0 flex flex-col will-change-transform transition-transform duration-300 ease-in-out",
            isConversationOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
