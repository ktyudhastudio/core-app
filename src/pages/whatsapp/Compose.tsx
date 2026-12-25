import { useState } from "react";
import PageMeta from "@components/common/PageMeta";
import Box, { BOX_PANEL, PANEL } from "@components/ui/Box";
import Segmented from "@components/ui/Segmented";
import { cn } from "@helpers/cn";
import Recipient from "@modules/whatsapp/Recipient";
import { ContactForm, GroupInviteForm, LocationForm, PollForm } from "@modules/whatsapp/compose/SendForms";
import MediaPage from "./Media";
import MessagesPage from "./Messages";

const TABS = ["Text", "Media", "Poll", "Location", "Contact card", "Group invite"] as const;
type Tab = (typeof TABS)[number];

export default function ComposePage() {
  const [tab, setTab] = useState<Tab>("Text");
  const [to, setTo] = useState("");

  const Extra = { Poll: PollForm, Location: LocationForm, "Contact card": ContactForm, "Group invite": GroupInviteForm }[tab as "Poll"];

  return (
    <>
      <PageMeta title="Compose" />
      <div className="mx-auto mb-3 flex max-w-2xl overflow-x-auto">
        <Segmented label="Message type" options={TABS} value={tab} onChange={(next) => (setTab(next), setTo(""))} className="min-w-max" />
      </div>
      {tab === "Text" && <MessagesPage />}
      {tab === "Media" && <MediaPage />}
      {tab !== "Text" && tab !== "Media" && (
        <Box className={cn("mx-auto flex max-w-2xl flex-col gap-2 p-2 pt-2", BOX_PANEL)}>
          <div className="flex min-h-8 items-center px-3">
            <h1 className="font-medium text-foreground">Send {tab.toLowerCase()}</h1>
          </div>
          <div className={cn("flex flex-col gap-5 p-5", PANEL)}>
            <Recipient key={tab} id="compose-to" onChange={setTo} />
            <Extra key={tab} to={to} />
          </div>
        </Box>
      )}
    </>
  );
}
