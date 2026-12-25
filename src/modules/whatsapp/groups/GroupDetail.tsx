import { useState } from "react";
import { Check, LinkIcon, LogOut, RefreshCw, ShieldCheck, ShieldOff, Trash2, UserPlus, X } from "lucide-react";
import CopyText from "@components/common/CopyText";
import { IconAction } from "@components/common/RowActions";
import StateView from "@components/common/StateView";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input, { Textarea } from "@components/ui/Input";
import NativeSelect from "@components/ui/NativeSelect";
import Sheet from "@components/ui/Sheet";
import Skeleton from "@components/ui/Skeleton";
import { toaster } from "@components/ui/Toaster";
import { displayJid, parseJid } from "@helpers/whatsapp";
import useCan from "@hooks/useCan";
import useGetGroup from "@services/whatsapp/group/hooks/useGetGroup";
import useGetInviteLink from "@services/whatsapp/group/hooks/useGetInviteLink";
import useGetJoinRequests from "@services/whatsapp/group/hooks/useGetJoinRequests";
import useLeaveGroup from "@services/whatsapp/group/hooks/useLeaveGroup";
import useRevokeInviteLink from "@services/whatsapp/group/hooks/useRevokeInviteLink";
import useUpdateGroupDescription from "@services/whatsapp/group/hooks/useUpdateGroupDescription";
import useUpdateGroupEphemeral from "@services/whatsapp/group/hooks/useUpdateGroupEphemeral";
import useUpdateGroupSetting from "@services/whatsapp/group/hooks/useUpdateGroupSetting";
import useUpdateGroupSubject from "@services/whatsapp/group/hooks/useUpdateGroupSubject";
import useUpdateJoinRequests from "@services/whatsapp/group/hooks/useUpdateJoinRequests";
import useUpdateMemberAddMode from "@services/whatsapp/group/hooks/useUpdateMemberAddMode";
import useUpdateParticipants from "@services/whatsapp/group/hooks/useUpdateParticipants";
import type { GroupSetting, MemberAddMode, ParticipantAction } from "@services/whatsapp/group/interfaces/group.type";

const EPHEMERAL = [
  { value: 0, label: "Off" },
  { value: 86400, label: "24 hours" },
  { value: 604800, label: "7 days" },
  { value: 7776000, label: "90 days" },
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-3 border-t border-border pt-5 first:border-t-0 first:pt-0">
    <h3 className="text-sm font-medium text-foreground">{title}</h3>
    {children}
  </section>
);

function Body({ jid, onLeft }: { jid: string; onLeft: () => void }) {
  const can = useCan();
  const manage = can("whatsapp-groups manage");
  const group = useGetGroup(jid);
  const link = useGetInviteLink(manage ? jid : null);
  const requests = useGetJoinRequests(manage ? jid : null);
  const { updateParticipants, pending: moving } = useUpdateParticipants();
  const { updateGroupSubject } = useUpdateGroupSubject();
  const { updateGroupDescription } = useUpdateGroupDescription();
  const { updateGroupSetting } = useUpdateGroupSetting();
  const { updateMemberAddMode } = useUpdateMemberAddMode();
  const { updateGroupEphemeral } = useUpdateGroupEphemeral();
  const { revokeInviteLink, pending: revoking } = useRevokeInviteLink();
  const { updateJoinRequests } = useUpdateJoinRequests();
  const { leaveGroup, pending: leaving } = useLeaveGroup();
  const [subject, setSubject] = useState<string>();
  const [desc, setDesc] = useState<string>();
  const [add, setAdd] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [leave, setLeave] = useState(false);
  const data = group.data;

  const report = (result: { error: string | null }, ok: string) => {
    if (result.error) toaster.error({ title: "Couldn't save", description: result.error });
    else toaster.success({ title: ok });

    return !result.error;
  };

  const changeParticipants = async (participants: string[], action: ParticipantAction, ok: string) => {
    if (report(await updateParticipants(jid, { participants, action }), ok)) {
      setRemoving(null);
      setAdd("");
    }
  };

  if (group.loading && !data) return <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>;
  if (group.error || !data) return <StateView kind="error" title="Couldn't load the group" text={group.error} />;

  const memberAddMode: MemberAddMode = data.memberAddMode === true || data.memberAddMode === "all_member_add" ? "all_member_add" : "admin_add";
  const sendSetting: GroupSetting = data.announce ? "announcement" : "not_announcement";
  const editSetting: GroupSetting = data.restrict ? "locked" : "unlocked";
  const participants = data.participants ?? [];
  const addJid = parseJid(add);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <CopyText value={data.id} label="Group ID" className="break-all">
          {data.id}
        </CopyText>
        <span>{participants.length || data.size || 0} members</span>
      </div>
      {manage && (
        <Section title="Details">
          <Field label="Subject" htmlFor="g-subject">
            <div className="flex gap-2">
              <Input id="g-subject" value={subject ?? data.subject} onChange={(e) => setSubject(e.target.value)} />
              <Button disabled={subject === undefined || !subject.trim()} onClick={async () => report(await updateGroupSubject(jid, subject!.trim()), "Subject updated") && setSubject(undefined)}>
                Save
              </Button>
            </div>
          </Field>
          <Field label="Description" htmlFor="g-desc">
            <Textarea id="g-desc" rows={3} value={desc ?? data.desc ?? ""} onChange={(e) => setDesc(e.target.value)} />
            <Button className="mt-2" disabled={desc === undefined} onClick={async () => report(await updateGroupDescription(jid, desc!), "Description updated") && setDesc(undefined)}>
              Save description
            </Button>
          </Field>
        </Section>
      )}
      {manage && (
        <Section title="Settings">
          <Field label="Who can send messages" htmlFor="g-send">
            <NativeSelect id="g-send" value={sendSetting} onChange={(e) => void updateGroupSetting(jid, e.target.value as GroupSetting).then((r) => report(r, "Setting updated"))}>
              <option value="not_announcement">All members</option>
              <option value="announcement">Only admins</option>
            </NativeSelect>
          </Field>
          <Field label="Who can edit group info" htmlFor="g-edit">
            <NativeSelect id="g-edit" value={editSetting} onChange={(e) => void updateGroupSetting(jid, e.target.value as GroupSetting).then((r) => report(r, "Setting updated"))}>
              <option value="unlocked">All members</option>
              <option value="locked">Only admins</option>
            </NativeSelect>
          </Field>
          <Field label="Who can add members" htmlFor="g-add-mode">
            <NativeSelect id="g-add-mode" value={memberAddMode} onChange={(e) => void updateMemberAddMode(jid, e.target.value as MemberAddMode).then((r) => report(r, "Setting updated"))}>
              <option value="all_member_add">All members</option>
              <option value="admin_add">Only admins</option>
            </NativeSelect>
          </Field>
          <Field label="Disappearing messages" htmlFor="g-eph">
            <NativeSelect id="g-eph" value={data.ephemeralDuration ?? 0} onChange={(e) => void updateGroupEphemeral(jid, Number(e.target.value)).then((r) => report(r, "Setting updated"))}>
              {EPHEMERAL.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </Section>
      )}
      <Section title={`Participants (${participants.length})`}>
        {manage && (
          <Field label="Add participant" htmlFor="g-add" description="Phone number (08…, +62…) or JID" error={add && !addJid ? "Enter a valid number." : undefined}>
            <div className="flex gap-2">
              <Input id="g-add" value={add} onChange={(e) => setAdd(e.target.value)} placeholder="0812 3456 7890" />
              <Button disabled={!addJid || moving} onClick={() => changeParticipants([addJid!], "add", "Participant added")}>
                <UserPlus />
                Add
              </Button>
            </div>
          </Field>
        )}
        <ul className="divide-y divide-border rounded-control border border-border">
          {participants.map((p) => (
            <li key={p.id} className="flex items-center gap-2 px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm">
                <CopyText value={p.id} label="JID">
                  {displayJid(p.id)}
                </CopyText>
              </span>
              {p.admin && <Badge variant="primary" look="outline">{p.admin === "superadmin" ? "Owner" : "Admin"}</Badge>}
              {manage && p.admin !== "superadmin" && (
                <span className="flex">
                  {p.admin ? (
                    <IconAction label="Demote to member" onClick={() => void changeParticipants([p.id], "demote", "Demoted")}>
                      <ShieldOff />
                    </IconAction>
                  ) : (
                    <IconAction label="Promote to admin" onClick={() => void changeParticipants([p.id], "promote", "Promoted")}>
                      <ShieldCheck />
                    </IconAction>
                  )}
                  <IconAction label="Remove" className="hover:bg-danger/10 hover:text-danger" onClick={() => setRemoving(p.id)}>
                    <Trash2 />
                  </IconAction>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Section>
      {manage && (
        <Section title="Invite link">
          {link.data ? (
            <CopyText value={link.data.link} label="Invite link" className="break-all text-sm">
              <LinkIcon className="size-4" />
              {link.data.link}
            </CopyText>
          ) : (
            <p className="text-sm text-muted-foreground">{link.error ?? "Loading..."}</p>
          )}
          <Button size="sm" look="outline" variant="ghost" className="self-start" disabled={revoking} onClick={async () => report(await revokeInviteLink(jid), "Invite link revoked") && void link.reload()}>
            <RefreshCw />
            {revoking ? "Revoking..." : "Revoke and create new"}
          </Button>
        </Section>
      )}
      {manage && (requests.data?.length ?? 0) > 0 && (
        <Section title={`Join requests (${requests.data!.length})`}>
          <ul className="divide-y divide-border rounded-control border border-border">
            {requests.data!.map((r) => (
              <li key={r.jid} className="flex items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm">{displayJid(r.jid)}</span>
                <IconAction label="Approve" onClick={() => void updateJoinRequests(jid, { participants: [r.jid], action: "approve" }).then((x) => void (report(x, "Approved") && requests.reload()))}>
                  <Check />
                </IconAction>
                <IconAction label="Reject" className="hover:bg-danger/10 hover:text-danger" onClick={() => void updateJoinRequests(jid, { participants: [r.jid], action: "reject" }).then((x) => void (report(x, "Rejected") && requests.reload()))}>
                  <X />
                </IconAction>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {manage && (
        <Button variant="danger" look="outline" className="self-start" onClick={() => setLeave(true)}>
          <LogOut />
          Leave group
        </Button>
      )}
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} title="Remove participant?" description={removing ? `${displayJid(removing)} will be removed from the group.` : undefined} confirmLabel="Remove" danger pending={moving} onConfirm={() => removing && void changeParticipants([removing], "remove", "Participant removed")} />
      <ConfirmDialog
        open={leave}
        onClose={() => setLeave(false)}
        title="Leave this group?"
        description="The CORE number stops receiving and sending in this group."
        confirmLabel="Leave"
        danger
        pending={leaving}
        onConfirm={async () => {
          if (report(await leaveGroup(jid), "Left the group")) {
            setLeave(false);
            onLeft();
          }
        }}
      />
    </div>
  );
}

/** Rincian satu grup di sheet samping */
export default function GroupDetail({ jid, title, onClose }: { jid: string | null; title?: string; onClose: () => void }) {
  return (
    <Sheet title={title ?? "Group"} open={!!jid} onOpenChange={(open) => !open && onClose()} maximizable className="max-w-xl">
      {jid && <Body key={jid} jid={jid} onLeft={onClose} />}
    </Sheet>
  );
}
