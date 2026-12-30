"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Send, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const welcomeMessage: Message = {
  role: "assistant",
  content: "Hi! I’m NUVREN’s AI support assistant. How can I help?",
};

export function ChatSupport() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [streamingReply, setStreamingReply] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streamingReply, isSending]);

  if (pathname.startsWith("/admin")) return null;

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setStreamingReply("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(1).slice(-12) }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(result?.error || "Chat support is unavailable. Please try again later.");
      }

      if (!response.body) throw new Error("Chat support could not return a response. Please try again.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setStreamingReply(reply);
      }
      reply += decoder.decode();
      if (!reply.trim()) throw new Error("Chat support returned an empty response. Please try again.");

      setMessages((current) => [...current, { role: "assistant", content: reply.trim() }]);
      setStreamingReply("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Chat support is unavailable. Please try again later.");
      setStreamingReply("");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-60">
      {open && (
        <section
          aria-label="NUVREN AI support chat"
          className="mb-3 flex h-[min(520px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-silver/20 bg-obsidian shadow-2xl shadow-black/50"
        >
          <header className="flex items-center justify-between border-b rule px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center border border-silver/15 bg-midnight">
                <Image src="/nuvren-favicon.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-pearl">NUVREN support</p>
                <p className="mt-1 text-[11px] text-silver/60">AI assistant · Here to help</p>
              </div>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center text-silver transition hover:text-pearl">
              <X size={18} />
            </button>
          </header>

          <div ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions" className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`max-w-[88%] whitespace-pre-wrap wrap-break-word px-3 py-2.5 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-signal text-obsidian" : "border border-silver/10 bg-midnight text-pearl/90"}`}>
                {message.content}
              </div>
            ))}
            {streamingReply && <div className="max-w-[88%] whitespace-pre-wrap wrap-break-word border border-silver/10 bg-midnight px-3 py-2.5 text-sm leading-6 text-pearl/90">{streamingReply}</div>}
            {isSending && !streamingReply && <p className="text-xs text-silver/60">NUVREN is thinking…</p>}
            {error && <p role="alert" className="text-xs leading-5 text-rose-300">{error}</p>}
          </div>

          <form onSubmit={sendMessage} className="border-t rule p-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1200}
                aria-label="Your message"
                placeholder="Ask us anything…"
                className="field min-w-0 flex-1 px-3 py-3 text-sm"
              />
              <button type="submit" disabled={!draft.trim() || isSending} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center bg-pearl text-obsidian transition hover:bg-signal disabled:cursor-not-allowed disabled:opacity-40">
                <Send size={17} />
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-4 text-silver/45">
              Messages are processed by OpenAI. Don’t share sensitive information.{" "}
              <Link href="/contact" className="underline underline-offset-2 hover:text-pearl">Contact us</Link>
            </p>
          </form>
        </section>
      )}
      <button
        type="button"
        aria-label={open ? "Close AI support chat" : "Open AI support chat"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="ml-auto grid h-14 w-14 place-items-center rounded-full border border-signal/35 bg-signal text-obsidian shadow-lg shadow-black/35 transition hover:-translate-y-1 hover:bg-pearl"
      >
        {open ? <X size={22} /> : <Image src="/nuvren-favicon.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />}
      </button>
    </div>
  );
}
