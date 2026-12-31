import type { NextRequest } from "next/server";
import { suggest } from "@/lib/repo";

export const GET = async (req: NextRequest) => Response.json({ items: await suggest((req.nextUrl.searchParams.get("q") ?? "").slice(0, 100)) });
