import { getDb } from "@/lib/db";

export async function POST(req) {
  try {
    const payload = await req.json();
    const arr = Array.isArray(payload) ? payload : [payload];

    const db = await getDb();
    let upserted = 0, matched = 0, modified = 0;

    for (const m of arr) {
      const filter = m.id ? { id: m.id } : m.meta_msg_id ? { meta_msg_id: m.meta_msg_id } : null;
      if (!filter) continue;

      const res = await db.collection("processed_messages").updateOne(
        filter,
        {
          $setOnInsert: {
            wa_id: m.wa_id,
            id: m.id,
            meta_msg_id: m.meta_msg_id,
            direction: m.direction,
            type: m.type,
            created_at: m.created_at ? new Date(m.created_at) : new Date()
          },
          $set: {
            text: m.text,
            status: m.status,
            timestamp: m.timestamp ? new Date(m.timestamp) : new Date()
          }
        },
        { upsert: true }
      );

      matched += res.matchedCount;
      modified += res.modifiedCount;
      if (res.upsertedCount) upserted += res.upsertedCount;
    }

    return Response.json({ ok: true, upserted, matched, modified });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
