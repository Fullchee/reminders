import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { LinkForm } from "#web/link-form.tsx";
import { addLinkMutation } from "#web/links.ts";

export const Route = createFileRoute("/add")({
  validateSearch: z.object({ keywords: z.array(z.string()).optional().catch(undefined) }),
  component: AddPage,
});

function AddPage() {
  const { keywords = [] } = Route.useSearch();
  const navigate = useNavigate();

  return (
    <div className="mx-auto mt-4 max-w-2xl space-y-4">
      <h2 className="text-xl font-bold">Add a link</h2>
      <LinkForm
        label="Add a link"
        saved={{ title: "", url: "", startTime: "", keywords, notes: "" }}
        isUrlRequired
        mutation={addLinkMutation}
        onSaved={(link) => void navigate({ to: "/link/$linkId", params: { linkId: link.id } })}
      />
    </div>
  );
}
