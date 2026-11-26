"use server";

import { redirect } from "next/navigation";
import { endAdminSession } from "@/lib/auth";

export async function signOut(): Promise<void> {
  await endAdminSession();
  redirect("/");
}
