import fs from "fs";
import path from "path";
import fetch from "node-fetch";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const INPUT_DIR = path.join(process.cwd(), "data", "sample-payloads");

async function postWebhook(messages) {
  const res = await fetch(`${BASE_URL}/api/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messages),
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(`Webhook error: ${data.error || res.statusText}`);
  }
  return data;
}

function transformWebhookPayload(raw) {
  const entries = raw.metaData?.entry || [];
  const out = [];

  for (const e of entries) {
    for (const ch of e.changes || []) {
      const v = ch.value;

      // Handle new, incoming messages
      if (v.messages) {
        const wa_id = v.contacts?.[0]?.wa_id;
        for (const m of v.messages) {
          out.push({
            wa_id,
            id: m.id,
            direction: m.from === wa_id ? "inbound" : "outbound",
            type: m.type,
            text: m.text?.body,
            status: "delivered",
            timestamp: new Date(Number(m.timestamp) * 1000).toISOString(),
            created_at: new Date().toISOString(),
            meta_msg_id: raw._id,
          });
        }
      }

      // Handle statuses (delivery/read updates)
      if (v.statuses) {
        for (const s of v.statuses) {
          out.push({
            id: s.id,
            wa_id: s.recipient_id,
            status: s.status,
            timestamp: new Date(Number(s.timestamp) * 1000).toISOString(),
          });
        }
      }
    }
  }
  return out;
}

async function main() {
  if (!fs.existsSync(INPUT_DIR)) {
    console.error(`Input folder not found: ${INPUT_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(INPUT_DIR).filter(f => f.endsWith(".json"));
  console.log(`Importing ${files.length} files from ${INPUT_DIR}`);

  for (const file of files) {
    const filePath = path.join(INPUT_DIR, file);
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const docs = transformWebhookPayload(raw);

    if (docs.length === 0) {
      console.warn(`${file} -> no messages/statuses found in payload`);
      continue;
    }

    try {
      const res = await postWebhook(docs);
      console.log(`${file} -> ok (upserted=${res.upserted}, matched=${res.matched}, modified=${res.modified})`);
    } catch (err) {
      console.error(`${file} -> FAILED: ${err.message}`);
    }
  }
  console.log("Import complete");
}

main();
