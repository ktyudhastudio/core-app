import useCan from "@hooks/useCan";
import { useState } from "react";
import { Plus } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions from "@components/common/RowActions";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import Checkbox from "@components/ui/Checkbox";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Segmented from "@components/ui/Segmented";
import { Td, Th, DataTableHeadRow } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import { formatDate } from "@helpers/format";
import useCreatePermission from "@services/access/permission/hooks/useCreatePermission";
import useDeletePermission from "@services/access/permission/hooks/useDeletePermission";
import useGetPermissions from "@services/access/permission/hooks/useGetPermissions";
import useUpdatePermission from "@services/access/permission/hooks/useUpdatePermission";
import type { Permission } from "@services/access/permission/interfaces/permission.type";

const MODES = ["Single", "CRUD set"] as const;
const ACTIONS = ["read", "create", "update", "delete"] as const;
const OBJECT = /^[a-z0-9_-]+$/;

export default function PermissionsPage() {
  const can = useCan();
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error } = useGetPermissions({ page, page_limit: 15 });
  const { createPermission, pending: creating } = useCreatePermission();
  const { updatePermission, pending: updating } = useUpdatePermission();
  const { deletePermission, pending: deleting_ } = useDeletePermission();
  const pending = creating || updating || deleting_;
  const [editing, setEditing] = useState<Permission | "new" | null>(null);
  const [deleting, setDeleting] = useState<Permission | null>(null);
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [mode, setMode] = useState<(typeof MODES)[number]>("Single");
  const [object, setObject] = useState("");
  const [actions, setActions] = useState<string[]>([...ACTIONS]);
  const names = OBJECT.test(object) ? ACTIONS.filter((a) => actions.includes(a)).map((a) => `${object} ${a}`) : [];

  const open = (target: Permission | "new") => {
    setName(target === "new" ? "" : target.name);
    setFieldError(undefined);
    setMode("Single");
    setObject("");
    setActions([...ACTIONS]);
    setEditing(target);
  };

  /** BE membuat satu permission per permintaan; yang sudah ada dilewati */
  const saveSet = async () => {
    const skipped: string[] = [];
    let created = 0;
    for (const name of names) {
      const result = await createPermission({ name });
      if (result.error) skipped.push(name);
      else created++;
    }

    if (!created) return setFieldError("All of these permissions already exist.");
    toaster.success({ title: `${created} permission(s) created`, description: skipped.length ? `Skipped, already exist: ${skipped.join(", ")}` : undefined });
    setEditing(null);
  };

  const save = async () => {
    if (!editing) return;
    if (editing === "new" && mode === "CRUD set") return saveSet();
    const result = editing === "new" ? await createPermission({ name }) : await updatePermission(editing.id, { name });
    if (result.error) return setFieldError(result.fields.name ?? result.error);

    toaster.success({ title: editing === "new" ? "Permission created" : "Permission updated" });
    setEditing(null);
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deletePermission(deleting.id);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "Permission deleted" });
    setDeleting(null);
  };

  return (
    <>
      <PageMeta title="Permissions" />
      <ListCard
        title="Permissions"
        description="Named “object action”, e.g. users read"
        actions={
          can("permissions create") && (
          <Button size="sm" onClick={() => open("new")}>
            <Plus />
            New permission
          </Button>
          )
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No permissions yet."
        page={pagination}
        onPage={setPage}
      >
        <thead>
          <DataTableHeadRow>
            <Th>Name</Th>
            <Th>Created</Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((item) => (
            <tr key={item.id}>
              <Td className="font-medium text-foreground">{item.name}</Td>
              <Td className="text-muted-foreground">{formatDate(item.created_at)}</Td>
              <Td align="end">
                <RowActions onEdit={can("permissions update") ? () => open(item) : undefined} onDelete={can("permissions delete") ? () => setDeleting(item) : undefined} />
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>
      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New permission" : "Edit permission"} pending={pending} submitLabel={editing === "new" ? (mode === "CRUD set" ? `Create ${names.length} permissions` : "Create permission") : "Save changes"} disabled={editing === "new" && mode === "CRUD set" && names.length === 0} onSubmit={save}>
        {editing === "new" && <Segmented label="Create" options={MODES} value={mode} inPanel onChange={(next) => (setMode(next), setFieldError(undefined))} />}
        {mode === "CRUD set" && editing === "new" ? (
          <>
            <Field label="Object" htmlFor="permission-object" error={fieldError} description="Lowercase letters, numbers, - and _, e.g. invoices">
              <Input id="permission-object" value={object} autoFocus placeholder="invoices" aria-invalid={fieldError ? true : undefined} onChange={(e) => (setObject(e.target.value.trim().toLowerCase()), setFieldError(undefined))} />
            </Field>
            <div className="flex flex-col gap-3">
              <span className="font-medium">Actions</span>
              {ACTIONS.map((action) => (
                <Checkbox key={action} label={action} checked={actions.includes(action)} onCheckedChange={(on) => setActions((list) => (on === true ? [...list, action] : list.filter((x) => x !== action)))} />
              ))}
            </div>
            {names.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-sm text-muted-foreground">Will create</span>
                <div className="flex flex-wrap gap-1.5">
                  {names.map((name) => (
                    <Badge key={name} look="outline">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
        <Field label="Name" htmlFor="permission-name" error={fieldError} description="Lowercase words, e.g. users read">
          <Input id="permission-name" value={name} autoFocus placeholder="users read" aria-invalid={fieldError ? true : undefined} onChange={(e) => setName(e.target.value)} />
        </Field>
          </>
        )}
      </FormSheet>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete permission?"
        description={`“${deleting?.name}” will be removed from every role that has it.`}
        confirmLabel="Delete"
        danger
        pending={pending}
        onConfirm={remove}
      />
    </>
  );
}
