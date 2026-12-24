import { useTheme } from "@context/ThemeContext";
import Customize from "./Customize";
import FrameBackdrop from "./FrameBackdrop";
import SideLayout from "./SideLayout";
import TopLayout from "./TopLayout";

export default function DefaultLayout() {
  const { layout } = useTheme();

  return (
    <>
      <FrameBackdrop />
      {layout === "top" ? <TopLayout /> : <SideLayout />}
      <Customize />
    </>
  );
}
