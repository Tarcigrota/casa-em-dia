import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Casa em Dia" },
      { name: "description", content: "Organização da casa para dois moradores." },
      { property: "og:title", content: "Casa em Dia" },
      { property: "og:description", content: "Organização da casa para dois moradores." },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    throw redirect({ to: data.user ? "/painel" : "/auth" });
  },
});
