import type { Metadata } from "next";
import { AssistantCapabilities } from "@/components/assistant/assistant-capabilities";
import { AssistantHeader } from "@/components/assistant/assistant-header";
import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";

export const metadata: Metadata = {
  title: "AI Assistant | KrishiHaat",
  description:
    "Ask the KrishiHaat Harvest Assistant about crops, harvest batches, and pre-orders — answers use current listings from the platform.",
};

export default function AssistantPage() {
  return (
    <>
      <AssistantHeader />
      <AssistantWorkspace>
        <AssistantCapabilities />
      </AssistantWorkspace>
    </>
  );
}
