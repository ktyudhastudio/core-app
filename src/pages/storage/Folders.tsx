import useCan from "@hooks/useCan";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, Plus } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions from "@components/common/RowActions";
import Button from "@components/ui/Button";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import { DataTableHeadRow, Td, Th } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import useCreateFolder from "@services/storage/folder/hooks/useCreateFolder";
import useDeleteFolder from "@services/storage/folder/hooks/useDeleteFolder";
import useGetFolders from "@services/storage/folder/hooks/useGetFolders";
import useRenameFolder from "@services/storage/folder/hooks/useRenameFolder";

export default function FoldersPage() {
  const can = useCan();
  const { data, loading, error } = useGetFolders("");
  const { createFolder, pending: creating } = useCreateFolder();
  const { renameFolder, pending: renaming } = useRenameFolder();
  const { deleteFolder, pending: removing } = useDeleteFolder();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [fieldError, setFieldError] = useState<string>();

  const open = (target: string | "new") => {
    setName(target === "new" ? "" : target);
    setFieldError(undefined);
    setEditing(target);
  };

  const save = async () => {
    if (!editing) return;
    const result = editing === "new" ? await createFolder({ name }) : await renameFolder(editing, { name });
    if (result.error) return setFieldError(result.fields.name ?? result.error);

    toaster.success({ title: editing === "new" ? "Folder created" : "Folder renamed" });
    setEditing(null);
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deleteFolder(deleting);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "Folder deleted" });
    setDeleting(null);
  };

  return (
    <>
      <PageMeta title="Folders" />
      <ListCard
        title="Folders"
        description="Top-level folders in storage"
        actions={
          can("storage-folders create") && (
          <Button size="sm" onClick={() => open("new")}>
            <Plus />
            New folder
          </Button>
          )
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No folders yet."
      >
        <thead>
          <DataTableHeadRow>
            <Th>Name</Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((folder) => (
            <tr key={folder}>
              <Td className="font-medium text-foreground">{folder}</Td>
              <Td align="end">
                <RowActions onEdit={can("storage-folders rename") ? () => open(folder) : undefined} onDelete={can("storage-folders delete") ? () => setDeleting(folder) : undefined}>
                  <Link to={`/storage/files?folder=${encodeURIComponent(folder)}`} aria-label="Open folder" title="Open folder" className="flex size-8 items-center justify-center rounded-item text-muted-foreground hover:bg-accent hover:text-foreground [&>svg]:size-4">
                    <FolderOpen />
                  </Link>
                </RowActions>
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>
      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "New folder" : "Rename folder"} description={editing === "new" ? undefined : "Its files move with it."} submitLabel={editing === "new" ? "Create folder" : "Rename folder"} pending={creating || renaming} onSubmit={save}>
        <Field label="Name" htmlFor="folder-name" error={fieldError}>
          <Input id="folder-name" value={name} autoFocus placeholder="invoices" aria-invalid={fieldError ? true : undefined} onChange={(e) => setName(e.target.value)} />
        </Field>
      </FormSheet>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete folder?"
        description={`“${deleting}” and the files inside it will be removed.`}
        confirmLabel="Delete"
        danger
        pending={removing}
        onConfirm={remove}
      />
    </>
  );
}
