import useCan from "@hooks/useCan";
import { useState } from "react";
import { Plus, Search, UserCog } from "lucide-react";
import CopyText from "@components/common/CopyText";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions, { IconAction } from "@components/common/RowActions";
import Avatar from "@components/ui/Avatar";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import Checkbox from "@components/ui/Checkbox";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import { DataTableHeadRow, nextSort, Td, Th, type Sort } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import useDebounced from "@hooks/useDebounced";
import { formatDate } from "@helpers/format";
import useGetRoles from "@services/access/role/hooks/useGetRoles";
import useCreateUser from "@services/access/user/hooks/useCreateUser";
import useDeleteUser from "@services/access/user/hooks/useDeleteUser";
import useGetUsers from "@services/access/user/hooks/useGetUsers";
import useSyncUserRoles from "@services/access/user/hooks/useSyncUserRoles";
import useUpdateUser from "@services/access/user/hooks/useUpdateUser";
import type { User } from "@services/access/user/interfaces/user.type";

const EMPTY = { name: "", email: "", whatsapp: "" };

export default function UsersPage() {
  const can = useCan();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "id", dir: -1 });
  const query = useDebounced(search);
  const { data, pagination, loading, error } = useGetUsers({
    page,
    page_limit: 10,
    search: query,
    sort_by: sort.key,
    order: sort.dir === 1 ? "asc" : "desc",
    include: "roles",
  });
  const { createUser, pending: creating } = useCreateUser();
  const { updateUser, pending: updating } = useUpdateUser();
  const { deleteUser, pending: removing } = useDeleteUser();
  const { syncUserRoles, pending: syncing } = useSyncUserRoles();
  const pending = creating || updating || removing || syncing;

  const [editing, setEditing] = useState<User | "new" | null>(null);
  const [assigning, setAssigning] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [roleIds, setRoleIds] = useState<number[]>([]);
  const roles = useGetRoles({ page_limit: 100 }, !!assigning);

  const open = (target: User | "new") => {
    setForm(target === "new" ? EMPTY : { name: target.name, email: target.email, whatsapp: target.whatsapp ?? "" });
    setFields({});
    setEditing(target);
  };

  const save = async () => {
    if (!editing) return;
    const result = editing === "new" ? await createUser(form) : await updateUser(editing.id, form);
    if (result.error) {
      setFields(result.fields);
      if (!Object.keys(result.fields).length) toaster.error({ title: "Couldn't save", description: result.error });

      return;
    }
    toaster.success({ title: editing === "new" ? "User created" : "User updated" });
    setEditing(null);
  };

  const openRoles = (user: User) => {
    setRoleIds(user.roles?.map((r) => r.id) ?? []);
    setAssigning(user);
  };

  const saveRoles = async () => {
    if (!assigning) return;
    const result = await syncUserRoles(assigning.id, roleIds);
    if (result.error) return toaster.error({ title: "Couldn't assign roles", description: result.error });

    toaster.success({ title: "Roles updated" });
    setAssigning(null);
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deleteUser(deleting.id);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "User deleted" });
    setDeleting(null);
  };

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const sortable = { sort, onSort: (key: string) => setSort((s) => nextSort(s, key, 1)) };

  return (
    <>
      <PageMeta title="Users" />
      <ListCard
        title="Users"
        description={pagination ? `${pagination.total} total` : undefined}
        actions={
          can("users create") && (
          <Button size="sm" onClick={() => open("new")}>
            <Plus />
            New user
          </Button>
          )
        }
        toolbar={
          <>
            <div className="relative w-full max-w-64">
              <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
              <Input size="sm" className="ps-9" placeholder="Search name or email" value={search} onChange={(e) => (setSearch(e.target.value), setPage(1))} />
            </div>
          </>
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No users found."
        page={pagination}
        onPage={setPage}
      >
        <thead>
          <DataTableHeadRow>
            <Th sortKey="name" {...sortable}>
              User
            </Th>
            <Th>WhatsApp</Th>
            <Th>Roles</Th>
            <Th sortKey="created_at" {...sortable}>
              Joined
            </Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((user) => (
            <tr key={user.id}>
              <Td>
                <span className="flex items-center gap-3">
                  <Avatar name={user.name} size="sm" className="size-8 rounded-full" />
                  <span className="leading-tight">
                    <span className="block font-medium text-foreground">{user.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{user.email}</span>
                  </span>
                </span>
              </Td>
              <Td className="text-muted-foreground">{user.whatsapp ? <CopyText value={user.whatsapp} label="Number" /> : "–"}</Td>
              <Td>
                <button
                  type="button"
                  title="Assign roles"
                  onClick={() => openRoles(user)}
                  className="flex cursor-pointer flex-wrap items-center gap-1 rounded-item outline-none focus-visible:ring-3 focus-visible:ring-ring"
                >
                  {user.roles?.length ? (
                    user.roles.map((r) => (
                      <Badge key={r.id} look="outline">
                        {r.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-primary hover:underline">Assign role</span>
                  )}
                </button>
              </Td>
              <Td className="text-muted-foreground">{formatDate(user.created_at)}</Td>
              <Td align="end">
                <RowActions onEdit={can("users update") ? () => open(user) : undefined} onDelete={can("users delete") ? () => setDeleting(user) : undefined}>
                  {can("users assign-roles") && <IconAction label="Assign roles" onClick={() => openRoles(user)}>
                    <UserCog />
                  </IconAction>}
                </RowActions>
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>

      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New user" : "Edit user"} submitLabel={editing === "new" ? "Create user" : "Save changes"} pending={pending} onSubmit={save}>
        <Field label="Name" htmlFor="user-name" error={fields.name}>
          <Input id="user-name" value={form.name} autoFocus aria-invalid={fields.name ? true : undefined} onChange={set("name")} />
        </Field>
        <Field label="Email" htmlFor="user-email" error={fields.email}>
          <Input id="user-email" type="email" value={form.email} aria-invalid={fields.email ? true : undefined} onChange={set("email")} />
        </Field>
        <Field label="WhatsApp" htmlFor="user-whatsapp" error={fields.whatsapp}>
          <Input id="user-whatsapp" type="tel" placeholder="6281234567890" value={form.whatsapp} aria-invalid={fields.whatsapp ? true : undefined} onChange={set("whatsapp")} />
        </Field>
      </FormSheet>

      <FormSheet
        open={!!assigning}
        onClose={() => setAssigning(null)}
        title={`Roles for ${assigning?.name ?? ""}`}
        description="Pick at least one role."
        submitLabel="Save roles"
        pending={pending}
        disabled={roleIds.length === 0}
        onSubmit={saveRoles}
      >
        {roles.loading && <p className="text-muted-foreground">Loading...</p>}
        {roles.error && <p className="text-danger">{roles.error}</p>}
        <div className="flex flex-col gap-3">
          {roles.data?.map((role) => (
            <Checkbox
              key={role.id}
              label={role.name}
              checked={roleIds.includes(role.id)}
              onCheckedChange={(on) => setRoleIds((ids) => (on === true ? [...ids, role.id] : ids.filter((x) => x !== role.id)))}
            />
          ))}
        </div>
      </FormSheet>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete user?"
        description={`${deleting?.name} will lose access to CORE.`}
        confirmLabel="Delete"
        danger
        pending={pending}
        onConfirm={remove}
      />
    </>
  );
}
