"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  listConversations,
  getConversationMessages,
  sendChatMessage,
  fetchServices,
  fetchBranches,
  type ApiChatMessage,
  type ApiService,
  type ApiBranch,
} from "@/lib/api";

export interface ChatMessage {
  id?: number;
  role: string;
  content: string;
  createdAt: string;
  pending?: boolean;
}

function toChatMessage(m: ApiChatMessage): ChatMessage {
  return {
    id: m.id,
    role: m.role,
    content: m.content,
    createdAt: m.created_at,
    pending: false,
  };
}

export default function ChatBubble() {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [showBookForm, setShowBookForm] = useState(false);
  const [services, setServices] = useState<ApiService[]>([]);
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [bookServiceId, setBookServiceId] = useState<number | "">("");
  const [bookBranchId, setBookBranchId] = useState<number | "">("");
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("");
  const [bookFormLoading, setBookFormLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const loadedOnceRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (open && messages.length > 0) scrollToBottom();
  }, [open, messages.length, scrollToBottom]);

  useEffect(() => {
    if (!open) loadedOnceRef.current = false;
  }, [open]);

  // When panel opens, use the latest conversation (newest by updated_at) and assign it for /chat
  useEffect(() => {
    if (!open || !token || loadedOnceRef.current) return;
    loadedOnceRef.current = true;
    setLoading(true);
    setError(null);
    listConversations(token)
      .then((convs) => {
        if (convs.length === 0) {
          setConversationId(null);
          setMessages([]);
          setLoading(false);
          return;
        }
        // API returns by updated_at desc; ensure newest first for "last conversation"
        const sorted = [...convs].sort(
          (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
        const latest = sorted[0];
        setConversationId(latest.id);
        return getConversationMessages(token, latest.id);
      })
      .then((msgs) => {
        if (msgs) setMessages(msgs.map(toChatMessage));
        setLoading(false);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Failed to load");
        setLoading(false);
      });
  }, [open, token]);

  const handleNewConversation = useCallback(() => {
    setConversationId(null);
    setMessages([]);
    setError(null);
  }, []);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || !token) return;
    setInput("");
    setError(null);

    const userMsg: ChatMessage = {
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
      pending: false,
    };
    const placeholderMsg: ChatMessage = {
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setMessages((prev) => [...prev, userMsg, placeholderMsg]);

    // Use current (latest) conversation id so /chat appends to that thread
    sendChatMessage(token, text, conversationId ?? undefined)
      .then((res) => {
        setConversationId((id) => id ?? res.conversation_id);
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.pending) {
            next[next.length - 1] = {
              id: res.message_id,
              role: "assistant",
              content: res.reply,
              createdAt: new Date().toISOString(),
              pending: false,
            };
          }
          return next;
        });
      })
      .catch((e) => {
        setMessages((prev) => {
          const next = [...prev];
          if (next[next.length - 1]?.pending) next.pop();
          return next;
        });
        setError(e instanceof Error ? e.message : "Failed to send");
      });
  }, [input, token, conversationId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const openBookForm = useCallback(() => {
    setShowBookForm(true);
    setBookServiceId("");
    setBookBranchId("");
    setBookDate("");
    setBookTime("");
    if (token) {
      setBookFormLoading(true);
      Promise.all([fetchServices(token), fetchBranches(token)])
        .then(([s, b]) => {
          setServices(s);
          setBranches(b);
          if (s.length) setBookServiceId(s[0].id);
          if (b.length) setBookBranchId(b[0].id);
        })
        .finally(() => setBookFormLoading(false));
    }
  }, [token]);

  const submitBookAppointment = useCallback(() => {
    if (!token || bookServiceId === "" || bookBranchId === "" || !bookDate.trim() || !bookTime.trim()) return;
    const msg = `Book appointment: service_id=${bookServiceId}, branch_id=${bookBranchId}, date=${bookDate.trim()}, time=${bookTime.trim()}. Please create this appointment for me.`;
    setShowBookForm(false);
    setInput("");
    setError(null);
    const userMsg: ChatMessage = {
      role: "user",
      content: msg,
      createdAt: new Date().toISOString(),
      pending: false,
    };
    const placeholderMsg: ChatMessage = {
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    sendChatMessage(token, msg, conversationId ?? undefined)
      .then((res) => {
        setConversationId((id) => id ?? res.conversation_id);
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.pending) {
            next[next.length - 1] = {
              id: res.message_id,
              role: "assistant",
              content: res.reply,
              createdAt: new Date().toISOString(),
              pending: false,
            };
          }
          return next;
        });
      })
      .catch((e) => {
        setMessages((prev) => {
          const next = [...prev];
          if (next[next.length - 1]?.pending) next.pop();
          return next;
        });
        setError(e instanceof Error ? e.message : "Failed to book");
      });
  }, [token, conversationId, bookServiceId, bookBranchId, bookDate, bookTime]);

  if (!token) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent-blue text-white shadow-lg transition hover:bg-accent-blue-hover"
        aria-label={open ? "Close chat" : "Open Tijjani chat"}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div
          className="fixed bottom-24 right-6 z-40 flex h-[420px] w-[380px] max-w-[calc(100vw-3rem)] flex-col rounded-xl border border-border-card bg-card shadow-xl"
          style={{ color: "var(--foreground)" }}
        >
          <div className="flex items-center justify-between border-b border-border-card px-4 py-3">
            <span className="font-semibold">Tijjani</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openBookForm}
                className="text-xs text-accent-blue hover:underline"
              >
                Book appointment
              </button>
              <button
                type="button"
                onClick={handleNewConversation}
                className="text-xs text-muted hover:text-foreground"
              >
                New conversation
              </button>
            </div>
          </div>

          {showBookForm && (
            <div className="border-b border-border-card bg-background/50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Choose service & branch</span>
                <button type="button" onClick={() => setShowBookForm(false)} className="text-xs text-muted hover:text-foreground">Close</button>
              </div>
              {bookFormLoading ? (
                <p className="text-xs text-muted">Loading…</p>
              ) : (
                <>
                  <select
                    value={bookServiceId}
                    onChange={(e) => setBookServiceId(e.target.value ? Number(e.target.value) : "")}
                    className="w-full rounded border border-border-card bg-card px-2 py-1.5 text-sm"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <select
                    value={bookBranchId}
                    onChange={(e) => setBookBranchId(e.target.value ? Number(e.target.value) : "")}
                    className="w-full rounded border border-border-card bg-card px-2 py-1.5 text-sm"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full rounded border border-border-card bg-card px-2 py-1.5 text-sm"
                    placeholder="Date"
                  />
                  <input
                    type="time"
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    className="w-full rounded border border-border-card bg-card px-2 py-1.5 text-sm"
                    placeholder="Time"
                  />
                  <button
                    type="button"
                    onClick={submitBookAppointment}
                    disabled={bookServiceId === "" || bookBranchId === "" || !bookDate.trim() || !bookTime.trim()}
                    className="w-full rounded bg-accent-blue py-1.5 text-sm text-white hover:bg-accent-blue-hover disabled:opacity-50"
                  >
                    Book
                  </button>
                </>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-3">
            {loading && messages.length === 0 && (
              <div className="flex items-center justify-center py-8 text-muted">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            )}
            {!loading && messages.length === 0 && !error && (
              <p className="py-6 text-center text-sm text-muted">Ask Tijjani anything about your account or banking.</p>
            )}
            {error && (
              <p className="mb-2 rounded bg-danger/10 px-2 py-1 text-xs text-danger">{error}</p>
            )}
            {messages.map((m, i) => (
              <div
                key={m.id ?? `idx-${i}`}
                className={`mb-3 ${m.role === "user" ? "ml-6 text-right" : "mr-6 text-left"}`}
              >
                <div
                  className={`inline-block max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "bg-accent-blue text-white"
                      : "bg-background border border-border-card"
                  }`}
                >
                  {m.pending ? (
                    <span className="inline-flex items-center gap-1">
                      <Loader2 className="h-4 w-4 animate-spin" /> ...
                    </span>
                  ) : m.role === "assistant" ? (
                    <div className="chat-markdown text-left">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                          ul: ({ children }) => <ul className="my-2 list-disc pl-4 space-y-0.5">{children}</ul>,
                          ol: ({ children }) => <ol className="my-2 list-decimal pl-4 space-y-0.5">{children}</ol>,
                          li: ({ children }) => <li className="leading-snug">{children}</li>,
                          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                        }}
                      >
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{m.content}</span>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-border-card p-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Tijjani…"
                className="flex-1 rounded-lg border border-border-card bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent-blue"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim()}
                className="rounded-lg bg-accent-blue px-3 py-2 text-white transition hover:bg-accent-blue-hover disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
