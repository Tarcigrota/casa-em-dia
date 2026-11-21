import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { processarLembretes } from "@/lib/lembretes.server";

export const Route = createFileRoute("/api/public/jobs/lembretes")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const falha = await authenticateCronRequest(request);
        if (falha) return falha;
        const r = await processarLembretes();
        return Response.json(r, { status: r.ok ? 200 : 503 });
      },
    },
  },
});
