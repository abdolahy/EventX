"use client";

// Direct messages (inbox + open conversation) page.
//
// Split view: left pane lists the user's conversations (one entry per
// counterpart); right pane shows the currently-selected thread with
// an input box. Inbox and thread are polled — there's no websocket in
// this route, we just refresh on an interval while the tab is visible.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building2, Loader2, MessageSquare, Users } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useDirectMessages } from "./_hooks/useDirectMessages";
import { useOrgChat } from "./_hooks/useOrgChat";
import { ConversationList } from "./_components/ConversationList";
import { OrgRoomList } from "./_components/OrgRoomList";
import { DirectChatPanel } from "./_components/DirectChatPanel";
import { OrgChatPanel } from "./_components/OrgChatPanel";

export default function MessagesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"direct" | "org">("direct");

  const dm = useDirectMessages();
  const org = useOrgChat(activeTab);

  // Shared draft: both DM and org chat write to the same input
  const draft = activeTab === "org" ? org.draft : dm.draft;
  const setDraft = activeTab === "org" ? org.setDraft : dm.setDraft;

  if (dm.loading || dm.loadingInbox) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-white/60">Loading conversations...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-10 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Hero Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
                  <MessageSquare className="h-7 w-7 text-[var(--color-accent-contrast)]" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Messages</h1>
                  <p className="text-white/60 mt-1">
                    {dm.conversations.length} conversation{dm.conversations.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => router.back()}
                className="border-white/20 text-white hover:bg-white/10 rounded-full px-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
          </motion.div>

          {/* Messages Layout */}
          <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] gap-6">
            {/* Conversations Sidebar */}
            <aside className="rounded-3xl glass-card border border-white/10 overflow-hidden">
              {/* Tab Switcher */}
              {org.chatRooms.length > 0 && (
                <div className="flex border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab("direct")}
                    className={cn(
                      "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                      activeTab === "direct" 
                        ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)] bg-white/5" 
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Users className="w-4 h-4" />
                    Direct
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("org")}
                    className={cn(
                      "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                      activeTab === "org" 
                        ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)] bg-white/5" 
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Building2 className="w-4 h-4" />
                    Organization
                  </button>
                </div>
              )}

              {activeTab === "direct" && (
                <ConversationList
                  conversations={dm.conversations}
                  activePeerId={dm.activePeerId}
                  onSelect={dm.setActivePeerId}
                  showHeader={org.chatRooms.length === 0}
                />
              )}

              {activeTab === "org" && (
                <OrgRoomList
                  chatRooms={org.chatRooms}
                  activeOrgId={org.activeOrgId}
                  onSelect={org.setActiveOrgId}
                />
              )}
            </aside>

            {/* Chat Area */}
            <section className="rounded-3xl glass-card border border-white/10 flex flex-col min-h-[60vh]">
              {activeTab === "org" && org.activeOrg ? (
                <OrgChatPanel
                  org={org.activeOrg}
                  messages={org.orgMessages}
                  loadingConversation={org.loadingConversation}
                  draft={draft}
                  setDraft={setDraft}
                  sendingMessage={org.sendingMessage}
                  onSend={org.sendOrgMessage}
                  currentUserId={dm.user?.id}
                  messagesEndRef={org.orgMessagesEndRef}
                  inputRef={org.orgInputRef}
                />
              ) : dm.activePeer ? (
                <DirectChatPanel
                  peer={dm.activePeer}
                  messages={dm.messages}
                  loadingConversation={dm.loadingConversation}
                  draft={draft}
                  setDraft={setDraft}
                  sendingMessage={dm.sendingMessage}
                  onSend={dm.sendMessage}
                  reportingMessageIds={dm.reportingMessageIds}
                  onReport={dm.reportMessage}
                  currentUserId={dm.user?.id}
                  messagesEndRef={dm.messagesEndRef}
                />
              ) : activeTab === "org" ? (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mb-6">
                    <Building2 className="h-10 w-10 text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Select an organization</h3>
                  <p className="text-sm text-white/50 text-center max-w-sm">
                    Choose an organization from the sidebar to chat with members
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mb-6">
                    <MessageSquare className="h-10 w-10 text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Select a conversation</h3>
                  <p className="text-sm text-white/50 text-center max-w-sm">
                    Choose a conversation from the sidebar or visit a user&apos;s profile to start messaging
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
