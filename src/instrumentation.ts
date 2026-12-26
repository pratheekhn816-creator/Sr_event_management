// Server errors go to the Vercel logs and, if configured, to a webhook (Slack, Discord, etc.).
export async function onRequestError(error: unknown, request: { path: string }) {
  const text = `SR Events error on ${request.path.split("?")[0]}: ${error instanceof Error ? error.message : "unknown"}`;
  console.error(text);
  if (process.env.ERROR_WEBHOOK_URL)
    await fetch(process.env.ERROR_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, content: text }) }).catch(() => {});
}
