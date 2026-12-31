import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, QrCode } from "lucide-react";
import PageMeta from "@components/common/PageMeta";
import FormSheet from "@components/common/FormSheet";
import ListCard from "@components/common/ListCard";
import RowActions, { IconAction } from "@components/common/RowActions";
import Badge from "@components/ui/Badge";
import Button from "@components/ui/Button";
import Checkbox from "@components/ui/Checkbox";
import ConfirmDialog from "@components/ui/ConfirmDialog";
import Field from "@components/ui/Field";
import Input from "@components/ui/Input";
import { Td, Th, DataTableHeadRow } from "@components/ui/Table";
import { toaster } from "@components/ui/Toaster";
import useCan from "@hooks/useCan";
import useCreateDevice from "@services/whatsapp/device/hooks/useCreateDevice";
import useDeleteDevice from "@services/whatsapp/device/hooks/useDeleteDevice";
import useGetDevices from "@services/whatsapp/device/hooks/useGetDevices";
import useUpdateDevice from "@services/whatsapp/device/hooks/useUpdateDevice";
import type { Device } from "@services/whatsapp/device/interfaces/device.type";
import useGlobalStore from "@store/useStore";

const EMPTY = { name: "", enabled: true, is_default: false };

export default function DevicesPage() {
  const can = useCan();
  const manage = can("whatsapp-devices manage");
  const navigate = useNavigate();
  const setDeviceId = useGlobalStore((state) => state.setDeviceId);
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error } = useGetDevices({ page, page_limit: 15 });
  const { createDevice, pending: creating } = useCreateDevice();
  const { updateDevice, pending: updating } = useUpdateDevice();
  const { deleteDevice, pending: removing } = useDeleteDevice();
  const [editing, setEditing] = useState<Device | "new" | null>(null);
  const [deleting, setDeleting] = useState<Device | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [fieldError, setFieldError] = useState<string>();

  const open = (target: Device | "new") => {
    setForm(target === "new" ? EMPTY : { name: target.name, enabled: target.enabled, is_default: target.is_default });
    setFieldError(undefined);
    setEditing(target);
  };

  const connect = (device: Device) => {
    setDeviceId(device.id);
    navigate("/whatsapp/status");
  };

  const save = async () => {
    if (!editing) return;
    const result = editing === "new" ? await createDevice({ name: form.name, is_default: form.is_default }) : await updateDevice(editing.id, form);
    if (result.error) return setFieldError(result.fields.name ?? result.error);

    toaster.success({ title: editing === "new" ? "Number added" : "Number updated" });
    setEditing(null);
  };

  const remove = async () => {
    if (!deleting) return;
    const result = await deleteDevice(deleting.id);
    if (result.error) return toaster.error({ title: "Couldn't delete", description: result.error });

    toaster.success({ title: "Number deleted" });
    setDeleting(null);
  };

  return (
    <>
      <PageMeta title="WhatsApp numbers" />
      <ListCard
        title="WhatsApp numbers"
        description="Each number is linked and used separately"
        actions={
          manage && (
            <Button size="sm" onClick={() => open("new")}>
              <Plus />
              Add number
            </Button>
          )
        }
        loading={loading}
        error={error}
        empty={!data?.length}
        emptyText="No numbers yet."
        page={pagination}
        onPage={setPage}
      >
        <thead>
          <DataTableHeadRow>
            <Th>Name</Th>
            <Th>Number</Th>
            <Th>Status</Th>
            <Th align="end">
              <span className="sr-only">Actions</span>
            </Th>
          </DataTableHeadRow>
        </thead>
        <tbody>
          {data?.map((device) => (
            <tr key={device.id}>
              <Td className="font-medium text-foreground">
                <span className="flex items-center gap-2">
                  {device.name}
                  {device.is_default && <Badge look="outline">Default</Badge>}
                </span>
              </Td>
              <Td className="text-muted-foreground">{device.jid?.replace(/[:@].*/, "") ?? "–"}</Td>
              <Td>
                <Badge look="outline" variant={!device.enabled ? "danger" : device.status === "open" ? "success" : "warning"}>
                  {!device.enabled ? "Disabled" : device.status === "open" ? "Connected" : device.status === "connecting" ? "Connecting" : "Disconnected"}
                </Badge>
              </Td>
              <Td align="end">
                <RowActions onEdit={manage ? () => open(device) : undefined} onDelete={manage && !device.is_default ? () => setDeleting(device) : undefined}>
                  <IconAction label="Connection" onClick={() => connect(device)}>
                    <QrCode />
                  </IconAction>
                </RowActions>
              </Td>
            </tr>
          ))}
        </tbody>
      </ListCard>
      <FormSheet open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add number" : "Edit number"} pending={creating || updating} submitLabel={editing === "new" ? "Add number" : "Save changes"} disabled={!form.name.trim()} onSubmit={save}>
        <Field label="Name" htmlFor="device-name" error={fieldError} description="e.g. Customer service">
          <Input id="device-name" value={form.name} autoFocus maxLength={100} aria-invalid={fieldError ? true : undefined} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        {editing !== "new" && <Checkbox label="Enabled" checked={form.enabled} onCheckedChange={(on) => setForm({ ...form, enabled: on === true })} />}
        <Checkbox label="Default number (used for login codes)" checked={form.is_default} disabled={editing !== "new" && editing?.is_default} onCheckedChange={(on) => setForm({ ...form, is_default: on === true })} />
      </FormSheet>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete number?"
        description={`“${deleting?.name}” and its linked session will be removed.`}
        confirmLabel="Delete"
        danger
        pending={removing}
        onConfirm={remove}
      />
    </>
  );
}
