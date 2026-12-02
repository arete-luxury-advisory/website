/**
 * Arete Luxury Advisory: contact form handler.
 *
 * Cloudflare runs this code only for addresses that start with /api/ (see
 * "run_worker_first" in wrangler.jsonc). Every page of the website is served
 * straight from public/ without it.
 *
 * What it does with an inquiry from public/contact.html:
 *   1. Checks the fields (all required, with length limits).
 *   2. Checks the Cloudflare Turnstile token with Cloudflare, so automated
 *      spam is refused.
 *   3. Sends the inquiry to a Google Apps Script web app owned by Arete's
 *      Google Workspace account, which emails it to Mark. A Gmail filter
 *      stars and labels those emails; there is no spreadsheet.
 *   4. Sends the visitor to /thank-you, or to /inquiry-not-sent if anything
 *      failed.
 *
 * Settings (Cloudflare dashboard > Workers & Pages > arete-website >
 * Settings > Variables and Secrets, all of type "Secret"; never in this
 * repository):
 *   TURNSTILE_SECRET_KEY   Turnstile secret key for the contact widget
 *   CONTACT_WEBHOOK_URL    the Apps Script web app address (ends in /exec)
 *   CONTACT_WEBHOOK_TOKEN  a long random password shared with the Apps Script
 *
 * For a local test copy (npm run dev), put test values in a file named
 * .dev.vars (Git ignores it). See README.md.
 *
 * Nothing here logs what a visitor typed: logs show only the outcome and a
 * short reason.
 */

const SENT_PAGE = "/thank-you";
const NOT_SENT_PAGE = "/inquiry-not-sent";
const CONTACT_PAGE = "/contact";

// Must match the name attributes in public/contact.html.
const FIELDS = {
  name: { max: 120 },
  title: { max: 120 },
  organization: { max: 160 },
  email: { max: 254 },
  interest: { max: 80 },
  message: { max: 4000, multiline: true },
};

const MAX_BODY_BYTES = 64 * 1024;
const TURNSTILE_ACTION = "contact";
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Cloudflare's published Turnstile test secrets, for trying the form on this
// computer (npm run dev). They pass tokens without a real check and report
// "example.com" with no action, so the hostname and action checks are skipped
// for them, and they are refused anywhere but a local address: on the live site
// a test secret would mean spam protection was silently off.
const TEST_SECRETS = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

const EMAIL_PATTERN = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method === "POST") {
        const outcome = await handleInquiry(request, env, url);
        return Response.redirect(new URL(outcome, url.origin).toString(), 303);
      }
      if (request.method === "GET" || request.method === "HEAD") {
        return Response.redirect(new URL(CONTACT_PAGE, url.origin).toString(), 303);
      }
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD, POST" },
      });
    }

    // Any other /api/ address: let the site answer (its 404 page).
    return env.ASSETS.fetch(request);
  },
};

/**
 * Returns the path to send the visitor to: SENT_PAGE or NOT_SENT_PAGE.
 */
async function handleInquiry(request, env, url) {
  try {
    if (!env.TURNSTILE_SECRET_KEY || !env.CONTACT_WEBHOOK_URL || !env.CONTACT_WEBHOOK_TOKEN) {
      return fail("not-configured");
    }
    if (TEST_SECRETS.has(env.TURNSTILE_SECRET_KEY) && !LOCAL_HOSTS.has(url.hostname)) {
      return fail("test-secret-on-live-site");
    }

    // Accept only form posts from this site's own pages.
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return fail("foreign-origin");
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (
      !contentType.startsWith("application/x-www-form-urlencoded") &&
      !contentType.startsWith("multipart/form-data")
    ) {
      return fail("bad-content-type");
    }

    const declaredLength = Number(request.headers.get("Content-Length") || "0");
    if (declaredLength > MAX_BODY_BYTES) {
      return fail("too-large");
    }

    // Reads at most MAX_BODY_BYTES, even when no Content-Length was sent.
    const form = await readCappedForm(request, contentType);
    if (!form) {
      return fail("too-large");
    }

    const inquiry = {};
    for (const [field, rule] of Object.entries(FIELDS)) {
      const value = clean(form.get(field), rule.multiline);
      if (!value || value.length > rule.max) {
        return fail(`invalid-${field}`);
      }
      inquiry[field] = value;
    }
    if (!EMAIL_PATTERN.test(inquiry.email)) {
      return fail("invalid-email");
    }

    const token = form.get("cf-turnstile-response");
    if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
      return fail("missing-turnstile-token");
    }

    // One id per Turnstile token. A double click or a resend of the same form
    // reuses the token, so Turnstile accepts the retry (same idempotency key)
    // and the Apps Script recognizes the id (for 6 hours) and does not email
    // it twice.
    const submissionId = await sha256Hex(token);

    const check = await verifyTurnstile(token, submissionId, request, env, url);
    if (!check.ok) {
      return fail(`turnstile-${check.reason}`);
    }

    const delivered = await deliver(inquiry, submissionId, env, url);
    if (!delivered.ok) {
      return fail(`delivery-${delivered.reason}`);
    }

    const outcome = delivered.duplicate ? "sent-duplicate" : "sent";
    console.log(JSON.stringify({ event: "inquiry", outcome }));
    return SENT_PAGE;
  } catch (error) {
    return fail(`exception-${error && error.name ? error.name : "unknown"}`);
  }
}

function fail(reason) {
  console.log(JSON.stringify({ event: "inquiry", outcome: "not-sent", reason }));
  return NOT_SENT_PAGE;
}

/**
 * Trims a form value and removes control characters. Single-line fields also
 * have runs of whitespace (including line breaks) collapsed to one space.
 */
function clean(value, multiline) {
  if (typeof value !== "string") {
    return "";
  }
  let text = value.normalize("NFC").replace(/\r\n?/g, "\n");
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (multiline) {
    text = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  } else {
    text = text.replace(/\s+/g, " ");
  }
  return text.trim();
}

/**
 * Reads a form body of at most MAX_BODY_BYTES. Returns null if it is larger.
 */
async function readCappedForm(request, contentType) {
  if (!request.body) {
    return new FormData();
  }
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new Response(bytes, { headers: { "Content-Type": contentType } }).formData();
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Turns a hex digest into a well-formed UUID (version 4 layout), the format
 * Turnstile expects for idempotency_key.
 */
function uuidFromHex(hex) {
  const variant = (8 | (parseInt(hex[16], 16) & 3)).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

async function verifyTurnstile(token, submissionId, request, env, url) {
  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET_KEY,
    response: token,
    idempotency_key: uuidFromHex(submissionId),
  });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) {
    body.set("remoteip", ip);
  }

  let result;
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return { ok: false, reason: `http-${response.status}` };
    }
    result = await response.json();
  } catch (error) {
    return { ok: false, reason: "unreachable" };
  }

  if (!result || result.success !== true) {
    const codes = Array.isArray(result && result["error-codes"]) ? result["error-codes"].join("+") : "unknown";
    return { ok: false, reason: `rejected-${codes}` };
  }

  if (!TEST_SECRETS.has(env.TURNSTILE_SECRET_KEY)) {
    if (result.action !== TURNSTILE_ACTION) {
      return { ok: false, reason: "wrong-action" };
    }
    if (result.hostname !== url.hostname) {
      return { ok: false, reason: "wrong-hostname" };
    }
  }

  return { ok: true };
}

/**
 * Sends the inquiry to the Google Apps Script web app. The script checks the
 * shared token and emails Mark, then answers {"ok": true}, with
 * "duplicate": true if it already sent this id. If the email could not be
 * sent it answers {"ok": false, "error": "mail-failed"}.
 */
async function deliver(inquiry, submissionId, env, url) {
  const payload = {
    token: env.CONTACT_WEBHOOK_TOKEN,
    id: submissionId,
    receivedAt: new Date().toISOString(),
    site: url.hostname,
    ...inquiry,
  };

  let response;
  try {
    // Apps Script answers a POST with a redirect to the result; fetch follows it.
    response = await fetch(env.CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
    });
  } catch (error) {
    return { ok: false, reason: "unreachable" };
  }

  if (!response.ok) {
    return { ok: false, reason: `http-${response.status}` };
  }

  let answer;
  try {
    answer = await response.json();
  } catch (error) {
    return { ok: false, reason: "not-json" };
  }

  if (!answer || answer.ok !== true) {
    // The script's own reason, such as "unauthorized" (the shared tokens
    // differ) or "exception". Short codes only, never visitor data.
    const why = String((answer && answer.error) || "unknown").replace(/[^a-z-]/g, "").slice(0, 30);
    return { ok: false, reason: `refused-${why || "unknown"}` };
  }
  return { ok: true, duplicate: answer.duplicate === true };
}
