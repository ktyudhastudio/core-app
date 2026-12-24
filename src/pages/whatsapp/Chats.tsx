import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Check, Paperclip, Search, Send, Users } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import StateView from "@components/common/StateView";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Button from "@components/ui/Button";
import Input from "@components/ui/Input";
import Skeleton from "@components/ui/Skeleton";
import { toaster } from "@components/ui/Toaster";
import { cn } from "@helpers/cn";
import { formatRelative } from "@helpers/format";
import { displayRecipient } from "@helpers/whatsapp";
import useDebounced from "@hooks/useDebounced";
import useSendMessage from "@services/whatsapp/message/hooks/useSendMessage";
import useGetChats from "@services/whatsapp/log/hooks/useGetChats";
import useGetMessageLog from "@services/whatsapp/log/hooks/useGetMessageLog";
import type { WhatsappLog } from "@services/whatsapp/log/interfaces/log.type";

const preview = (body: string | null, kind: string) => body || (kind === "media" ? "Attachment" : "Message");

function Bubble({ message }: { message: WhatsappLog }) {
  const failed = message.status === "failed";

  return (
    <div className="flex flex-col items-end gap-1">
      <div className={cn("max-w-[85%] rounded-2xl rounded-ee-sm px-3.5 py-2 text-sm whitespace-pre-wrap shadow-control md:max-w-[70%]", failed ? "bg-danger/10 text-danger" : "bg-primary text-primary-foreground")}>
        {message.kind === "media" && (
          <span className="mb-1 flex items-center gap-1.5 text-xs opacity-80">
            <Paperclip className="size-3.5" />
            {message.file_name ?? "Attachment"}
          </span>
        )}
        {message.body}
      </div>
      <span className={cn("flex items-center gap-1 text-[0.6875rem]", failed ? "text-danger" : "text-muted-foreground")}>
        {failed ? <AlertCircle className="size-3" /> : <Check className="size-3" />}
        {failed ? (message.error ?? "Failed") : message.status === "pending" ? "Sending…" : "Sent"} · {new Date(message.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
      </span>
    </div>
  );
}

function Thread({ to, onBack }: { to: string; onBack: () => void }) {
  const log = useGetMessageLog({ to, page_limit: 100 });
  const { sendMessage, pending } = useSendMessage();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const messages = [...(log.data ?? [])].reverse();

  useEffect(() => {
    const timer = setInterval(() => void log.reload(), 10000);

    return () => clearInterval(timer);
  }, [log]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length, to]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;
    const result = await sendMessage({ to, message });
    if (result.error) return toaster.error({ title: "Message not sent", description: result.error });
    setText("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <button type="button" aria-label="Back to chats" onClick={onBack} className="-ms-1 flex size-8 cursor-pointer items-center justify-center rounded-control hover:bg-accent md:hidden">
          <ArrowLeft className="size-4" />
        </button>
        <Avatar to={to} />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-medium text-foreground">{displayRecipient(to)}</p>
          <p className="text-xs text-muted-foreground">{messages.length} {messages.length === 1 ? "message" : "messages"} sent from CORE</p>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/40 p-4">
        {log.loading && !log.data && [0, 1, 2].map((i) => <Skeleton key={i} className={cn("h-10 w-2/3", i % 2 === 0 ? "self-end" : "self-end w-1/2")} />)}
        {log.error && <StateView kind="error" title="Couldn't load messages" text={log.error} />}
        {messages.map((message) => (
          <Bubble key={message.id} message={message} />
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={submit} className="flex items-end gap-2 border-t border-border p-3">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" aria-label="Message" maxLength={4096} />
        <Button type="submit" disabled={!text.trim() || pending} aria-label="Send">
          <Send />
        </Button>
      </form>
    </div>
  );
}

function Avatar({ to }: { to: string }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
      {to.endsWith("@g.us") ? <Users className="size-5" /> : <span className="text-sm font-medium">{to.replace(/\D/g, "").slice(-2)}</span>}
    </span>
  );
}

export default function ChatsPage() {
  const [params, setParams] = useSearchParams();
  const active = params.get("to");
  const [search, setSearch] = useState("");
  const query = useDebounced(search);
  const chats = useGetChats({ search: query, page_limit: 50 });

  const select = (to: string | null) => setParams(to ? { to } : {}, { replace: true });

  return (
    <>
      <PageMeta title="Chats" />
      <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-baseline gap-3 px-3">
          <h1 className="font-medium text-foreground">Chats</h1>
          <span className="text-xs text-muted-foreground">Messages sent through CORE</span>
        </div>
        <div className={cn("flex h-[calc(100dvh-14rem)] min-h-[28rem] overflow-hidden", PANEL)}>
          <aside className={cn("flex w-full flex-col border-border md:w-80 md:shrink-0 md:border-e", active && "max-md:hidden")}>
            <div className="relative border-b border-border p-3">
              <Search className="pointer-events-none absolute start-6 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" className="ps-9" />
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {chats.loading && !chats.data && [0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </li>
              ))}
              {chats.error && <StateView kind="error" title="Couldn't load chats" text={chats.error} />}
              {chats.data && chats.data.length === 0 && <StateView title="No chats yet" text="Messages you send from CORE show up here." />}
              {chats.data?.map((chat) => (
                <li key={chat.to}>
                  <button
                    type="button"
                    onClick={() => select(chat.to)}
                    aria-current={chat.to === active}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start outline-none hover:bg-accent focus-visible:bg-accent aria-[current=true]:bg-primary/10"
                  >
                    <Avatar to={chat.to} />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-medium text-foreground">{displayRecipient(chat.to)}</span>
                        <span className="shrink-0 text-[0.6875rem] text-muted-foreground">{formatRelative(chat.last_message.created_at)}</span>
                      </span>
                      <span className={cn("mt-1 block truncate text-sm", chat.last_message.status === "failed" ? "text-danger" : "text-muted-foreground")}>
                        {chat.last_message.status === "failed" && "Failed · "}
                        {preview(chat.last_message.body, chat.last_message.kind)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <section className={cn("min-w-0 flex-1", active ? "flex" : "hidden md:flex")}>
            {active ? <Thread key={active} to={active} onBack={() => select(null)} /> : <StateView className="m-auto" title="Select a chat" text="Pick a conversation on the left to read it and reply." />}
          </section>
        </div>
      </Box>
    </>
  );
}
