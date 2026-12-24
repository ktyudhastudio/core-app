import { useTheme } from "@context/ThemeContext";
import { cn } from "@helpers/cn";
import accent from "@assets/frame/accent.svg";
import noise from "@assets/frame/noise.png";

/** Latar penuh layar: warna frame + tekstur noise + aksen cahaya */
export default function FrameBackdrop() {
  const { skin } = useTheme();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-frame">
      {skin !== "enigma" && <div className="absolute inset-0 dark:hidden" style={{ backgroundImage: `url(${noise})` }} />}
      <div
        className={cn("absolute inset-0 bg-contain blur-2xl dark:hidden", skin === "enigma" ? "opacity-25" : "opacity-60")}
        style={{ backgroundImage: `url(${accent})` }}
      />
    </div>
  );
}
