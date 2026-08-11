const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotionBlock {
  id: string;
  type: string;
  last_edited_time: string;
  child_page?: { title: string };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const NOTION_API_KEY = Deno.env.get("NOTION_API_KEY");
  const NOTION_PARENT_PAGE_ID = Deno.env.get("NOTION_PARENT_PAGE_ID");

  if (!NOTION_API_KEY || !NOTION_PARENT_PAGE_ID) {
    return new Response(JSON.stringify({ data: [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const res = await fetch(
      `https://api.notion.com/v1/blocks/${NOTION_PARENT_PAGE_ID}/children?page_size=100`,
      {
        headers: {
          Authorization: `Bearer ${NOTION_API_KEY}`,
          "Notion-Version": "2022-06-28",
        },
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("Notion SOPs fetch failed", res.status, errText);
      throw new Error(`Notion API returned ${res.status}`);
    }

    const json = await res.json();
    const blocks: NotionBlock[] = json.results || [];

    const sops = blocks
      .filter((b) => b.type === "child_page")
      .map((b) => ({
        id: b.id,
        title: b.child_page?.title || "Untitled SOP",
        url: `https://www.notion.so/${b.id.replace(/-/g, "")}`,
        last_edited_time: b.last_edited_time,
      }));

    return new Response(JSON.stringify({ data: sops }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("notion-sops error", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: { message } }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
