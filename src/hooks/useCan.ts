import useGlobalStore from "@store/useStore";

/** Pemeriksa izin pengguna; super-admin lolos semua. Sebelum profil termuat atau bila BE belum mengirim izin, dianggap boleh agar tampilan tidak kosong. */
export default function useCan() {
  const me = useGlobalStore((state) => state.me);

  return (permission?: string) => {
    if (!permission || !me || me.is_super_admin || !me.permissions) return true;

    return me.permissions.includes(permission);
  };
}
