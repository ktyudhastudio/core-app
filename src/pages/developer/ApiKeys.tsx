import useCan from "@hooks/useCan";
import { useState } from "react";
import { Copy, Plus } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions from "@components/common/RowActions";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Switch from "@components/ui/Switch";
import { DataTableHeadRow, Td, Th } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import { formatDate, formatRelative } from "@helpers/format";
import useCreateApiKey from "@services/auth/api-key/hooks/useCreateApiKey";
import useDeleteApiKey from "@services/auth/api-key/hooks/useDeleteApiKey";
import useGetApiKeys from "@services/auth/api-key/hooks/useGetApiKeys";
import useUpdateApiKey from "@services/auth/api-key/hooks/useUpdateApiKey";
import type { ApiKey, CreatedApiKey } from "@services/auth/api-key/interfaces/api-key.type";

export default function ApiKeysPage() {
  const can = useCan();
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error } = useGetApiKeys({ page, page_limit: 10 });
  const { createApiKey, pending: creating } = useCreateApiKey();
  const { updateApiKey, pending: updating } = useUpdateApiKey();
  const { deleteApiKey, pending: removing } = useDeleteApiKey();
  const pending = creating || updating || removing;
  const [editing, setEditing] = useState<ApiKey | "new" | null>(null);
  const [deleting, setDeleting] = useState<ApiKey | null>(null);
  const [created, setCreated] = useState<CreatedApiKey | null>(null);
  const [label, setLabel] = useState("");
  const [days, setDays] = useState("90");
  const [persistent, setPersistent] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});

  const open = (target: ApiKey | "new") => {
    setLabel(target === "new" ? "" : (target.label ?? ""));
    setDays("90");
    setPersistent(false);
    setFields({});
    setEditing(target);
  };

  const save = async () => {
    if (!editing) return;
    const isNew = editing === "new";
    const result = isNew
      ? await createApiKey(persistent ? { label, persistent } : { label, expires_in_days: Number(days) })
      : await updateApiKey(editing.id, label);
    if (result.error) return setFields(result.fields.label || result.fields.expires_in_days ? result.fields : { label: result.error });

    setEditing(null);
    if (isNew) setCreated(result.data as CreatedApiKey);
    else toaster.success({ title: "API key renamed" });
  };

  const revoke = async () => {
    if (!deleting) return;
    const result = await deleteApiKey(deleting.id);
    if (result.error) return toaster.error({ title: "Couldn't revoke", description: result.error });

    toaster.success({ title: "API key revoked" });
    setDeleting(null);
  };

  const copy = async () => {
    if (!created) return;
    await navigator.clipboard.writeText(created.token);
    toaster.success({ title: "Token copied" });
  };

  return (
    <>
      <PageMeta title="API keys" />
      <ListCard
        title="API keys"
        description="For server-to-server access"
        actions={
          can("api-keys create") && (
          <Button size="sm" onClick={() => open("new")}>
            <Plus />
            New API key
          </Button>
          )
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No API keys yet."
        page={pagination}
        onPage={setPage}
      >
        <thead>
          <DataTableHeadRow>
            <Th>Label</Th>
            <Th>Expires</Th>
            <Th>Last used</Th>
            <Th>Created</Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((key) => (
            <tr key={key.id}>
              <Td className="font-medium text-foreground">{key.label ?? "Untitled"}</Td>
              <Td>{key.persistent ? <Badge variant="primary" look="outline">Never</Badge> : <span className="text-muted-foreground">{formatDate(key.expires_at)}</span>}</Td>
              <Td className="text-muted-foreground" title={key.last_used_at ? new Date(key.last_used_at).toLocaleString() : undefined}>
                {formatRelative(key.last_used_at) ?? <Badge variant="ghost" look="outline">Never used</Badge>}
              </Td>
              <Td className="text-muted-foreground">{formatDate(key.created_at)}</Td>
              <Td align="end">
                <RowActions onEdit={can("api-keys update") ? () => open(key) : undefined} onDelete={can("api-keys delete") ? () => setDeleting(key) : undefined} />
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>

      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New API key" : "Rename API key"} pending={pending} submitLabel={editing === "new" ? "Create key" : "Rename key"} onSubmit={save}>
        <Field label="Label" htmlFor="key-label" error={fields.label}>
          <Input id="key-label" value={label} autoFocus placeholder="Billing service" aria-invalid={fields.label ? true : undefined} onChange={(e) => setLabel(e.target.value)} />
        </Field>
        {editing === "new" && (
          <>
            <Switch label="Never expires" checked={persistent} onCheckedChange={setPersistent} />
            {!persistent && (
              <Field label="Expires in (days)" htmlFor="key-days" error={fields.expires_in_days} description="1 to 730 days">
                <Input id="key-days" type="number" min={1} max={730} value={days} onChange={(e) => setDays(e.target.value)} />
              </Field>
            )}
          </>
        )}
      </FormSheet>

      <ConfirmDialog
        open={!!created}
        onClose={() => setCreated(null)}
        title="Copy your new token"
        description={
          <>
            This is the only time it is shown. Store it somewhere safe.
            <span className="mt-4 flex items-center gap-2 rounded-control border border-border bg-card p-2 shadow-control">
              <code className="min-w-0 flex-1 truncate ps-2 text-xs text-foreground">{created?.token}</code>
              <Button size="sm" look="outline" variant="ghost" onClick={copy}>
                <Copy />
                Copy
              </Button>
            </span>
          </>
        }
        confirmLabel="Done"
        onConfirm={() => setCreated(null)}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Revoke API key?"
        description={`Anything using “${deleting?.label ?? "this key"}” will stop working immediately.`}
        confirmLabel="Revoke"
        danger
        pending={pending}
        onConfirm={revoke}
      />
    </>
  );
}
