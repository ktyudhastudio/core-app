import { useState } from "react";
import { LogIn, Plus, UsersRound } from "lucide-react";
import CopyText from "@components/common/CopyText";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import PageMeta from "@components/common/PageMeta";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import Field from "@components/ui/Field";
import Input, { Textarea } from "@components/ui/Input";
import { Td, Th, DataTableHeadRow } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import GroupDetail from "@modules/whatsapp/groups/GroupDetail";
import { parseJid, parseRecipients } from "@helpers/whatsapp";
import useDebounced from "@hooks/useDebounced";
import useCan from "@hooks/useCan";
import useCreateGroup from "@services/whatsapp/group/hooks/useCreateGroup";
import useGetGroups from "@services/whatsapp/group/hooks/useGetGroups";
import useGetInviteInfo from "@services/whatsapp/group/hooks/useGetInviteInfo";
import useJoinGroup from "@services/whatsapp/group/hooks/useJoinGroup";

/** Kode undangan dari tautan chat.whatsapp.com/<kode> atau kode polos */
const inviteCode = (raw: string) => raw.trim().replace(/^https?:\/\/chat\.whatsapp\.com\//, "").replace(/[/?].*$/, "");

export default function GroupsPage() {
  const can = useCan();
  const manage = can("whatsapp-groups manage");
  const groups = useGetGroups();
  const { createGroup, pending: creating } = useCreateGroup();
  const { joinGroup, pending: joining } = useJoinGroup();
  const [search, setSearch] = useState("");
  const query = useDebounced(search).toLowerCase();
  const [sheet, setSheet] = useState<"create" | "join" | null>(null);
  const [selected, setSelected] = useState<{ id: string; subject: string } | null>(null);
  const [subject, setSubject] = useState("");
  const [members, setMembers] = useState("");
  const [error, setError] = useState<string>();
  const [link, setLink] = useState("");
  const code = inviteCode(link);
  const info = useGetInviteInfo(sheet === "join" && code.length >= 10 ? code : null);
  const { valid, invalid } = parseRecipients(members);

  const rows = (groups.data ?? []).filter((g) => !query || g.subject.toLowerCase().includes(query) || g.id.includes(query));

  const create = async () => {
    const result = await createGroup({ subject: subject.trim(), participants: valid.map((v) => parseJid(v)!) });
    if (result.error) return setError(result.fields.subject ?? result.fields.participants ?? result.error);
    toaster.success({ title: "Group created" });
    setSheet(null);
  };

  const join = async () => {
    const result = await joinGroup(code);
    if (result.error) return setError(result.fields.code ?? result.error);
    toaster.success({ title: "Joined the group" });
    setSheet(null);
  };

  const open = (kind: "create" | "join") => {
    setSubject("");
    setMembers("");
    setLink("");
    setError(undefined);
    setSheet(kind);
  };

  return (
    <>
      <PageMeta title="Groups" />
      <ListCard
        title="Groups"
        description="Groups the CORE number belongs to"
        actions={
          manage && (
            <>
              <Button size="sm" look="outline" variant="ghost" onClick={() => open("join")}>
                <LogIn />
                Join with link
              </Button>
              <Button size="sm" onClick={() => open("create")}>
                <Plus />
                New group
              </Button>
            </>
          )
        }
        toolbar={<Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search groups" className="max-w-xs" />}
        loading={groups.loading}
        error={groups.error}
        empty={!rows.length}
        emptyText={query ? "No groups match." : "No groups yet."}
      >
        <thead>
          <DataTableHeadRow>
            <Th>Group</Th>
            <Th>Members</Th>
            <Th>Group ID</Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.id} className="cursor-pointer hover:bg-accent/50" onClick={() => setSelected({ id: g.id, subject: g.subject })}>
              <Td className="font-medium text-foreground">
                <span className="flex items-center gap-2">
                  <UsersRound className="size-4 text-muted-foreground" />
                  {g.subject}
                </span>
              </Td>
              <Td>
                <Badge variant="primary" look="outline">{g.size ?? g.participants?.length ?? 0}</Badge>
              </Td>
              <Td className="text-muted-foreground" onClick={(e) => e.stopPropagation()}>
                <CopyText value={g.id} label="Group ID">
                  {g.id}
                </CopyText>
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>
      <GroupDetail jid={selected?.id ?? null} title={selected?.subject} onClose={() => setSelected(null)} />
      <FormSheet open={sheet === "create"} onClose={() => setSheet(null)} title="New group" submitLabel="Create group" pending={creating} disabled={!subject.trim() || valid.length === 0} onSubmit={create}>
        <Field label="Subject" htmlFor="new-subject" error={error}>
          <Input id="new-subject" autoFocus value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={100} />
        </Field>
        <Field label="Participants" htmlFor="new-members" description={`One number per line or comma separated. ${valid.length} valid${invalid.length ? `, ${invalid.length} invalid` : ""}.`}>
          <Textarea id="new-members" rows={5} value={members} onChange={(e) => setMembers(e.target.value)} placeholder={"0812 3456 7890\n+62 813 1111 2222"} />
        </Field>
      </FormSheet>
      <FormSheet open={sheet === "join"} onClose={() => setSheet(null)} title="Join a group" submitLabel="Join group" pending={joining} disabled={code.length < 10 || !!info.error} onSubmit={join}>
        <Field label="Invite link or code" htmlFor="join-code" error={error} description="e.g. https://chat.whatsapp.com/AbCdEf…">
          <Input id="join-code" autoFocus value={link} onChange={(e) => setLink(e.target.value)} />
        </Field>
        {info.loading && code.length >= 10 && <p className="text-sm text-muted-foreground">Looking up the group...</p>}
        {info.error && code.length >= 10 && <p className="text-sm text-danger">{info.error}</p>}
        {info.data && (
          <div className="rounded-control border border-border p-3 text-sm">
            <p className="font-medium text-foreground">{info.data.subject}</p>
            <p className="text-muted-foreground">{info.data.size ?? info.data.participants?.length ?? 0} members</p>
            {info.data.desc && <p className="mt-1 text-muted-foreground">{info.data.desc}</p>}
          </div>
        )}
      </FormSheet>
    </>
  );
}
