"use client";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Mail, MailOpen } from "lucide-react";
import { Badge, Button, Spinner } from "@/components/ui";
import { api, formatDate, statusColor } from "@/utils/helpers";
import { useApp } from "@/context/Providers";
export default function AdminMessagesPage() {
  const { notify } = useApp();
  const [messages, setMessages] = useState(null);
  const [selected, setSelected] = useState(null);
  const load = useCallback(async () => {
    const data = await api.get("/api/admin/messages");
    setMessages(data.messages);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function updateStatus(message, status) {
    await api.patch("/api/admin/messages", { id: message.id, status });
    setMessages(
      (current) =>
        current?.map((item) =>
          item.id === message.id ? { ...item, status } : item,
        ) || [],
    );
    if (selected?.id === message.id) setSelected({ ...message, status });
    notify(`Marked as ${status}`, "info");
  }
  function open(message) {
    setSelected(message);
    if (message.status === "new") void updateStatus(message, "read");
  }
  if (!messages) return <Spinner label="Loading messages…" />;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">Inbox</p>
        <h1 className="mt-1 font-display text-3xl text-emerald">
          Contact messages
        </h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        <div className="space-y-2">
          {messages.length === 0 && (
            <p className="rounded-2xl border border-dashed border-emerald/20 bg-white p-8 text-center text-sm text-slate-500">
              No messages yet.
            </p>
          )}
          {messages.map((message) => (
            <button
              key={message.id}
              onClick={() => open(message)}
              className={`block w-full rounded-2xl border p-4 text-left transition ${selected?.id === message.id ? "border-gold bg-cream" : "border-emerald/10 bg-white hover:border-emerald/30"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald">
                  {message.status === "new" ? (
                    <Mail className="h-4 w-4 text-gold" />
                  ) : (
                    <MailOpen className="h-4 w-4 text-slate-400" />
                  )}
                  {message.name}
                </p>
                <Badge
                  className={
                    message.status === "resolved"
                      ? "bg-emerald-100 text-emerald-800"
                      : message.status === "read"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-amber-100 text-amber-800"
                  }
                >
                  {message.status}
                </Badge>
              </div>
              <p className="mt-1 truncate text-xs font-medium text-slate-600">
                {message.subject || "No subject"}
              </p>
              <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                {message.message}
              </p>
              <p className="mt-2 text-[10px] text-slate-400">
                {formatDate(message.createdAt)}
              </p>
            </button>
          ))}
        </div>
        <div className="min-h-[400px] rounded-2xl border border-emerald/10 bg-white p-6">
          {!selected ? (
            <div className="grid h-full place-items-center text-center text-slate-400">
              <div>
                <Mail className="mx-auto h-10 w-10 text-gold/60" />
                <p className="mt-3 text-sm">Select a message to read</p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-emerald">
                    {selected.subject || "No subject"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    From {selected.name} · {selected.email}{" "}
                    {selected.phone && `· ${selected.phone}`}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatDate(selected.createdAt)}
                  </p>
                </div>
                <Badge className={statusColor(selected.status)}>
                  {selected.status}
                </Badge>
              </div>
              <div className="gold-divider my-5" />
              <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                {selected.message}
              </p>
              <div className="mt-8 flex flex-wrap gap-2 border-t border-emerald/10 pt-5">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || "Your enquiry")}`}
                >
                  <Button size="sm">
                    <Mail className="h-4 w-4" /> Reply by email
                  </Button>
                </a>
                {selected.status !== "resolved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void updateStatus(selected, "resolved")}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark resolved
                  </Button>
                )}
                {selected.status === "resolved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void updateStatus(selected, "read")}
                  >
                    Reopen
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
