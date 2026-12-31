import { useEffect, useState } from "react";
import { ChartNoAxesColumn, Check, ContactRound, FileText, MapPin, UserRound, UsersRound } from "lucide-react";
import { formatBytes } from "@helpers/format";
import { displayRecipient } from "@helpers/whatsapp";
import { filledOptions, type Draft, type MessageType } from "./types";

interface Props {
  type: MessageType;
  draft: Draft;
  to: string;
  groupName?: string;
}

function useObjectUrl(file?: File) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!file?.type.startsWith("image/")) return setUrl(undefined);
    const next = URL.createObjectURL(file);
    setUrl(next);

    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
}

const Placeholder = ({ children }: { children: string }) => <span className="opacity-60">{children}</span>;

function Content({ type, draft, groupName }: Omit<Props, "to">) {
  const file = draft.files[0];
  const image = useObjectUrl(file);

  if (type === "text") return <p className="break-words whitespace-pre-wrap">{draft.text || <Placeholder>Your message appears here</Placeholder>}</p>;

  if (type === "media") {
    return (
      <div className="flex flex-col gap-2">
        {image ? (
          <img src={image} alt="" className="max-h-56 w-full rounded-control object-cover" />
        ) : (
          <div className="flex items-center gap-2 rounded-control bg-black/10 p-3">
            <FileText className="size-6 shrink-0" />
            <span className="min-w-0">
              <span className="block truncate">{file?.name ?? "No file yet"}</span>
              {file && <span className="text-xs opacity-70">{formatBytes(file.size)}</span>}
            </span>
          </div>
        )}
        {draft.caption && <p className="break-words whitespace-pre-wrap">{draft.caption}</p>}
      </div>
    );
  }

  if (type === "poll") {
    const options = filledOptions(draft);

    return (
      <div className="flex min-w-52 flex-col gap-2">
        <p className="flex items-center gap-1.5 font-medium">
          <ChartNoAxesColumn className="size-4 shrink-0" />
          {draft.question || <Placeholder>Question</Placeholder>}
        </p>
        {(options.length ? options : ["Option 1", "Option 2"]).map((option, i) => (
          <span key={i} className="flex items-center gap-2 rounded-control bg-black/10 px-2.5 py-1.5">
            <span className="size-3.5 shrink-0 rounded-full border border-current opacity-60" />
            {option}
          </span>
        ))}
      </div>
    );
  }

  const card = {
    location: { icon: MapPin, title: "Location", detail: draft.latitude && draft.longitude ? `${draft.latitude}, ${draft.longitude}` : "No coordinates yet" },
    contact: { icon: ContactRound, title: draft.contactName || "Contact name", detail: draft.contactPhone || "Contact number" },
    invite: { icon: UsersRound, title: groupName ?? "Group invite", detail: "Invitation to join the group" },
  }[type];

  return (
    <div className="flex min-w-52 items-center gap-3 rounded-control bg-black/10 p-3">
      <card.icon className="size-7 shrink-0" />
      <span className="min-w-0">
        <span className="block truncate font-medium">{card.title}</span>
        <span className="block truncate text-xs opacity-80">{card.detail}</span>
      </span>
    </div>
  );
}

/** Pratinjau pesan seperti gelembung obrolan */
export default function Preview({ to, ...content }: Props) {
  const Avatar = to.endsWith("@g.us") ? UsersRound : UserRound;

  return (
    <div className="overflow-hidden rounded-control border border-border">
      <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
          <Avatar className="size-4" />
        </span>
        <p className="min-w-0 truncate text-sm font-medium text-foreground">{to ? displayRecipient(to) : "Recipient"}</p>
      </div>
      <div className="flex min-h-56 flex-col justify-end bg-muted/40 p-4">
        <div className="max-w-[90%] self-end rounded-2xl rounded-ee-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground shadow-control">
          <Content {...content} />
          <span className="mt-1 flex items-center justify-end gap-1 text-[0.6875rem] opacity-70">
            now
            <Check className="size-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
