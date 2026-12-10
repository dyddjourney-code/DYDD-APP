import { redirect } from "next/navigation";

type GearPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/** Legacy bookmarks now lead to the existing notebook, without touching saved writing. */
export default async function GearPage({ searchParams }: GearPageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (Array.isArray(value)) value.forEach((entry) => query.append(key, entry));
    else if (value !== undefined) query.set(key, value);
  }
  query.set("scene", "fieldnotes");
  redirect(`/base-camp?${query.toString()}`);
}
