/**
 * Visa Guide AF — AI PDF extraction & bilingual translation (DeepSeek).
 *
 * POST /functions/v1/pdf-extract
 *   Authorization: Bearer <staff Supabase access token>
 *   apikey: <public publishable key>
 *   Body: { "text": "<extracted PDF text>", "kind": "visa|scholarship|job|software|news", "filename": "..." }
 *
 * Security:
 * - DEEPSEEK_API_KEY is a server-side Edge Function secret. It is never sent
 *   to the browser or committed to Git.
 * - Only authenticated staff (app_metadata.role = "admin" or "editor") may call
 *   the function; this prevents anonymous abuse of the AI quota.
 * - The response is normalized to the exact CMS JSON schema expected by the
 *   admin PDF import mapper.
 */

import { SYSTEM_PROMPT } from './prompt.ts';

type JsonRecord = Record<string, unknown>;

const DEEPSEEK_API_KEY = (Deno.env.get('DEEPSEEK_API_KEY') || '').trim();
// Locked to DeepSeek V4.1 Flash 1214 (API model id: deepseek-flash) for every PDF import.
const DEEPSEEK_MODEL = 'deepseek-flash';
const DEEPSEEK_API_URL = (Deno.env.get('DEEPSEEK_API_URL') || 'https://api.deepseek.com/chat/completions').trim();
const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') || '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY') || '').trim();
const SUPABASE_SERVICE_KEY = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
const AUTH_API_KEY = SUPABASE_ANON_KEY || SUPABASE_SERVICE_KEY;
const MAX_INPUT_CHARS = 180000;
const AI_TIMEOUT_MS = 110000;

const CORS_HEADERS: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'apikey, authorization, content-type',
};

const SCALAR_KEYS = [
    'detected_language',
    'category',
    'title_en',
    'title_dari',
    'title_ps',
    'summary_en',
    'summary_dari',
    'summary_ps',
    'content_en',
    'content_dari',
    'content_ps',
    'country',
    'organization',
    'university',
    'location',
    'degree_level',
    'funding_type',
    'employment_type',
    'software_type',
    'eligibility_en',
    'eligibility_dari',
    'requirements_en',
    'requirements_dari',
    'benefits_en',
    'benefits_dari',
    'duration',
    'salary',
    'deadline',
    'application_method_en',
    'application_method_dari',
    'application_url',
    'source_url',
    'download_url',
    'contact_email',
    'contact_information',
    'features_en',
    'features_dari',
    'technical_details_en',
    'technical_details_dari',
    'version',
    'license_type',
    'source_name',
] as const;

const ALLOWED_LANGUAGES = ['en', 'dari', 'fa', 'ps'];
const ALLOWED_CATEGORIES = ['humanitarian_visa', 'scholarship', 'job', 'software', 'news'];
const KIND_TO_CATEGORY: Record<string, string> = {
    visa: 'humanitarian_visa',
    scholarship: 'scholarship',
    job: 'job',
    software: 'software',
    news: 'news',
};

function jsonResponse(body: JsonRecord, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            ...CORS_HEADERS,
        },
    });
}

function configured(): boolean {
    return Boolean(DEEPSEEK_API_KEY);
}

function cleanText(value: unknown, max = 100000): string {
    return String(value == null ? '' : value).replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').trim().slice(0, max);
}

function scalarText(value: unknown, max = 20000): string {
    if (value == null) return '';
    if (typeof value === 'string') return cleanText(value, max);
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return '';
}

async function readJson(request: Request): Promise<JsonRecord | null> {
    const text = await request.text().catch(() => '');
    if (!text) return null;
    try {
        const parsed = JSON.parse(text);
        return parsed && typeof parsed === 'object' ? parsed as JsonRecord : null;
    } catch {
        return null;
    }
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = AI_TIMEOUT_MS): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...init, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Verify the caller's Supabase Auth access token and staff role.
 * Mirrors the RPC model used across the admin panel (admin_me / role checks).
 */
async function verifyStaff(request: Request): Promise<{ ok: boolean; status: number; error?: string }> {
    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) return { ok: false, status: 401, error: 'Authentication required. Please sign in again.' };
    if (!SUPABASE_URL || !AUTH_API_KEY) return { ok: false, status: 503, error: 'Supabase authentication is not configured.' };
    try {
        const response = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/user`, {
            method: 'GET',
            headers: {
                apikey: AUTH_API_KEY,
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            },
        }, 15000);
        if (!response.ok) return { ok: false, status: 401, error: 'Authentication required. Please sign in again.' };
        const user = await response.json().catch(() => null) as JsonRecord | null;
        if (!user) return { ok: false, status: 401, error: 'Authentication required. Please sign in again.' };
        const appMeta = user.app_metadata && typeof user.app_metadata === 'object' ? user.app_metadata as JsonRecord : {};
        const role = String(appMeta.role || '').toLowerCase();
        if (role !== 'admin' && role !== 'editor') {
            return { ok: false, status: 403, error: 'Staff access is required for AI PDF import.' };
        }
        return { ok: true, status: 200 };
    } catch (error) {
        console.error('pdf-extract auth verification failed', error instanceof Error ? error.message : String(error));
        return { ok: false, status: 401, error: 'Authentication could not be verified. Please sign in again.' };
    }
}

function normalizeDocuments(value: unknown): Array<{ en: string; dari: string }> {
    if (!Array.isArray(value)) return [];
    const out: Array<{ en: string; dari: string }> = [];
    for (const item of value) {
        if (typeof item === 'string') {
            const text = scalarText(item, 1000);
            if (text) out.push({ en: text, dari: '' });
            continue;
        }
        if (!item || typeof item !== 'object') continue;
        const obj = item as JsonRecord;
        const en = scalarText(obj.en, 1000);
        const dari = scalarText(obj.dari ?? obj.fa ?? obj.farsi, 1000);
        if (en || dari) out.push({ en, dari });
    }
    return out;
}

function normalizeDeadline(value: unknown): string {
    const raw = scalarText(value, 80);
    if (!raw) return '';
    const match = raw.match(/^\s*(\d{4}-\d{2}-\d{2})/);
    if (!match) return '';
    // Reject impossible calendar dates such as 2027-02-31.
    const date = new Date(`${match[1]}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) return '';
    return match[1];
}

function normalizeResult(raw: JsonRecord, fallbackKind: string): JsonRecord {
    const out: JsonRecord = {};
    for (const key of SCALAR_KEYS) {
        const max = key.endsWith('_en') || key.endsWith('_dari') || key.endsWith('_ps') ? 30000 : 5000;
        out[key] = scalarText(raw[key], max);
    }
    let language = String(out.detected_language || '').toLowerCase();
    if (language === 'pashto' || language === 'pbt' || language === 'pst') language = 'ps';
    if (language === 'persian' || language === 'farsi') language = 'fa';
    out.detected_language = ALLOWED_LANGUAGES.includes(language) ? language : 'en';

    const category = String(out.category || '').toLowerCase();
    if (ALLOWED_CATEGORIES.includes(category)) {
        out.category = category;
    } else {
        out.category = KIND_TO_CATEGORY[String(fallbackKind || '').toLowerCase()] || 'humanitarian_visa';
    }

    out.deadline = normalizeDeadline(raw.deadline);
    out.required_documents = normalizeDocuments(raw.required_documents);

    // Preserve exact key order for stable CMS integration.
    const ordered: JsonRecord = {};
    const keys = [
        'detected_language', 'category', 'title_en', 'title_dari', 'title_ps', 'summary_en',
        'summary_dari', 'summary_ps', 'content_en', 'content_dari', 'content_ps', 'country',
        'organization', 'university', 'location', 'degree_level', 'funding_type', 'employment_type',
        'software_type', 'eligibility_en', 'eligibility_dari', 'requirements_en',
        'requirements_dari', 'required_documents', 'benefits_en', 'benefits_dari', 'duration',
        'salary', 'deadline', 'application_method_en', 'application_method_dari',
        'application_url', 'source_url', 'download_url', 'contact_email', 'contact_information',
        'features_en', 'features_dari', 'technical_details_en', 'technical_details_dari', 'version',
        'license_type', 'source_name',
    ];
    for (const key of keys) ordered[key] = out[key];
    return ordered;
}

function parseModelJson(content: string): JsonRecord {
    let text = String(content || '').trim();
    if (!text) throw new Error('The AI returned an empty response.');
    // Some models wrap JSON in markdown fences even when asked not to.
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    if (first < 0 || last <= first) throw new Error('The AI did not return a JSON object.');
    const parsed = JSON.parse(text.slice(first, last + 1));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('The AI response is not a JSON object.');
    }
    return parsed as JsonRecord;
}

async function handleExtract(request: Request): Promise<Response> {
    const auth = await verifyStaff(request);
    if (!auth.ok) return jsonResponse({ ok: false, status: auth.status, error: auth.error }, auth.status);

    if (!configured()) {
        return jsonResponse({
            ok: false,
            status: 503,
            error: 'AI PDF import is not configured. Set the DEEPSEEK_API_KEY secret in Supabase Edge Functions.',
        }, 503);
    }

    const body = await readJson(request);
    if (!body) return jsonResponse({ ok: false, status: 400, error: 'Invalid JSON body.' }, 400);

    let text = cleanText(body.text, MAX_INPUT_CHARS + 1);
    const originalLength = cleanText(body.text, 10000000).length;
    if (!text) return jsonResponse({ ok: false, status: 400, error: 'The PDF contains no readable text.' }, 400);
    if (originalLength > MAX_INPUT_CHARS) {
        text = text.slice(0, MAX_INPUT_CHARS);
    }
    const kind = cleanText(body.kind, 30).toLowerCase();
    const filename = cleanText(body.filename, 200);
    const truncatedNote = originalLength > MAX_INPUT_CHARS
        ? `\n\n[Note: the document text was truncated to ${MAX_INPUT_CHARS} characters. Extract only from the text provided; never invent missing information.]`
        : '';

    const userPrompt = [
        'Analyze the following document text, detect its language and category, extract the information, and translate it into English, Dari and Pashto (for news articles) as instructed.',
        kind ? `The admin panel is currently in the "${kind}" section, but always trust the actual document content for the detected category.` : '',
        kind === 'news' ? 'For news articles, fill title_en/title_dari/title_ps, summary_en/summary_dari/summary_ps and content_en/content_dari/content_ps with complete English, Dari and Pashto versions, plus source_name and source_url when stated.' : '',
        filename ? `Source file name: ${filename}` : '',
        'Return ONLY the final valid JSON object with the exact schema. Do not include markdown fences, explanations or extra text.',
        '',
        '--- DOCUMENT TEXT START ---',
        text + truncatedNote,
        '--- DOCUMENT TEXT END ---',
    ].filter(Boolean).join('\n');

    let response: Response;
    try {
        response = await fetchWithTimeout(DEEPSEEK_API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                model: DEEPSEEK_MODEL,
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userPrompt },
                ],
                temperature: 0.1,
                max_tokens: 8000,
                response_format: { type: 'json_object' },
                stream: false,
            }),
        });
    } catch (error) {
        const isAbort = error instanceof Error && error.name === 'AbortError';
        console.error('DeepSeek request failed', error instanceof Error ? error.message : String(error));
        return jsonResponse({
            ok: false,
            status: isAbort ? 504 : 502,
            error: isAbort
                ? 'DeepSeek took too long to respond. Try again with a shorter document.'
                : 'Could not reach the DeepSeek API. Check the server connection and try again.',
        }, isAbort ? 504 : 502);
    }

    const payload = await response.json().catch(() => null) as JsonRecord | null;
    if (!response.ok || !payload) {
        const providerError = payload && typeof payload.error === 'object' && payload.error
            ? (payload.error as JsonRecord)
            : null;
        const providerMessage = providerError && typeof providerError.message === 'string'
            ? providerError.message
            : (payload && typeof payload.message === 'string' ? payload.message : '');
        console.error('DeepSeek API error', { status: response.status, message: providerMessage });
        let message = 'DeepSeek could not process this document.';
        if (response.status === 401) message = 'DeepSeek API key is invalid. Update the DEEPSEEK_API_KEY secret.';
        else if (response.status === 402) message = 'DeepSeek account balance is insufficient. Please top up the DeepSeek account.';
        else if (response.status === 429) message = 'DeepSeek rate limit reached. Please wait a moment and try again.';
        else if (response.status === 400 && providerMessage) message = `DeepSeek rejected the request: ${providerMessage}`;
        else if (response.status >= 500) message = 'DeepSeek is temporarily unavailable. Please try again.';
        return jsonResponse({ ok: false, status: response.status >= 500 ? 502 : response.status, error: message }, response.status >= 500 ? 502 : response.status);
    }

    const choices = Array.isArray(payload.choices) ? payload.choices as JsonRecord[] : [];
    const firstChoice = choices[0] && typeof choices[0] === 'object' ? choices[0] as JsonRecord : null;
    const message = firstChoice && firstChoice.message && typeof firstChoice.message === 'object'
        ? firstChoice.message as JsonRecord
        : null;
    const content = message && typeof message.content === 'string' ? message.content : '';
    if (!content.trim()) {
        return jsonResponse({ ok: false, status: 502, error: 'DeepSeek returned an empty response. Please try again.' }, 502);
    }

    let rawResult: JsonRecord;
    try {
        rawResult = parseModelJson(content);
    } catch (error) {
        console.error('DeepSeek JSON parse failed', error instanceof Error ? error.message : String(error));
        return jsonResponse({
            ok: false,
            status: 502,
            error: 'The AI response was not valid JSON. Please try again.',
        }, 502);
    }

    const normalized = normalizeResult(rawResult, kind);
    const usage = payload.usage && typeof payload.usage === 'object' ? payload.usage as JsonRecord : {};
    return jsonResponse({
        ok: true,
        data: normalized,
        model: DEEPSEEK_MODEL,
        usage: {
            prompt_tokens: Number(usage.prompt_tokens) || 0,
            completion_tokens: Number(usage.completion_tokens) || 0,
        },
    });
}

Deno.serve(async (request: Request) => {
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method === 'GET') {
        return jsonResponse({ ok: true, configured: configured(), model: DEEPSEEK_MODEL });
    }
    if (request.method !== 'POST') {
        return jsonResponse({ ok: false, status: 405, error: 'Method not allowed.' }, 405);
    }
    try {
        return await handleExtract(request);
    } catch (error) {
        console.error('pdf-extract unexpected error', error instanceof Error ? error.message : String(error));
        return jsonResponse({ ok: false, status: 500, error: 'Unexpected server error while processing the document.' }, 500);
    }
});
