"use server";

export type SubmitState = { ok: boolean; values: Record<string, string | string[]> } | null;

export async function submitForm(_prev: SubmitState, data: FormData): Promise<SubmitState> {
  const values: Record<string, string | string[]> = {};
  for (const key of new Set(data.keys())) {
    if (key.startsWith("$ACTION")) continue;
    const all = data.getAll(key).map(String);
    values[key] = all.length > 1 ? all : all[0];
  }
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true, values };
}
