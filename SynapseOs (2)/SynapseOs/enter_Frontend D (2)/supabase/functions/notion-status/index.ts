const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const NOTION_API_KEY = Deno.env.get("NOTION_API_KEY");
  const NOTION_PARENT_PAGE_ID = Deno.env.get("NOTION_PARENT_PAGE_ID");

  if (!NOTION_API_KEY || !NOTION_PARENT_PAGE_ID) {
    return new Response(
      JSON.stringify({
        data: {
          connected: false,
          workspace_name: null,
          reason: "Notion credentials are not configured",
          checked_at: new Date().toISOString(),
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const res = await fetch("https://api.notion.com/v1/users/me", {
      headers: {
        Authorization: `Bearer ${NOTION_API_KEY}`,
        "Notion-Version": "2022-06-28",
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Notion status check failed", res.status, errText);
      return new Response(
        JSON.stringify({
          data: {
            connected: false,
            workspace_name: null,
            reason: `Notion API returned ${res.status}`,
            checked_at: new Date().toISOString(),
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const user = await res.json();

    return new Response(
      JSON.stringify({
        data: {
          connected: true,
          workspace_name: user.bot?.workspace_name || user.name || "Connected Workspace",
          reason: null,
          checked_at: new Date().toISOString(),
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("notion-status error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: { message } }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
