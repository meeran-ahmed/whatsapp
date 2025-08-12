import { getDb } from "@/lib/db";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const wa_id = searchParams.get("wa_id");
    if (!wa_id) return Response.json({ ok: false, error: "wa_id required" }, { status: 400 });

    const db = await getDb();
    const list = await db.collection("processed_messages")
      .find({ wa_id })
      .sort({ timestamp: 1 })
      .toArray();

    return Response.json({ ok: true, messages: list });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { wa_id, text } = await req.json();
    if (!wa_id || !text) return Response.json({ ok: false, error: "wa_id and text required" }, { status: 400 });

    const db = await getDb();
    const now = new Date();
    const id = `${wa_id}-${now.getTime()}`;

    const doc = {
      wa_id,
      id,
      direction: "outbound",
      type: "text",
      text,
      status: "sent",
      timestamp: now,
      created_at: now
    };

    await db.collection("processed_messages").insertOne(doc);
    return Response.json({ ok: true, message: { id } });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
