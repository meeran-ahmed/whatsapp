import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDb();
    const agg = [
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: "$wa_id",
          lastMessage: { $first: "$text" },
          lastStatus: { $first: "$status" },
          lastAt: { $first: "$timestamp" },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          wa_id: "$_id",
          lastMessage: 1,
          lastStatus: 1,
          lastAt: 1,
          count: 1
        }
      },
      { $sort: { lastAt: -1 } }
    ];
    const list = await db.collection("processed_messages").aggregate(agg).toArray();
    return Response.json({ ok: true, conversations: list });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
