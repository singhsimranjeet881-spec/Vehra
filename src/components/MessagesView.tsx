import React, { useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import type { Conversation, UserProfile } from '../types/social';
import { formatRelativeTime } from '../data/seed';
import { Avatar } from './Avatar';

interface MessagesViewProps {
  conversations: Conversation[];
  users: Record<string, UserProfile>;
  currentUserId: string;
  activeConversationId: string | null;
  onSelectConversation: (convId: string) => void;
  onSendMessage: (convId: string, text: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  conversations,
  users,
  currentUserId,
  activeConversationId,
  onSelectConversation,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(activeConversationId));

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0] || null;
  const activePeer = activeConv ? users[activeConv.participantId] : null;

  const handleSelect = (id: string) => {
    onSelectConversation(id);
    setMobileShowThread(true);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeConv) return;
    onSendMessage(activeConv.id, trimmed);
    setDraft('');
  };

  return (
    <div className="overflow-hidden border-y border-[#E5E7EB] bg-white sm:rounded-2xl sm:border animate-fade-in">
      <div className="grid min-h-[540px] grid-cols-1 md:grid-cols-12">
        {/* Conversation List */}
        <aside
          className={`border-r border-[#E5E7EB] md:col-span-5 ${
            mobileShowThread ? 'hidden md:block' : 'block'
          }`}
        >
          <div className="border-b border-[#E5E7EB] px-4 py-3.5">
            <h2 className="font-display text-base font-semibold text-[#111827]">
              Messages
            </h2>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {conversations.map((conv) => {
              const peer = users[conv.participantId];
              if (!peer) return null;
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConv?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleSelect(conv.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#FFF1F2]/60' : 'hover:bg-[#F9FAFB]'
                  }`}
                >
                  <Avatar user={peer} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate text-sm ${
                          conv.unread > 0
                            ? 'font-semibold text-[#111827]'
                            : 'font-medium text-[#111827]'
                        }`}
                      >
                        {peer.name}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-[#6B7280] tabular-nums shrink-0">
                          {formatRelativeTime(lastMsg.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p
                        className={`truncate text-xs ${
                          conv.unread > 0
                            ? 'font-medium text-[#111827]'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        {lastMsg ? lastMsg.text : 'Say hello'}
                      </p>
                      {conv.unread > 0 && (
                        <span className="text-[11px] font-semibold text-[#E11D48] tabular-nums shrink-0">
                          {conv.unread} new
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Thread */}
        <section
          className={`flex flex-col md:col-span-7 ${
            mobileShowThread ? 'flex' : 'hidden md:flex'
          }`}
        >
          {activeConv && activePeer ? (
            <>
              <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  aria-label="Back to messages"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F3F4F6] md:hidden cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Avatar user={activePeer} size={38} />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-[#111827]">
                    {activePeer.name}
                  </p>
                  <p className="truncate text-xs text-[#6B7280]">@{activePeer.handle}</p>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FAFB] p-4 max-h-[420px]">
                {activeConv.messages.map((msg) => {
                  const isMine = msg.senderId === currentUserId;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          isMine
                            ? 'bg-[#E11D48] text-white'
                            : 'border border-[#E5E7EB] bg-white text-[#111827]'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-[#6B7280] tabular-nums">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-[#E5E7EB] bg-white p-3"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activePeer.name.split(' ')[0]}…`}
                  aria-label="Message text"
                  className="h-11 flex-1 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#E11D48] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#6B7280]">
              Select a conversation to start messaging.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
