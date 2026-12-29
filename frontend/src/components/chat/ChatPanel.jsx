import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, ArrowDown, X, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/messageService';
import { groupService } from '../../services/groupService';
import { stompService } from '../../services/stompClient';
import { formatTime } from '../../utils/formatters';

export default function ChatPanel({
  isOpen = true,
  onClose,
  activeGroupId = null,
  activeGroup = null,
}) {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(activeGroupId);
  const [currentGroupDetails, setCurrentGroupDetails] = useState(activeGroup);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [hasScrolledUp, setHasScrolledUp] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const scrollContainerRef = useRef(null);
  const endMarkerRef = useRef(null);

  useEffect(() => {
    if (activeGroup) setCurrentGroupDetails(activeGroup);
  }, [activeGroup]);

  useEffect(() => {
    if (activeGroupId) setSelectedGroupId(activeGroupId);
  }, [activeGroupId]);

  useEffect(() => {
    let active = true;
    groupService
      .getAllGroups()
      .then((res) => {
        if (active && res && res.length > 0) {
          setGroups(res);
          if (!selectedGroupId && !activeGroupId) {
            setSelectedGroupId(res[0].id);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedGroupId, activeGroupId]);

  useEffect(() => {
    if (!selectedGroupId) return;
    let active = true;

    const found = groups.find((g) => String(g.id) === String(selectedGroupId));
    if (found) {
      setCurrentGroupDetails(found);
      return;
    }

    groupService
      .getGroupById(selectedGroupId)
      .then((res) => {
        if (active && res) setCurrentGroupDetails(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [selectedGroupId, groups]);

  const loadMessages = useCallback(async (gId) => {
    if (!gId) return;
    try {
      const data = await messageService.getGroupMessages(gId);
      setMessages(data || []);
      setTimeout(() => {
        endMarkerRef.current?.scrollIntoView({ behavior: 'auto' });
      }, 50);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (selectedGroupId) {
      loadMessages(selectedGroupId);
    }
  }, [selectedGroupId, loadMessages]);

  useEffect(() => {
    if (!selectedGroupId) return;

    stompService.connect();
    const destination = `/topic/group/${selectedGroupId}`;

    const sub = stompService.subscribe(destination, (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
      if (hasScrolledUp) {
        setUnreadCount((c) => c + 1);
      } else {
        setTimeout(() => {
          endMarkerRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [selectedGroupId, hasScrolledUp]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 60;
    setHasScrolledUp(!isAtBottom);
    if (isAtBottom) setUnreadCount(0);
  };

  const scrollToBottom = () => {
    endMarkerRef.current?.scrollIntoView({ behavior: 'smooth' });
    setHasScrolledUp(false);
    setUnreadCount(0);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedGroupId) return;

    const text = inputText.trim();
    const optimistic = {
      id: Date.now(),
      groupId: selectedGroupId,
      content: text,
      senderId: user?.id,
      senderName: user?.name || 'You',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimistic]);
    setInputText('');

    try {
      await messageService.sendMessage(selectedGroupId, text);
    } catch {
      // Keep message locally via stomp fallback if endpoint unavailable
      stompService.publish({
        destination: `/app/chat.sendMessage`,
        body: optimistic,
      });
    }

    setTimeout(() => {
      endMarkerRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const selectedGroup =
    currentGroupDetails || groups.find((g) => String(g.id) === String(selectedGroupId));
  const groupName = selectedGroup?.name || 'Group chat';

  return (
    <aside
      className={`w-[340px] h-screen bg-white dark:bg-[#111827] flex flex-col justify-between shrink-0 relative z-30 transition-colors duration-200 ${
        isOpen ? 'flex' : 'hidden'
      }`}
    >
      {/* Header */}
      <div className="h-16 px-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <p className="font-display text-[16px] font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
            {groupName}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-[#64748B] truncate">
            {selectedGroup ? 'Group discussion' : 'Select a group'}
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close group chat"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        aria-live="polite"
        className="flex-1 overflow-y-auto p-4 space-y-3 relative bg-[#F8FAFC] dark:bg-[#0B1120]"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
            <MessageSquare className="w-6 h-6 text-[#64748B] dark:text-[#64748B]" strokeWidth={1.5} />
            <p className="text-[13.5px] font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              No messages yet
            </p>
            <p className="text-[12px] leading-relaxed max-w-[210px] text-[#64748B] dark:text-[#64748B]">
              Start a conversation with members of {groupName}.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isOwn =
              msg.senderId === user?.id ||
              msg.senderName === 'You' ||
              msg.senderName === user?.name;
            const isFirstFromSender = idx === 0 || messages[idx - 1].senderId !== msg.senderId;

            return (
              <div
                key={msg.id || idx}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} space-y-1`}
              >
                {!isOwn && isFirstFromSender && (
                  <div className="flex items-baseline gap-2 text-[11px] text-[#64748B] dark:text-[#64748B] px-1">
                    <span className="font-medium text-[#475569] dark:text-[#94A3B8]">
                      {msg.senderName}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums">
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-[13px] leading-relaxed break-words ${
                    isOwn
                      ? 'bg-[#0F172A] dark:bg-[#F8FAFC] text-[#F8FAFC] dark:text-[#0F172A]'
                      : 'bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]'
                  }`}
                >
                  {msg.content}
                </div>

                {isOwn && (
                  <span className="text-[10px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B] px-1">
                    {formatTime(msg.createdAt)}
                  </span>
                )}
              </div>
            );
          })
        )}

        <div ref={endMarkerRef} className="h-1" />
      </div>

      {/* Scroll to bottom button */}
      {hasScrolledUp && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20">
          <button
            onClick={scrollToBottom}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] text-[12px] font-medium shadow-md cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Latest</span>
            {unreadCount > 0 && (
              <span className="font-mono text-[11px] tabular-nums text-[#1D72C8] dark:text-[#38BDF8]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="p-3 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Message ${groupName}...`}
          className="flex-1 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] focus:border-[#0F172A] dark:focus:border-[#F8FAFC] rounded-md px-3 py-2 text-[13px] text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          aria-label="Send message"
          className="w-9 h-9 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] disabled:opacity-40 text-[#F8FAFC] dark:text-[#0F172A] flex items-center justify-center transition-opacity cursor-pointer shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
}
