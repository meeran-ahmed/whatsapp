import { getDb } from "@/lib/db";

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const { status } = await req.json();
    if (!id || !status) return Response.json({ ok: false, error: "id and status required" }, { status: 400 });

    const db = await getDb();
    const res = await db.collection("processed_messages").updateOne({ id }, { $set: { status } });
    return Response.json({ ok: true, matched: res.matchedCount, modified: res.modifiedCount });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
