"use server";

import { revalidatePath } from "next/cache";
import { approve, decline, storeReady } from "@/lib/applications";

// Server actions can be called directly, so each one checks for itself.
// Replace this with a signed-in reviewer check when Supabase Auth is connected.
function guard() {
  if (!storeReady()) throw new Error("Not available");
}

export async function approveApplication(id: string) {
  guard();
  await approve(String(id));
  revalidatePath("/", "layout");
}

export async function declineApplication(id: string, reason: string) {
  guard();
  const text = String(reason).trim().slice(0, 1000);
  if (!text) throw new Error("A reason is required");
  await decline(String(id), text);
  revalidatePath("/", "layout");
}
