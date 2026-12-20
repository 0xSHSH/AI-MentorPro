import Studio from "@/components/Studio";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const parts = (await params).path ?? [];
  if (
    parts.length &&
    (!["login", "signup", "roadmap", "profile"].includes(parts[0]) ||
      parts.length > (parts[0] === "roadmap" ? 2 : 1))
  )
    notFound();
  return <Studio page={parts[0] || "home"} id={parts[1]} />;
}
