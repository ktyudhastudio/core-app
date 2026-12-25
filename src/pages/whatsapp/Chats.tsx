import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CheckCheck, Clock, FileText, Image, MapPin, Mic, Paperclip, Search, Send, Smile, Users, Video, AlertCircle } from "lucide-react";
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
import useGetChatMessages from "@services/whatsapp/chat/hooks/useGetChatMessages";
import useGetChats from "@services/whatsapp/chat/hooks/useGetChats";
import type { Chat, ChatMessage, MessageType } from "@services/whatsapp/chat/interfaces/chat.type";
import { AttachMenu, ChatMenu, MessageActions } from "@modules/whatsapp/chats/ChatTools";
import useSendMessage from "@services/whatsapp/message/hooks/useSendMessage";

const TYPE_ICON: Record<MessageType, typeof FileText | null> = { text: null, image: Image, video: Video, audio: Mic, document: FileText, sticker: Smile, location: MapPin, other: Paperclip };
const TYPE_LABEL: Record<MessageType, string> = { text: "", image: "Photo", video: "Video", audio: "Voice message", document: "Document", sticker: "Sticker", location: "Location", other: "Attachment" };

const chatTitle = (chat: Pick<Chat, "jid" | "name">) => chat.name || displayRecipient(chat.jid.replace("@s.whatsapp.net", ""));

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function Avatar({ chat }: { chat: Pick<Chat, "jid" | "name" | "is_group"> }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
      {chat.is_group ? <Users className="size-5" /> : <span className="text-sm font-medium uppercase">{(chat.name ?? chat.jid).replace(/\D/g, "").slice(-2) || (chat.name ?? "?").slice(0, 1)}</span>}
    </span>
  );
}

function Tick({ message }: { message: ChatMessage }) {
  if (!message.from_me) return null;
  if (message.status === "failed") return <AlertCircle className="size-3.5 text-danger" />;
  if (message.status === "pending") return <Clock className="size-3 opacity-70" />;
  if (message.status === "delivered") return <CheckCheck className="size-3.5 opacity-70" />;
  if (message.status === "read") return <CheckCheck className="size-3.5 text-sky-300" />;

  return <Check className="size-3.5 opacity-70" />;
}

function Bubble({ message, group }: { message: ChatMessage; group: boolean }) {
  const Icon = TYPE_ICON[message.type];
  const body = message.text ?? message.caption;

  return (
    <div className={cn("group/bubble flex items-center gap-1", message.from_me ? "flex-row-reverse justify-start" : "justify-start")}>
      <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2 text-sm shadow-control md:max-w-[70%]", message.from_me ? "rounded-ee-sm bg-primary text-primary-foreground" : "rounded-es-sm bg-card text-foreground")}>
        {group && !message.from_me && <p className="mb-0.5 text-xs font-medium text-primary">{message.push_name ?? message.sender_jid?.replace(/@.*/, "")}</p>}
        {Icon && (
          <span className="mb-1 flex items-center gap-1.5 text-xs opacity-80">
            <Icon className="size-3.5" />
            {message.file_name ?? TYPE_LABEL[message.type]}
          </span>
        )}
        {body && <p className="break-words whitespace-pre-wrap">{body}</p>}
        <span className="mt-1 flex items-center justify-end gap-1 text-[0.6875rem] opacity-70">
          {time(message.timestamp)}
          <Tick message={message} />
        </span>
      </div>
      <MessageActions message={message} />
    </div>
  );
}

/** Satu halaman pesan; halaman terbaru menyegarkan diri berkala */
function MessagePage({ jid, before, group, live, onOlder }: { jid: string; before?: string; group: boolean; live: boolean; onOlder: (cursor: string) => void }) {
  const page = useGetChatMessages(jid, { limit: 30, before });
  const reload = page.reload;

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => void reload(), 8000);

    return () => clearInterval(timer);
  }, [live, reload]);

  const messages = [...(page.data ?? [])].reverse();
  const next = page.envelope?.next_before;

  return (
    <>
      {next && (
        <div className="flex justify-center">
          <Button size="sm" look="outline" variant="ghost" onClick={() => onOlder(next)}>
            Load older messages
          </Button>
        </div>
      )}
      {page.loading && !page.data && [0, 1, 2].map((i) => <Skeleton key={i} className={cn("h-10 w-1/2", i % 2 ? "self-end" : "self-start")} />)}
      {page.error && <StateView kind="error" title="Couldn't load messages" text={page.error} />}
      {messages.map((message) => (
        <Bubble key={message.id} message={message} group={group} />
      ))}
    </>
  );
}

function Thread({ chat, onBack }: { chat: Pick<Chat, "jid" | "name" | "is_group">; onBack: () => void }) {
  const { sendMessage, pending } = useSendMessage();
  const latest = useGetChatMessages(chat.jid, { limit: 30 });
  const [cursors, setCursors] = useState<string[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cursors.length === 0) end.current?.scrollIntoView({ block: "end" });
  }, [chat.jid, cursors.length]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;
    const result = await sendMessage({ to: chat.jid, message });
    if (result.error) return toaster.error({ title: "Message not sent", description: result.error });
    setText("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <button type="button" aria-label="Back to chats" onClick={onBack} className="-ms-1 flex size-8 cursor-pointer items-center justify-center rounded-control hover:bg-accent md:hidden">
          <ArrowLeft className="size-4" />
        </button>
        <Avatar chat={chat} />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-medium text-foreground">{chatTitle(chat)}</p>
          <p className="text-xs text-muted-foreground">{chat.is_group ? "Group" : displayRecipient(chat.jid.replace("@s.whatsapp.net", ""))}</p>
        </div>
        <ChatMenu jid={chat.jid} messages={latest.data ?? []} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto bg-muted/40 p-4">
        {[...cursors].reverse().map((cursor, i) => (
          <MessagePage key={cursor} jid={chat.jid} before={cursor} group={chat.is_group} live={false} onOlder={(c) => i === 0 && setCursors((all) => [...all, c])} />
        ))}
        <MessagePage jid={chat.jid} group={chat.is_group} live onOlder={(c) => cursors.length === 0 && setCursors([c])} />
        <div ref={end} />
      </div>
      <form onSubmit={submit} className="flex items-end gap-2 border-t border-border p-3">
        <AttachMenu jid={chat.jid} />
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" aria-label="Message" maxLength={4096} />
        <Button type="submit" disabled={!text.trim() || pending} aria-label="Send">
          <Send />
        </Button>
      </form>
    </div>
  );
}

const preview = (chat: Chat) => {
  const last = chat.last_message;
  if (!last) return "No messages yet";
  const body = last.text || TYPE_LABEL[last.type] || "Message";

  return `${last.from_me ? "You: " : ""}${body}`;
};

export default function ChatsPage() {
  const [params, setParams] = useSearchParams();
  const active = params.get("jid");
  const [search, setSearch] = useState("");
  const query = useDebounced(search);
  const chats = useGetChats({ search: query, page_limit: 50 });
  const selected = chats.data?.find((chat) => chat.jid === active) ?? (active ? { jid: active, name: null, is_group: active.endsWith("@g.us") } : null);

  const select = (jid: string | null) => setParams(jid ? { jid } : {}, { replace: true });

  return (
    <>
      <PageMeta title="Chats" />
      <Box className={cn("flex flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
        <div className="flex min-h-8 items-baseline gap-3 px-3">
          <h1 className="font-medium text-foreground">Chats</h1>
          <span className="text-xs text-muted-foreground">Live from WhatsApp</span>
        </div>
        <div className={cn("flex h-[calc(100dvh-14rem)] min-h-[28rem] overflow-hidden", PANEL)}>
          <aside className={cn("flex w-full flex-col border-border md:w-80 md:shrink-0 md:border-e", active && "max-md:hidden")}>
            <div className="relative border-b border-border p-3">
              <Search className="pointer-events-none absolute start-6 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" className="ps-9" />
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {chats.loading && !chats.data &&
                [0, 1, 2, 3, 4].map((i) => (
                  <li key={i} className="flex items-center gap-3 px-4 py-3">
                    <Skeleton className="size-10 rounded-full" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-3.5 w-1/2" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </li>
                ))}
              {chats.error && <StateView kind="error" title="Couldn't load chats" text={chats.error} />}
              {chats.data && chats.data.length === 0 && <StateView title="No chats yet" text="Conversations appear here as messages are sent and received." />}
              {chats.data?.map((chat) => (
                <li key={chat.jid}>
                  <button
                    type="button"
                    onClick={() => select(chat.jid)}
                    aria-current={chat.jid === active}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start outline-none hover:bg-accent focus-visible:bg-accent aria-[current=true]:bg-primary/10"
                  >
                    <Avatar chat={chat} />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-medium text-foreground">{chatTitle(chat)}</span>
                        <span className="shrink-0 text-[0.6875rem] text-muted-foreground">{formatRelative(chat.updated_at)}</span>
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-2">
                        <span className="truncate text-sm text-muted-foreground">{preview(chat)}</span>
                        {chat.unread_count > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-success px-1.5 text-[0.6875rem] font-medium text-success-foreground">{chat.unread_count}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <section className={cn("min-w-0 flex-1", active ? "flex" : "hidden md:flex")}>
            {selected ? <Thread key={selected.jid} chat={selected} onBack={() => select(null)} /> : <StateView className="m-auto" title="Select a chat" text="Pick a conversation on the left to read it and reply." />}
          </section>
        </div>
      </Box>
    </>
  );
}
