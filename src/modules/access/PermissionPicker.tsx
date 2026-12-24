import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import Checkbox from "@components/ui/Checkbox";
import Input from "@components/ui/Input";
import { cn } from "@helpers/cn";
import type { Permission } from "@services/access/permission/interfaces/permission.type";

interface Props {
  permissions: Permission[];
  selected: number[];
  onChange: (ids: number[]) => void;
}

/** "invoices read" -> objek "invoices", aksi "read" */
const split = (name: string) => {
  const [object, ...rest] = name.split(" ");

  return { object, action: rest.join(" ") || object };
};

/** Pilih permission per objek: cari, pilih semua per grup, dan tombol aksi yang bisa dinyalakan satu-satu */
export default function PermissionPicker({ permissions, selected, onChange }: Props) {
  const [query, setQuery] = useState("");
  const chosen = useMemo(() => new Set(selected), [selected]);

  const groups = useMemo(() => {
    const term = query.trim().toLowerCase();
    const map = new Map<string, Permission[]>();
    for (const permission of permissions) {
      if (term && !permission.name.toLowerCase().includes(term)) continue;
      const { object } = split(permission.name);
      map.set(object, [...(map.get(object) ?? []), permission]);
    }

    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [permissions, query]);

  const set = (ids: number[], on: boolean) => {
    const next = new Set(selected);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    onChange([...next]);
  };

  const visible = groups.flatMap(([, list]) => list.map((p) => p.id));
  const reads = permissions.filter((p) => split(p.name).action === "read").map((p) => p.id);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search permissions" className="ps-9" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">
          <b className="text-foreground">{selected.length}</b> of {permissions.length} selected
        </span>
        <div className="flex flex-wrap gap-3">
          {reads.length > 0 && (
            <button type="button" className="cursor-pointer text-primary hover:underline" onClick={() => onChange(reads)}>
              Read only
            </button>
          )}
          <button type="button" className="cursor-pointer text-primary hover:underline" onClick={() => set(visible, true)}>
            Select all
          </button>
          <button type="button" className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline" onClick={() => onChange([])}>
            Clear
          </button>
        </div>
      </div>

      {groups.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No permission matches “{query}”.</p>}

      <div className="flex flex-col gap-3">
        {groups.map(([object, list]) => {
          const ids = list.map((p) => p.id);
          const count = ids.filter((id) => chosen.has(id)).length;

          return (
            <section key={object} className="rounded-control border border-border p-3">
              <Checkbox
                label={<span className="font-medium capitalize">{object}</span>}
                checked={count === ids.length ? true : count > 0 ? "indeterminate" : false}
                onCheckedChange={(on) => set(ids, on === true)}
              />
              <div className="mt-2.5 flex flex-wrap gap-2 ps-6">
                {list.map((permission) => {
                  const on = chosen.has(permission.id);

                  return (
                    <button
                      key={permission.id}
                      type="button"
                      aria-pressed={on}
                      title={permission.name}
                      onClick={() => set([permission.id], !on)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring",
                        on ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      {on && <Check className="size-3.5" />}
                      {split(permission.name).action}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
