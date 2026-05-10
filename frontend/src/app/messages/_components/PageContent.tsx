"use client";

// Messages page with Friends and Organization chat tabs.
//
// Friends tab shows the friends list for direct messaging.
// Organization tab shows organization group chats.
// Direct chat panel appears when a friend is selected.

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useDirectMessages } from "../_hooks/useDirectMessages";
import { useOrgChat } from "../_hooks/useOrgChat";
import { OrgRoomList } from "./OrgRoomList";
import { DirectChatPanel } from "./DirectChatPanel";
import { OrgChatPanel } from "./OrgChatPanel";
import { useFriendships } from "@/hooks/useFriendships";
import { ErrorBoundary } from "@/components/system/ErrorBoundary";

export function PageContent() {
  const router = useProgressRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") as "org" | "friends" | "requests" | null;
  const embed = searchParams.get("embed") === "1";
  const [activeTab, setActiveTab] = useState<"org" | "friends" | "requests">(initialTab === "friends" ? "requests" : initialTab ?? "friends");

  const dm = useDirectMessages();
  const org = useOrgChat(activeTab === "org" ? "org" : "direct");
  const { user: currentUser } = useAuth();
  const { friends, pendingRequests, loading: friendsLoading, acceptFriendRequest, rejectFriendRequest } = useFriendships(undefined, currentUser?.id);
  const incomingRequests = useMemo(() => pendingRequests.filter((r) => r.receiverId === currentUser?.id), [pendingRequests, currentUser?.id]);
  const outgoingRequests = useMemo(() => pendingRequests.filter((r) => r.requesterId === currentUser?.id), [pendingRequests, currentUser?.id]);
  const selectedDirectPeer = useMemo(() => {
    if (dm.activePeer) return dm.activePeer;
    if (!dm.activePeerId) return null;

    const selectedFriend = friends.find(
      (friendship) => friendship.friend.id === dm.activePeerId,
    );

    if (!selectedFriend) return null;

    return {
      id: selectedFriend.friend.id,
      firstName: selectedFriend.friend.firstName,
      lastName: selectedFriend.friend.lastName,
      username: selectedFriend.friend.username,
      avatarUrl: selectedFriend.friend.avatarUrl,
      isOnline: selectedFriend.isOnline,
    };
  }, [dm.activePeer, dm.activePeerId, friends]);

  // Shared draft: both DM and org chat write to the same input
  const draft = activeTab === "org" ? org.draft : dm.draft;
  const setDraft = activeTab === "org" ? org.setDraft : dm.setDraft;

  if (dm.loading || dm.loadingInbox) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        {!embed && <Navbar />}
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <iconRegistry.loader className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-[var(--color-text-muted)]">Loading conversations...</p>
          </div>
        </main>
        {!embed && <Footer />}
      </div>
    );
  }

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      {!embed && <Navbar />}
      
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
                <div className="h-14 w-14  bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
                  <iconRegistry.message className="h-7 w-7 text-[var(--color-accent-contrast)]" />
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
                className="border-white/20 text-white hover:bg-white/10 rounded-sm px-6"
              >
                <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>
          </motion.div>

          {/* Messages Layout */}
          <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] gap-6">
            {/* Conversations Sidebar */}
            <aside className="border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
              {/* Tab Switcher */}
              <div className="flex border-b border-white/10 overflow-x-auto">
                  {friends.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("friends")}
                      className={cn(
                        "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap",
                        activeTab === "friends"
                          ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)] bg-white/5"
                          : "text-white/50 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <iconRegistry.users className="w-4 h-4" />
                      Friends
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab("requests")}
                    className={cn(
                      "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap relative",
                      activeTab === "requests"
                        ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)] bg-white/5"
                        : "text-white/50 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <iconRegistry.clock className="w-4 h-4" />
                    Requests
                    {(incomingRequests.length > 0) && (
                      <span className="h-4 w-4 bg-[var(--color-accent)] rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                        {incomingRequests.length > 9 ? "9+" : incomingRequests.length}
                      </span>
                    )}
                  </button>
                  {org.chatRooms.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("org")}
                      className={cn(
                        "flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap",
                        activeTab === "org"
                          ? "text-[var(--color-accent)] border-b-2 border-[var(--color-accent)] bg-white/5"
                          : "text-white/50 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <iconRegistry.building className="w-4 h-4" />
                      Organization
                    </button>
                  )}
                </div>


              {activeTab === "org" && (
                <OrgRoomList
                  chatRooms={org.chatRooms}
                  activeOrgId={org.activeOrgId}
                  onSelect={org.setActiveOrgId}
                />
              )}

              {activeTab === "friends" && (
                <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
                  {friendsLoading ? (
                    <div className="p-8 text-center">
                      <iconRegistry.loader className="w-6 h-6 animate-spin text-[var(--color-accent)] mx-auto" />
                      <p className="text-sm text-white/50 mt-2">Loading friends...</p>
                    </div>
                  ) : friends.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <iconRegistry.users className="w-8 h-8 text-white/30" />
                      </div>
                      <p className="text-sm text-white/50">No friends yet.</p>
                      <p className="text-xs text-white/30 mt-2">
                        Visit user profiles to add friends
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {friends.map((friendship, i) => (
                        <motion.button
                          key={friendship.friend.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0 }}
                          type="button"
                          className={cn(
                            "w-full text-left p-4 transition-all hover:bg-white/5 group",
                            dm.activePeerId === friendship.friend.id
                              ? "bg-white/10 border-l-2 border-[var(--color-accent)]"
                              : "border-l-2 border-transparent"
                          )}
                          onClick={() => {
                            dm.setActivePeerId(friendship.friend.id);
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0 overflow-hidden">
                              <span className="text-sm font-bold text-[var(--color-accent)]">
                                {friendship.friend.firstName?.[0] || friendship.friend.username?.[0] || "U"}
                              </span>
                              {friendship.isOnline ? (
                                <span
                                  className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[rgba(15,23,42,1)]"
                                  title="Online"
                                />
                              ) : null}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {friendship.friend.username ? `@${friendship.friend.username}` : `${friendship.friend.firstName} ${friendship.friend.lastName}`}
                              </p>
                              <p className="text-xs text-white/50 truncate mt-0.5">
                                Friends since {new Date(friendship.connectedAt).toLocaleDateString()}
                              </p>
                              {friendship.isOnline ? (
                                <p className="text-[10px] text-emerald-400 mt-1">Online</p>
                              ) : null}
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <iconRegistry.chevronRight className="w-4 h-4 text-white/30" />
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "requests" && (
                <div className="max-h-[calc(100vh-280px)] overflow-y-auto divide-y divide-white/5">
                  {friendsLoading ? (
                    <div className="p-8 text-center">
                      <iconRegistry.loader className="w-6 h-6 animate-spin text-[var(--color-accent)] mx-auto" />
                    </div>
                  ) : incomingRequests.length === 0 && outgoingRequests.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <iconRegistry.clock className="w-8 h-8 text-white/30" />
                      </div>
                      <p className="text-sm text-white/50">No pending requests</p>
                      <p className="text-xs text-white/30 mt-2">Visit user profiles to add friends</p>
                    </div>
                  ) : (
                    <>
                      {incomingRequests.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-white/40 uppercase tracking-wider">Incoming</p>
                          {incomingRequests.map((req, i) => (
                            <motion.div
                              key={req.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0 }}
                              className="p-4 flex items-center gap-3"
                            >
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
                                <span className="text-sm font-bold text-[var(--color-accent)]">
                                  {req.requester.firstName?.[0] || "?"}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                  {req.requester.username ? `@${req.requester.username}` : `${req.requester.firstName} ${req.requester.lastName}`}
                                </p>
                                <p className="text-xs text-white/40 mt-0.5">Wants to be your friend</p>
                              </div>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => void acceptFriendRequest(req.id)}
                                  className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
                                  title="Accept"
                                >
                                  <iconRegistry.userCheck className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => void rejectFriendRequest(req.id)}
                                  className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                                  title="Reject"
                                >
                                  <iconRegistry.userX className="w-4 h-4" />
                                </button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                      {outgoingRequests.length > 0 && (
                        <div>
                          <p className="px-4 py-2 text-xs font-semibold text-white/40 uppercase tracking-wider">Sent</p>
                          {outgoingRequests.map((req, i) => (
                            <motion.div
                              key={req.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0 }}
                              className="p-4 flex items-center gap-3"
                            >
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center shrink-0">
                                <span className="text-sm font-bold text-white/50">
                                  {req.receiver.firstName?.[0] || "?"}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                  {req.receiver.username ? `@${req.receiver.username}` : `${req.receiver.firstName} ${req.receiver.lastName}`}
                                </p>
                                <p className="text-xs text-white/40 mt-0.5 flex items-center gap-1">
                                  <iconRegistry.clock className="w-3 h-3" /> Request pending
                                </p>
                              </div>
                              <button
                                onClick={() => void rejectFriendRequest(req.id)}
                                className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                                title="Cancel request"
                              >
                                <iconRegistry.x className="w-4 h-4" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </aside>

            {/* Chat Area */}
            <section className="border border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col min-h-[60vh]">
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
              ) : selectedDirectPeer ? (
                <DirectChatPanel
                  peer={selectedDirectPeer}
                  messages={dm.messages}
                  loadingConversation={dm.loadingConversation}
                  draft={draft}
                  setDraft={setDraft}
                  sendingMessage={dm.sendingMessage}
                  onSend={dm.sendMessage}
                  reportingMessageIds={dm.reportingMessageIds}
                  onReport={dm.reportMessage}
                  currentUserId={dm.user?.id}
                  currentUserAvatarUrl={dm.user?.avatarUrl}
                  currentUserFirstName={dm.user?.firstName}
                  currentUserUsername={dm.user?.username}
                  messagesEndRef={dm.messagesEndRef}
                />
              ) : activeTab === "org" ? (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mb-6">
                    <iconRegistry.building className="h-10 w-10 text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Select an organization</h3>
                  <p className="text-sm text-white/50 text-center max-w-sm">
                    Choose an organization from the sidebar to chat with members
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mb-6">
                    <iconRegistry.message className="h-10 w-10 text-[var(--color-accent)]" />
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
      {!embed && <Footer />}
    </div>
    </ErrorBoundary>
  );
}
