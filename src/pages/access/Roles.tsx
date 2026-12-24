import useCan from "@hooks/useCan";
import { useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions, { IconAction } from "@components/common/RowActions";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import Skeleton from "@components/ui/Skeleton";
import { Td, Th, DataTableHeadRow } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import PermissionPicker from "@modules/access/PermissionPicker";
import { formatDate } from "@helpers/format";
import useGetPermissions from "@services/access/permission/hooks/useGetPermissions";
import useCreateRole from "@services/access/role/hooks/useCreateRole";
import useDeleteRole from "@services/access/role/hooks/useDeleteRole";
import useGetRoles from "@services/access/role/hooks/useGetRoles";
import useSyncRolePermissions from "@services/access/role/hooks/useSyncRolePermissions";
import useUpdateRole from "@services/access/role/hooks/useUpdateRole";
import type { Role } from "@services/access/role/interfaces/role.type";

export default function RolesPage() {
  const can = useCan();
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error } = useGetRoles({ page, page_limit: 15 });
  const { createRole, pending: creating } = useCreateRole();
  const { updateRole, pending: updating } = useUpdateRole();
  const { deleteRole, pending: removing } = useDeleteRole();
  const { syncRolePermissions, pending: syncing } = useSyncRolePermissions();
  const pending = creating || updating || removing || syncing;
  const [editing, setEditing] = useState<Role | "new" | null>(null);
  const [granting, setGranting] = useState<Role | null>(null);
  const [deleting, setDeleting] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [selected, setSelected] = useState<number[]>([]);
  const all = useGetPermissions({ page_limit: 100 }, !!granting);

  const open = (target: Role | "new") => {
    setName(target === "new" ? "" : target.name);
    setFieldError(undefined);
    setEditing(target);
  };

  const openGrants = (role: Role) => {
    setSelected(role.permissions?.map((p) => p.id) ?? []);
    setGranting(role);
  };

  const save = async () => {
    if (!editing) return;
    const result = editing === "new" ? await createRole({ name }) : await updateRole(editing.id, { name });
    if (result.error) return setFieldError(result.fields.name ?? result.error);

    toaster.success({ title: editing === "new" ? "Role created" : "Role updated" });
    setEditing(null);
  };

  const saveGrants = async () => {
    if (!granting) return;
    const result = await syncRolePermissions(granting.id, selected);
    if (result.error) return toaster.error({ title: "Couldn't save permissions", description: result.error });

    toaster.success({ title: "Permissions updated" });
    setGranting(null);
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deleteRole(deleting.id);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "Role deleted" });
    setDeleting(null);
  };

  return (
    <>
      <PageMeta title="Roles" />
      <ListCard
        title="Roles"
        description="A user can hold many roles"
        actions={
          can("roles create") && (
          <Button size="sm" onClick={() => open("new")}>
            <Plus />
            New role
          </Button>
          )
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No roles yet."
        page={pagination}
        onPage={setPage}
      >
        <thead>
          <DataTableHeadRow>
            <Th>Name</Th>
            <Th>Permissions</Th>
            <Th>Created</Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((role) => (
            <tr key={role.id}>
              <Td className="font-medium text-foreground">{role.name}</Td>
              <Td>
                <Badge variant="primary" look="outline">
                  {role.permissions?.length ?? 0} permissions
                </Badge>
              </Td>
              <Td className="text-muted-foreground">{formatDate(role.created_at)}</Td>
              <Td align="end">
                <RowActions onEdit={can("roles update") ? () => open(role) : undefined} onDelete={can("roles delete") ? () => setDeleting(role) : undefined}>
                  {can("roles manage") && (
                    <IconAction label="Manage permissions" onClick={() => openGrants(role)}>
                      <ShieldCheck />
                    </IconAction>
                  )}
                </RowActions>
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>
      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New role" : "Edit role"} submitLabel={editing === "new" ? "Create role" : "Save changes"} pending={pending} onSubmit={save}>
        <Field label="Name" htmlFor="role-name" error={fieldError} description="Lowercase letters, numbers, - and _">
          <Input id="role-name" value={name} autoFocus placeholder="editor" aria-invalid={fieldError ? true : undefined} onChange={(e) => setName(e.target.value)} />
        </Field>
      </FormSheet>
      <FormSheet
        open={!!granting}
        onClose={() => setGranting(null)}
        title={`Permissions for ${granting?.name ?? ""}`}
        description="A role needs at least one permission."
        submitLabel="Save permissions"
        pending={pending}
        disabled={selected.length === 0}
        onSubmit={saveGrants}
      >
        {all.loading && <div className="flex flex-col gap-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}
        {all.error && <p className="text-danger">{all.error}</p>}
        {all.data && <PermissionPicker permissions={all.data} selected={selected} onChange={setSelected} />}
      </FormSheet>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete role?"
        description={`Users holding “${deleting?.name}” will lose it.`}
        confirmLabel="Delete"
        danger
        pending={pending}
        onConfirm={remove}
      />
    </>
  );
}
