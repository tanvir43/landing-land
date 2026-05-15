import { metaGraphApiVersion } from "./graph-version";
import { hashEmailForMeta, hashPhoneForMeta } from "./hash-user-data";

export type MetaCapiStandardEvent = "Lead" | "Purchase";

type UserDataPayload = {
  em?: string[];
  ph?: string[];
  client_ip_address?: string;
  client_user_agent?: string;
  fbp?: string;
  fbc?: string;
};

type CustomDataPayload = {
  currency?: string;
  value?: number;
  content_ids?: string[];
  content_type?: string;
  content_name?: string;
  num_items?: number;
};

export type SendMetaConversionEventInput = {
  pixelId: string;
  accessToken: string;
  eventName: MetaCapiStandardEvent;
  /** Same value as browser `fbq(..., { eventID })` for deduplication. */
  eventId: string;
  eventTimeSec?: number;
  eventSourceUrl?: string;
  actionSource?: "website" | "physical_store" | "phone_call" | "chat" | "email" | "other";
  testEventCode?: string;
  userData: {
    email?: string;
    phone?: string;
    clientIpAddress?: string;
    clientUserAgent?: string;
    fbp?: string;
    fbc?: string;
  };
  customData?: CustomDataPayload;
};

function buildUserData(u: SendMetaConversionEventInput["userData"]): UserDataPayload {
  const em = hashEmailForMeta(u.email);
  const ph = hashPhoneForMeta(u.phone);
  const out: UserDataPayload = {};
  if (em) out.em = [em];
  if (ph) out.ph = [ph];
  if (u.clientIpAddress?.trim()) out.client_ip_address = u.clientIpAddress.trim();
  if (u.clientUserAgent?.trim()) out.client_user_agent = u.clientUserAgent.trim();
  if (u.fbp?.trim()) out.fbp = u.fbp.trim();
  if (u.fbc?.trim()) out.fbc = u.fbc.trim();
  return out;
}

/**
 * Sends one event to Meta Conversions API (`/{pixel-id}/events`).
 * Does not throw on HTTP errors — returns `{ ok, status, bodySnippet }` for logging.
 */
export async function sendMetaConversionEvent(
  input: SendMetaConversionEventInput,
): Promise<{
  ok: boolean;
  status: number;
  detail?: string;
  /** Present when Graph returned JSON (success or error body). */
  graph?: { events_received?: number; messages?: unknown; fbtrace_id?: string };
}> {
  const url = `https://graph.facebook.com/${metaGraphApiVersion()}/${encodeURIComponent(input.pixelId)}/events`;

  const user_data = buildUserData(input.userData);
  const custom_data: CustomDataPayload | undefined =
    input.customData && Object.keys(input.customData).length > 0 ? { ...input.customData } : undefined;

  const event_time = input.eventTimeSec ?? Math.floor(Date.now() / 1000);

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: input.eventName,
        event_time,
        event_id: input.eventId,
        action_source: input.actionSource ?? "website",
        ...(input.eventSourceUrl ? { event_source_url: input.eventSourceUrl } : {}),
        user_data,
        ...(custom_data ? { custom_data } : {}),
      },
    ],
    access_token: input.accessToken,
  };

  if (input.testEventCode?.trim()) {
    payload.test_event_code = input.testEventCode.trim();
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) {
      const snippet = text.length > 400 ? `${text.slice(0, 400)}…` : text;
      let graph: { events_received?: number; messages?: unknown; fbtrace_id?: string } | undefined;
      try {
        const j = JSON.parse(text) as Record<string, unknown>;
        graph = {
          events_received: typeof j.events_received === "number" ? j.events_received : undefined,
          messages: j.messages,
          fbtrace_id: typeof j.fbtrace_id === "string" ? j.fbtrace_id : undefined,
        };
      } catch {
        /* ignore */
      }
      return { ok: false, status: res.status, detail: snippet, graph };
    }
    let graph: { events_received?: number; messages?: unknown; fbtrace_id?: string } | undefined;
    try {
      const j = JSON.parse(text) as Record<string, unknown>;
      graph = {
        events_received: typeof j.events_received === "number" ? j.events_received : undefined,
        messages: j.messages,
        fbtrace_id: typeof j.fbtrace_id === "string" ? j.fbtrace_id : undefined,
      };
      if (graph.events_received === 0) {
        return {
          ok: false,
          status: res.status,
          detail: text.length > 600 ? `${text.slice(0, 600)}…` : text,
          graph,
        };
      }
    } catch {
      /* 200 but non-JSON — treat as ok */
    }
    return { ok: true, status: res.status, graph };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "fetch failed";
    return { ok: false, status: 0, detail: msg };
  }
}
