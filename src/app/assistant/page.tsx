import type { Metadata } from "next";
import { AssistantCapabilities } from "@/components/assistant/assistant-capabilities";
import { AssistantHeader } from "@/components/assistant/assistant-header";
import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";

export const metadata: Metadata = {
  title: "AI Assistant | KrishiHaat",
  description:
    "Preview the KrishiHaat Harvest Assistant — try suggested questions about harvest batches and pre-orders. The AI integration will be connected in a later development stage.",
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
