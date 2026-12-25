import { useState, type ReactNode } from "react";
import { Archive, ArchiveRestore, BarChart3, BellOff, Bell, CheckCheck, Contact, Image, MapPin, MoreVertical, Paperclip, Pencil, Pin, PinOff, Trash2, Undo2 } from "lucide-react";
import FormSheet from "@components/common/FormSheet";
import BottomSheet from "@components/ui/BottomSheet";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Dropzone from "@components/ui/Dropzone";
import Field from "@components/ui/Field";
import Menu from "@components/ui/Menu";
import Popover from "@components/ui/Popover";
import Sheet from "@components/ui/Sheet";
import { Textarea } from "@components/ui/Input";
import { toaster } from "@components/ui/Toaster";
import Button from "@components/ui/Button";
import { cn } from "@helpers/cn";
import useCan from "@hooks/useCan";
import useIsMobile from "@hooks/useIsMobile";
import useArchiveChat from "@services/whatsapp/chat/hooks/useArchiveChat";
import useDeleteChat from "@services/whatsapp/chat/hooks/useDeleteChat";
import useMarkChatRead from "@services/whatsapp/chat/hooks/useMarkChatRead";
import useMuteChat from "@services/whatsapp/chat/hooks/useMuteChat";
import usePinChat from "@services/whatsapp/chat/hooks/usePinChat";
import { keyOf, type ChatMessage } from "@services/whatsapp/chat/interfaces/chat.type";
import useDeleteMessage from "@services/whatsapp/message/hooks/useDeleteMessage";
import useEditMessage from "@services/whatsapp/message/hooks/useEditMessage";
import usePinMessage from "@services/whatsapp/message/hooks/usePinMessage";
import useReactMessage from "@services/whatsapp/message/hooks/useReactMessage";
import useSendMedia from "@services/whatsapp/media/hooks/useSendMedia";
import { ContactForm, LocationForm, PollForm } from "@modules/whatsapp/compose/SendForms";

const fail = (title: string, description: string) => toaster.error({ title, description });
const HOUR = 3_600_000;
const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

const TRIGGER = "flex size-8 cursor-pointer items-center justify-center rounded-control text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring [&>svg]:size-4";

/** Menu aksi satu chat: tandai dibaca, arsip, bisukan, sematkan, hapus */
export function ChatMenu({ jid, messages }: { jid: string; messages: ChatMessage[] }) {
  const can = useCan();
  const { markChatRead } = useMarkChatRead();
  const { archiveChat } = useArchiveChat();
  const { muteChat } = useMuteChat();
  const { pinChat } = usePinChat();
  const { deleteChat, pending } = useDeleteChat();
  const [confirm, setConfirm] = useState(false);
  if (!can("whatsapp-chats manage")) return null;

  const done = (title: string) => (result: { error: string | null }) => (result.error ? fail("Couldn't update the chat", result.error) : toaster.success({ title }));
  const newest = messages.reduce((max, m) => Math.max(max, new Date(m.timestamp).getTime()), 0);

  const select = (value: string) => {
    if (value === "read") {
      const keys = messages.filter((m) => !m.from_me).slice(0, 20).map(keyOf);
      if (!keys.length) return toaster.success({ title: "Nothing to mark" });
      void markChatRead(keys).then(done("Marked as read"));
    }
    if (value === "archive" || value === "unarchive") void archiveChat(jid, value === "archive").then(done(value === "archive" ? "Chat archived" : "Chat unarchived"));
    if (value === "pin" || value === "unpin") void pinChat(jid, value === "pin").then(done(value === "pin" ? "Chat pinned" : "Chat unpinned"));
    if (value.startsWith("mute-")) void muteChat(jid, Number(value.slice(5))).then(done("Chat muted"));
    if (value === "unmute") void muteChat(jid, null).then(done("Chat unmuted"));
    if (value === "delete") setConfirm(true);
  };

  return (
    <>
      <Menu
        placement="bottom-end"
        onSelect={select}
        trigger={(props) => (
          <button {...props} type="button" aria-label="Chat actions" className={cn(TRIGGER, "ms-auto")}>
            <MoreVertical />
          </button>
        )}
        items={[
          { value: "read", label: "Mark as read", icon: <CheckCheck /> },
          { value: "archive", label: "Archive", icon: <Archive /> },
          { value: "unarchive", label: "Unarchive", icon: <ArchiveRestore /> },
          { value: "pin", label: "Pin chat", icon: <Pin /> },
          { value: "unpin", label: "Unpin chat", icon: <PinOff /> },
          { type: "separator" },
          { value: `mute-${8 * HOUR}`, label: "Mute for 8 hours", icon: <BellOff /> },
          { value: `mute-${168 * HOUR}`, label: "Mute for 1 week", icon: <BellOff /> },
          { value: `mute-${8760 * HOUR}`, label: "Mute for 1 year", icon: <BellOff /> },
          { value: "unmute", label: "Unmute", icon: <Bell /> },
          { type: "separator" },
          { value: "delete", label: "Delete chat", icon: <Trash2 /> },
        ]}
      />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this chat?"
        description="The conversation is removed from the linked phone."
        confirmLabel="Delete"
        danger
        pending={pending}
        onConfirm={async () => {
          const result = await deleteChat(jid, Math.floor((newest || Date.now()) / 1000));
          setConfirm(false);
          if (result.error) fail("Couldn't delete the chat", result.error);
          else toaster.success({ title: "Chat deleted" });
        }}
      />
    </>
  );
}

function ActionList({ message, onDone, onEdit, onDelete }: { message: ChatMessage; onDone: () => void; onEdit: () => void; onDelete: () => void }) {
  const can = useCan();
  const { reactMessage } = useReactMessage();
  const { pinMessage } = usePinMessage();
  const key = keyOf(message);
  const row = "flex w-full cursor-pointer items-center gap-2.5 rounded-item px-2.5 py-2 text-start text-sm outline-none hover:bg-accent focus-visible:bg-accent [&>svg]:size-4 [&>svg]:text-muted-foreground";
  const send = can("whatsapp send");

  const run = (promise: Promise<{ error: string | null }>, ok: string) => {
    onDone();
    void promise.then((r) => (r.error ? fail("Action failed", r.error) : toaster.success({ title: ok })));
  };

  return (
    <div className="flex flex-col">
      {send && (
        <div className="mb-1 flex justify-between gap-1 border-b border-border pb-2">
          {EMOJIS.map((emoji) => (
            <button key={emoji} type="button" aria-label={`React ${emoji}`} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-xl hover:bg-accent" onClick={() => run(reactMessage(message.jid, key, emoji), "Reaction sent")}>
              {emoji}
            </button>
          ))}
          <button type="button" aria-label="Remove reaction" className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent [&>svg]:size-4" onClick={() => run(reactMessage(message.jid, key, ""), "Reaction removed")}>
            <Undo2 />
          </button>
        </div>
      )}
      {send && message.from_me && message.type === "text" && (
        <button type="button" className={row} onClick={() => (onDone(), onEdit())}>
          <Pencil />
          Edit message
        </button>
      )}
      {send && (
        <>
          <button type="button" className={row} onClick={() => run(pinMessage(message.jid, key, true, 604800), "Message pinned for 7 days")}>
            <Pin />
            Pin for 7 days
          </button>
          <button type="button" className={row} onClick={() => run(pinMessage(message.jid, key, false), "Message unpinned")}>
            <PinOff />
            Unpin
          </button>
          <button type="button" className={cn(row, "text-danger [&>svg]:text-danger")} onClick={() => (onDone(), onDelete())}>
            <Trash2 />
            Delete for everyone
          </button>
        </>
      )}
      {!send && <p className="px-2.5 py-2 text-sm text-muted-foreground">You can't act on messages.</p>}
    </div>
  );
}

/** Tombol ⋯ pada gelembung: popover di desktop, bottom sheet di seluler */
export function MessageActions({ message }: { message: ChatMessage }) {
  const mobile = useIsMobile();
  const { editMessage, pending: editing } = useEditMessage();
  const { deleteMessage, pending: deleting } = useDeleteMessage();
  const [sheet, setSheet] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const list = (close: () => void): ReactNode => <ActionList message={message} onDone={close} onEdit={() => setEdit(message.text ?? "")} onDelete={() => setRemove(true)} />;
  const trigger = "flex size-6 cursor-pointer items-center justify-center rounded-full bg-card/80 text-muted-foreground opacity-0 outline-none transition-opacity group-hover/bubble:opacity-100 focus-visible:opacity-100 max-md:opacity-100 [&>svg]:size-3.5";

  return (
    <>
      {mobile ? (
        <button type="button" aria-label="Message actions" className={trigger} onClick={() => setSheet(true)}>
          <MoreVertical />
        </button>
      ) : (
        <Popover
          placement="bottom"
          className="w-72"
          trigger={(props) => (
            <button {...props} type="button" aria-label="Message actions" className={trigger}>
              <MoreVertical />
            </button>
          )}
        >
          {list}
        </Popover>
      )}
      <BottomSheet open={sheet} title="Message" onClose={() => setSheet(false)}>
        {list(() => setSheet(false))}
      </BottomSheet>
      <FormSheet
        open={edit !== null}
        onClose={() => setEdit(null)}
        title="Edit message"
        submitLabel="Save changes"
        pending={editing}
        disabled={!edit?.trim()}
        onSubmit={async () => {
          const result = await editMessage(message.jid, keyOf(message), edit!.trim());
          if (result.error) return fail("Couldn't edit", result.error);
          toaster.success({ title: "Message edited" });
          setEdit(null);
        }}
      >
        <Field label="Message" htmlFor="edit-message">
          <Textarea id="edit-message" rows={5} maxLength={4096} value={edit ?? ""} onChange={(e) => setEdit(e.target.value)} />
        </Field>
      </FormSheet>
      <ConfirmDialog
        open={remove}
        onClose={() => setRemove(false)}
        title="Delete for everyone?"
        description="The message is removed for all participants."
        confirmLabel="Delete"
        danger
        pending={deleting}
        onConfirm={async () => {
          const result = await deleteMessage(message.jid, keyOf(message));
          setRemove(false);
          if (result.error) fail("Couldn't delete", result.error);
          else toaster.success({ title: "Message deleted" });
        }}
      />
    </>
  );
}

const ATTACH = ["Media", "Location", "Contact", "Poll"] as const;
type Attach = (typeof ATTACH)[number];

function MediaForm({ to, onSent }: { to: string; onSent: () => void }) {
  const { sendMedia, pending } = useSendMedia();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!files[0]) return setError("Choose a file to send.");
        const result = await sendMedia({ to, caption, file: files[0] });
        if (result.error) return fail("Media not sent", result.error);
        toaster.success({ title: "Media sent" });
        onSent();
      }}
    >
      <Field label="File">
        <Dropzone files={files} onChange={(next) => (setError(undefined), setFiles(next))} maxSizeKb={16384} error={error} onReject={setError} disabled={pending} />
      </Field>
      <Field label="Caption" htmlFor="chat-caption" description="Optional">
        <Textarea id="chat-caption" rows={3} maxLength={1024} value={caption} onChange={(e) => setCaption(e.target.value)} />
      </Field>
      <Button type="submit" className="self-end" disabled={pending || !files.length}>
        {pending ? "Sending..." : "Send file"}
      </Button>
    </form>
  );
}

/** Menu lampiran composer: media, lokasi, kontak, polling */
export function AttachMenu({ jid }: { jid: string }) {
  const can = useCan();
  const [open, setOpen] = useState<Attach | null>(null);
  if (!can("whatsapp send")) return null;
  const close = () => setOpen(null);
  const icons = { Media: <Image />, Location: <MapPin />, Contact: <Contact />, Poll: <BarChart3 /> };

  return (
    <>
      <Menu
        placement="top-start"
        onSelect={(value) => setOpen(value as Attach)}
        trigger={(props) => (
          <button {...props} type="button" aria-label="Attach" className={TRIGGER}>
            <Paperclip />
          </button>
        )}
        items={ATTACH.map((value) => ({ value, label: value === "Media" ? "Photo or file" : value, icon: icons[value] }))}
      />
      <Sheet title={open === "Media" ? "Send a file" : `Send ${open?.toLowerCase() ?? ""}`} open={!!open} onOpenChange={(next) => !next && close()} className="max-w-md">
        {open && (
          <div className="pt-2">
            {open === "Media" && <MediaForm to={jid} onSent={close} />}
            {open === "Location" && <LocationForm to={jid} onSent={close} />}
            {open === "Contact" && <ContactForm to={jid} onSent={close} />}
            {open === "Poll" && <PollForm to={jid} onSent={close} />}
          </div>
        )}
      </Sheet>
    </>
  );
}

