import { createClient } from "@supabase/supabase-js";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const email = process.argv[2]?.trim();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!email || !url || !serviceRoleKey) {
  console.error("Usage: node scripts/promote-admin.mjs <verified-email>");
  console.error("Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
let page = 1;
let target = null;
while (!target) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw error;
  target = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  if (data.users.length < 1000) break;
  page += 1;
}

if (!target) {
  throw new Error(`No Supabase Auth user found for ${email}. Verify the account first.`);
}

const { error } = await supabase.from("profiles").update({ role: "admin" }).eq("id", target.id);
if (error) throw error;
console.log(`Promoted ${email} to admin.`);
