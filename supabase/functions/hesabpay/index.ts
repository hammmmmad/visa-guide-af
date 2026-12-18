/**
 * HesabPay hosted checkout integration — official API v1.
 *
 * Official docs used:
 *   POST /api/v1/payment/create-session
 *   GET  /api/v1/hesab/get/transaction-detail/{transaction_id}
 *   POST /api/v1/hesab/webhooks/verify-signature
 *
 * Security rules:
 * - HESABPAY_API_KEY is server-side only (Supabase Edge Function secret).
 * - Amounts are always read from the database application, never from browser input.
 * - Browser redirects are never treated as payment proof.
 * - Applications are marked paid only after a verified webhook (or verified
 *   transaction lookup when HESABPAY_MERCHANT_ACCOUNT is configured).
 *
 * Routes:
 *   POST /functions/v1/hesabpay/create    create hosted checkout session
 *   POST /functions/v1/hesabpay/verify    check payment state (reference + phone)
 *   POST /functions/v1/hesabpay/webhook   HesabPay payment_success/payment_failure webhook
 *   GET  /functions/v1/hesabpay/status    non-secret configuration status
 */

type JsonRecord = Record<string, unknown>;

const API_KEY = (Deno.env.get('HESABPAY_API_KEY') || '').trim();
const API_ENV = (Deno.env.get('HESABPAY_ENV') || 'sandbox').trim().toLowerCase();
const SITE_URL = (Deno.env.get('VGAF_SITE_URL') || 'https://visaguide.abrdns.com').trim().replace(/\/+$/, '');
const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') || '').trim().replace(/\/+$/, '');
const SERVICE_KEY = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
const MERCHANT_ACCOUNT = (Deno.env.get('HESABPAY_MERCHANT_ACCOUNT') || '').trim();
const API_BASE = API_ENV === 'production' ? 'https://api.hesab.com' : 'https://api-sandbox.hesab.com';
const WEBHOOK_URL = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/hesabpay/webhook` : '/functions/v1/hesabpay/webhook';

const CORS_HEADERS: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'apikey, authorization, content-type',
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

function missingEnv(): string[] {
    const missing: string[] = [];
    if (!API_KEY) missing.push('HESABPAY_API_KEY');
    if (!SUPABASE_URL) missing.push('SUPABASE_URL');
    if (!SERVICE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
    if (!['sandbox', 'production'].includes(API_ENV)) missing.push('HESABPAY_ENV (must be sandbox or production)');
    return missing;
}

function configured(): boolean {
    return missingEnv().length === 0;
}

function cleanText(value: unknown, max = 500): string {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
}

function digits(value: unknown): string {
    return String(value == null ? '' : value).replace(/\D/g, '');
}

function pickTitle(value: unknown, lang: string): string {
    if (value && typeof value === 'object') {
        const obj = value as JsonRecord;
        const order = [lang, 'fa', 'en', 'ps'];
        for (const key of order) {
            const v = obj[key];
            if (typeof v === 'string' && v.trim()) return cleanText(v, 500);
        }
        for (const key of Object.keys(obj)) {
            if (typeof obj[key] === 'string' && (obj[key] as string).trim()) return cleanText(obj[key], 500);
        }
    }
    return cleanText(value, 500);
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 15000): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...init, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

async function readJson(response: Response): Promise<JsonRecord | null> {
    const text = await response.text().catch(() => '');
    if (!text) return null;
    try {
        const parsed = JSON.parse(text);
        return parsed && typeof parsed === 'object' ? parsed as JsonRecord : null;
    } catch {
        return null;
    }
}

async function providerRequest(method: string, path: string, body?: JsonRecord): Promise<{ ok: boolean; status: number; data: JsonRecord | null; error: string }> {
    if (!configured()) {
        return { ok: false, status: 503, data: null, error: 'HesabPay integration is not configured.' };
    }
    try {
        const response = await fetchWithTimeout(API_BASE + path, {
            method,
            headers: {
                Authorization: `API-KEY ${API_KEY}`,
                Accept: 'application/json',
                ...(body ? { 'Content-Type': 'application/json' } : {}),
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
        const data = await readJson(response);
        if (!response.ok) {
            const message = cleanText((data && (data.message || data.detail || data.error)) || `HesabPay request failed (${response.status}).`, 300);
            return { ok: false, status: response.status, data, error: message };
        }
        return { ok: true, status: response.status, data, error: '' };
    } catch (error) {
        const aborted = error && (error as { name?: string }).name === 'AbortError';
        return { ok: false, status: aborted ? 504 : 502, data: null, error: aborted ? 'HesabPay request timed out.' : 'Could not reach HesabPay.' };
    }
}

async function supabaseRequest(path: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; data: unknown; error: string }> {
    try {
        const response = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/${path}`, {
            ...init,
            headers: {
                apikey: SERVICE_KEY,
                Authorization: `Bearer ${SERVICE_KEY}`,
                Accept: 'application/json',
                ...(init.body ? { 'Content-Type': 'application/json' } : {}),
                ...(init.headers || {}),
            },
        }, 15000);
        const data = await readJson(response);
        if (!response.ok) {
            return { ok: false, status: response.status, data, error: cleanText((data && (data.message || data.error || data.hint)) || `Database request failed (${response.status}).`, 300) };
        }
        return { ok: true, status: response.status, data, error: '' };
    } catch (error) {
        return { ok: false, status: 502, data: null, error: cleanText((error as Error)?.message || 'Database request failed.', 300) };
    }
}

async function rpc(name: string, args: JsonRecord): Promise<{ ok: boolean; status: number; data: JsonRecord | null; error: string }> {
    const res = await supabaseRequest(`rpc/${name}`, { method: 'POST', body: JSON.stringify(args || {}) });
    return { ok: res.ok, status: res.status, data: (res.data && typeof res.data === 'object' ? res.data as JsonRecord : null), error: res.error };
}

async function findApplicationByReference(reference: string): Promise<{ app: JsonRecord | null; error: string }> {
    const res = await supabaseRequest(`applications?reference=eq.${encodeURIComponent(reference)}&select=*`);
    if (!res.ok) return { app: null, error: res.error };
    const rows = Array.isArray(res.data) ? res.data : [];
    return { app: rows.length ? rows[0] as JsonRecord : null, error: '' };
}

async function handleStatus(): Promise<Response> {
    return jsonResponse({
        ok: true,
        configured: configured(),
        integration: 'hesabpay-hosted-checkout',
        environment: API_ENV,
        api_base_url: API_BASE,
        site_url: SITE_URL,
        webhook_url: WEBHOOK_URL,
        webhook_events: ['payment_success', 'payment_failure'],
        merchant_account_configured: Boolean(MERCHANT_ACCOUNT),
        manual_payment_available: Boolean(SUPABASE_URL && SERVICE_KEY),
        missing_env: missingEnv(),
    });
}

async function handleCreate(request: Request): Promise<Response> {
    if (!configured()) {
        return jsonResponse({ ok: false, status: 503, error: 'HesabPay integration is not configured. Set HESABPAY_API_KEY in Supabase Edge Function secrets.', integration_ready: false, missing_env: missingEnv() }, 503);
    }
    const body = await readJson(request).catch(() => null);
    if (!body) return jsonResponse({ ok: false, status: 400, error: 'Invalid JSON body.' }, 400);

    const appId = Number(body.application_id);
    const reference = cleanText(body.reference, 60).toUpperCase();
    const phone = digits(body.phone);
    if (!Number.isInteger(appId) || appId <= 0 || reference.length < 4 || phone.length < 4) {
        return jsonResponse({ ok: false, status: 422, error: 'Application reference and phone are required.' }, 422);
    }

    const { app, error: lookupError } = await findApplicationByReference(reference);
    if (lookupError) return jsonResponse({ ok: false, status: 502, error: lookupError }, 502);
    if (!app || Number(app.id) !== appId || digits(app.phone) !== phone) {
        return jsonResponse({ ok: false, status: 404, error: 'Application not found.' }, 404);
    }
    if (app.payment_status === 'paid') {
        return jsonResponse({ ok: false, status: 409, error: 'This application is already paid.', payment_status: 'paid' }, 409);
    }
    const total = Number(app.total_amount);
    if (!Number.isFinite(total) || total <= 0) {
        return jsonResponse({ ok: false, status: 400, error: 'This application does not have a payable amount.' }, 400);
    }

    const itemsRes = await supabaseRequest(`application_items?application_id=eq.${appId}&select=id,title,quantity,unit_price,line_total,service_type&order=id.asc`);
    if (!itemsRes.ok) return jsonResponse({ ok: false, status: 502, error: itemsRes.error }, 502);
    const rows = Array.isArray(itemsRes.data) ? itemsRes.data as JsonRecord[] : [];
    const lang = cleanText(app.language, 5) || 'fa';
    let items: JsonRecord[] = [];
    let itemsSum = 0;
    if (rows.length > 0 && rows.length <= 20) {
        for (const row of rows) {
            const price = Number(row.line_total);
            if (!Number.isFinite(price) || price <= 0) { items = []; break; }
            const id = cleanText(row.id, 50) || `item-${items.length + 1}`;
            const name = pickTitle(row.title, lang) || `Visa Guide AF service (${cleanText(row.service_type, 30) || 'service'})`;
            items.push({ id: id.slice(0, 50), name: name.slice(0, 500), price: Math.round(price * 100) / 100 });
            itemsSum += price;
        }
    }
    if (!items.length || Math.abs(itemsSum - total) > 0.009) {
        items = [{ id: cleanText(app.reference, 50), name: `Visa Guide AF application ${cleanText(app.reference, 50)}`, price: Math.round(total * 100) / 100 }];
    }

    const payload: JsonRecord = {
        user_id: cleanText(app.reference, 50),
        items,
        redirect_success_url: `${SITE_URL}/payment-result.html?status=success&ref=${encodeURIComponent(cleanText(app.reference, 60))}`,
        redirect_failure_url: `${SITE_URL}/payment-result.html?status=failure&ref=${encodeURIComponent(cleanText(app.reference, 60))}`,
    };
    if (cleanText(app.email, 120)) payload.email = cleanText(app.email, 120);

    const session = await providerRequest('POST', '/api/v1/payment/create-session', payload);
    if (!session.ok) {
        console.error('HesabPay create-session failed', { status: session.status, error: session.error });
        if (session.status === 503) {
            return jsonResponse({ ok: false, status: 503, error: session.error }, 503);
        }
        return jsonResponse({ ok: false, status: 502, error: session.error || 'Could not create HesabPay payment session.' }, 502);
    }
    const data = session.data || {};
    const url = cleanText(data.url, 2000);
    const sessionId = cleanText(data.session_id, 120);
    if (data.success !== true || !sessionId || !/^https?:\/\//i.test(url)) {
        console.error('HesabPay create-session unexpected response', { success: data.success, session_id: Boolean(sessionId), has_url: Boolean(url) });
        return jsonResponse({ ok: false, status: 502, error: 'HesabPay did not return a valid checkout session.' }, 502);
    }

    const attached = await rpc('hesabpay_attach_session', {
        p_application_id: appId,
        p_session_id: sessionId,
        p_checkout_url: url,
        p_expires_at: cleanText(data.expires_at, 80),
        p_provider_payload: {
            session_id: sessionId,
            user_id: cleanText(data.user_id, 50),
            expires_at: cleanText(data.expires_at, 80),
            environment: API_ENV,
            status_code: data.status_code ?? null,
            message: cleanText(data.message, 200),
        },
    });
    if (!attached.ok) return jsonResponse({ ok: false, status: 502, error: attached.error || 'Could not save payment session.' }, 502);
    const result = attached.data || {};
    if (result.ok !== true) {
        const reason = cleanText(result.error, 60);
        if (reason === 'already_paid') return jsonResponse({ ok: false, status: 409, error: 'This application is already paid.' }, 409);
        if (reason === 'no_payable_amount') return jsonResponse({ ok: false, status: 400, error: 'This application does not have a payable amount.' }, 400);
        return jsonResponse({ ok: false, status: 404, error: 'Application could not be attached to the payment session.' }, 404);
    }

    return jsonResponse({
        ok: true,
        session_id: sessionId,
        checkout_url: url,
        expires_at: cleanText(data.expires_at, 80),
        environment: API_ENV,
        application: result.application,
    });
}

async function handleVerify(request: Request): Promise<Response> {
    const body = await readJson(request).catch(() => null);
    if (!body) return jsonResponse({ ok: false, status: 400, error: 'Invalid JSON body.' }, 400);
    const reference = cleanText(body.reference, 60).toUpperCase();
    const phone = digits(body.phone);
    if (reference.length < 4 || phone.length < 4) {
        return jsonResponse({ ok: false, status: 422, error: 'Application reference and phone are required.' }, 422);
    }
    const { app, error: lookupError } = await findApplicationByReference(reference);
    if (lookupError) return jsonResponse({ ok: false, status: 502, error: lookupError }, 502);
    if (!app || digits(app.phone) !== phone) {
        return jsonResponse({ ok: false, status: 404, error: 'Application not found.' }, 404);
    }

    const baseResponse = (): JsonRecord => ({
        ok: true,
        reference: cleanText(app.reference, 60),
        paid: app.payment_status === 'paid',
        payment_status: cleanText(app.payment_status, 30),
        application_status: cleanText(app.status, 30),
        transaction_id: cleanText(app.payment_reference, 120),
        total_amount: app.total_amount,
        currency: cleanText(app.currency, 8) || 'AFN',
    });
    if (app.payment_status === 'paid') return jsonResponse(baseResponse());

    const txRes = await supabaseRequest(`payment_transactions?application_id=eq.${Number(app.id)}&provider=eq.hesabpay&select=*&order=created_at.desc&limit=1`);
    if (!txRes.ok) return jsonResponse({ ok: false, status: 502, error: txRes.error }, 502);
    const txRows = Array.isArray(txRes.data) ? txRes.data as JsonRecord[] : [];
    const tx = txRows.length ? txRows[0] : null;
    const base = baseResponse();
    if (tx) {
        base.failure_reason = cleanText(tx.failure_reason, 120);
        base.session_id = cleanText(tx.session_id, 120);
    }

    // Conservative reconciliation fallback: only when the receiving account is
    // explicitly configured and every field matches the local application.
    if (configured() && tx && cleanText(tx.provider_reference, 120) && MERCHANT_ACCOUNT) {
        const txId = cleanText(tx.provider_reference, 120);
        const lookup = await providerRequest('GET', `/api/v1/hesab/get/transaction-detail/${encodeURIComponent(txId)}`);
        if (lookup.ok && lookup.data && lookup.data.success === true) {
            const detail = lookup.data.data && typeof lookup.data.data === 'object' ? lookup.data.data as JsonRecord : null;
            if (detail) {
                const returnedId = cleanText(detail.hesab_transaction_id, 120);
                const returnedAmount = Number(detail.amount);
                const returnedAccount = digits(detail.to_account_number);
                const expectedAmount = Number(app.total_amount);
                const statusOk = Number(detail.status) === 1;
                const accountOk = returnedAccount !== '' && returnedAccount === digits(MERCHANT_ACCOUNT);
                const amountOk = Number.isFinite(returnedAmount) && Math.abs(returnedAmount - expectedAmount) <= 0.009;
                if (statusOk && accountOk && amountOk && returnedId === txId) {
                    const applied = await rpc('hesabpay_process_success', {
                        p_user_id: cleanText(app.reference, 60),
                        p_transaction_id: txId,
                        p_amount: returnedAmount,
                        p_payload: { source: 'check_transaction', transaction_id: txId, amount: returnedAmount, status: detail.status, to_account_number: returnedAccount, transaction_date: detail.transaction_date ?? null },
                    });
                    if (applied.ok && applied.data && applied.data.ok === true) {
                        const refreshed = await findApplicationByReference(reference);
                        const fresh = refreshed.app || app;
                        return jsonResponse({
                            ok: true,
                            reference: cleanText(fresh.reference, 60),
                            paid: fresh.payment_status === 'paid',
                            payment_status: cleanText(fresh.payment_status, 30),
                            application_status: cleanText(fresh.status, 30),
                            transaction_id: cleanText(fresh.payment_reference, 120) || txId,
                            total_amount: fresh.total_amount,
                            currency: cleanText(fresh.currency, 8) || 'AFN',
                            reconciled_by: 'check_transaction',
                        });
                    }
                }
            }
        }
    }

    return jsonResponse(base);
}

function sanitizeWebhookPayload(body: JsonRecord): JsonRecord {
    const copy: JsonRecord = { ...body };
    delete copy.signature;
    delete copy.timestamp;
    return copy;
}

async function handleWebhook(request: Request): Promise<Response> {
    // Always return HTTP 200 for accepted events; non-200 triggers provider retries.
    const body = await readJson(request).catch(() => null);
    if (!body) return jsonResponse({ success: false, error: 'Invalid JSON body.' }, 400);
    const signature = cleanText(body.signature, 500);
    const timestamp = cleanText(body.timestamp, 100);
    if (!signature || !timestamp) return jsonResponse({ success: false, error: 'Missing signature or timestamp.' }, 401);
    if (!configured()) return jsonResponse({ success: false, error: 'HesabPay integration is not configured.' }, 503);

    const verification = await providerRequest('POST', '/api/v1/hesab/webhooks/verify-signature', { signature, timestamp });
    if (!verification.ok || !verification.data || verification.data.success !== true) {
        console.error('HesabPay webhook signature verification failed', { status: verification.status, error: verification.error });
        return jsonResponse({ success: false, error: 'Webhook signature verification failed.' }, 401);
    }

    // Portal reachability test: signed, but contains no payment information.
    if (body.type === 'webhook.validation' || body.test === true) {
        return jsonResponse({ success: true });
    }

    const payload = sanitizeWebhookPayload(body);

    if (body.success === true) {
        const userId = cleanText(body.user_id, 60);
        const transactionId = cleanText(body.transaction_id, 160);
        const amount = Number(body.amount);
        if (!userId || !transactionId || !Number.isFinite(amount)) {
            console.error('HesabPay success webhook missing required fields', { has_user_id: Boolean(userId), has_transaction_id: Boolean(transactionId), has_amount: Number.isFinite(amount) });
            return jsonResponse({ success: true, ignored: 'invalid_payload' });
        }
        const applied = await rpc('hesabpay_process_success', {
            p_user_id: userId,
            p_transaction_id: transactionId,
            p_amount: amount,
            p_payload: payload,
        });
        if (!applied.ok) {
            console.error('HesabPay success webhook database error', { status: applied.status, error: applied.error });
            return jsonResponse({ success: false, error: 'Temporary processing error.' }, 500);
        }
        const result = applied.data || {};
        if (result.ok === true) {
            return jsonResponse({ success: true, processed: true, already_processed: result.already_processed === true });
        }
        console.error('HesabPay success webhook rejected', { error: result.error, expected: result.expected, received: result.received });
        return jsonResponse({ success: true, ignored: cleanText(result.error, 80) || 'rejected' });
    }

    if (body.success === false || body.status === 'failed') {
        const userId = cleanText(body.user_id, 60);
        const failure = await rpc('hesabpay_process_failure', { p_user_id: userId, p_payload: payload });
        if (!failure.ok) {
            console.error('HesabPay failure webhook database error', { status: failure.status, error: failure.error });
            return jsonResponse({ success: false, error: 'Temporary processing error.' }, 500);
        }
        return jsonResponse({ success: true, processed: true, ignored: Boolean(failure.data && failure.data.ignored) });
    }

    return jsonResponse({ success: true, ignored: 'unhandled_event' });
}

function dataUrlBytes(input: unknown, declaredMime: unknown): { bytes: Uint8Array; mime: string; ext: string } | { error: string } {
    let raw = typeof input === 'string' ? input.trim() : '';
    if (!raw) return { error: 'empty' };
    let mime = cleanText(declaredMime, 40).toLowerCase();
    const dataMatch = raw.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
    if (dataMatch) {
        mime = dataMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataMatch[1].toLowerCase();
        raw = dataMatch[2];
    }
    const allowed: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    if (!allowed[mime]) return { error: 'unsupported_type' };
    let binary: string;
    try { binary = atob(raw); } catch { return { error: 'invalid_base64' }; }
    if (binary.length < 20) return { error: 'empty' };
    if (binary.length > 5 * 1024 * 1024) return { error: 'too_large' };
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return { bytes, mime, ext: allowed[mime] };
}

async function uploadProof(bytes: Uint8Array, mime: string, ext: string): Promise<{ ok: boolean; path: string; error: string }> {
    const filename = `proof-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    try {
        const response = await fetchWithTimeout(`${SUPABASE_URL}/storage/v1/object/payment-proofs/${encodeURIComponent(filename)}`, {
            method: 'POST',
            headers: {
                apikey: SERVICE_KEY,
                Authorization: `Bearer ${SERVICE_KEY}`,
                'Content-Type': mime,
                'x-upsert': 'false',
            },
            body: bytes,
        }, 20000);
        if (!response.ok) {
            const payload = await readJson(response);
            return { ok: false, path: '', error: cleanText((payload && (payload.message || payload.error)) || `Storage upload failed (${response.status}).`, 250) };
        }
        return { ok: true, path: filename, error: '' };
    } catch (error) {
        return { ok: false, path: '', error: cleanText((error as Error)?.message || 'Storage upload failed.', 250) };
    }
}

async function handleManualPayment(request: Request): Promise<Response> {
    if (!SUPABASE_URL || !SERVICE_KEY) {
        return jsonResponse({ ok: false, status: 503, error: 'Payment backend is not configured.' }, 503);
    }
    const body = await readJson(request).catch(() => null);
    if (!body) return jsonResponse({ ok: false, status: 400, error: 'Invalid JSON body.' }, 400);

    const reference = cleanText(body.reference, 60).toUpperCase();
    const phone = digits(body.phone);
    const method = cleanText(body.method, 40);
    const payerName = cleanText(body.payer_name, 120);
    const senderAccount = cleanText(body.sender_account, 80);
    const transactionRef = cleanText(body.transaction_ref, 120);
    const note = cleanText(body.note, 1000);
    if (reference.length < 4 || phone.length < 4) return jsonResponse({ ok: false, status: 422, error: 'Application reference and phone are required.' }, 422);
    if (!['afpay_account', 'hesabpay_number', 'atoma_account'].includes(method)) return jsonResponse({ ok: false, status: 422, error: 'Select a valid payment method.' }, 422);
    if (payerName.length < 2) return jsonResponse({ ok: false, status: 422, error: 'Payer name is required.' }, 422);
    if (senderAccount.length < 3) return jsonResponse({ ok: false, status: 422, error: 'Sender account or wallet number is required.' }, 422);
    if (transactionRef.length < 3) return jsonResponse({ ok: false, status: 422, error: 'Transaction or reference number is required.' }, 422);

    const { app, error: lookupError } = await findApplicationByReference(reference);
    if (lookupError) return jsonResponse({ ok: false, status: 502, error: lookupError }, 502);
    if (!app || digits(app.phone) !== phone) return jsonResponse({ ok: false, status: 404, error: 'Application not found.' }, 404);
    if (app.payment_status === 'paid') return jsonResponse({ ok: false, status: 409, error: 'This application is already paid.' }, 409);
    const total = Number(app.total_amount);
    if (!Number.isFinite(total) || total <= 0) return jsonResponse({ ok: false, status: 400, error: 'This application does not have a payable amount.' }, 400);

    let proofPath = '';
    if (body.proof_base64) {
        const parsed = dataUrlBytes(body.proof_base64, body.proof_mime);
        if ('error' in parsed) {
            const map: Record<string, string> = {
                empty: 'The receipt image is empty.',
                unsupported_type: 'Receipt image must be JPG, PNG or WebP.',
                invalid_base64: 'The receipt image could not be read.',
                too_large: 'Receipt image is too large. Maximum size is 5 MB.',
            };
            return jsonResponse({ ok: false, status: 422, error: map[parsed.error] || 'Invalid receipt image.' }, 422);
        }
        const uploaded = await uploadProof(parsed.bytes, parsed.mime, parsed.ext);
        if (!uploaded.ok) {
            console.error('HesabPay manual proof upload failed', uploaded.error);
            return jsonResponse({ ok: false, status: 502, error: 'Could not upload the receipt image.' }, 502);
        }
        proofPath = uploaded.path;
    }

    const applied = await rpc('hesabpay_submit_manual_payment', {
        p_application_id: Number(app.id),
        p_user_id: reference,
        p_method: method,
        p_payer_name: payerName,
        p_sender_account: senderAccount,
        p_transaction_ref: transactionRef,
        p_note: note,
        p_proof_path: proofPath,
    });
    if (!applied.ok) return jsonResponse({ ok: false, status: 502, error: applied.error || 'Could not save payment details.' }, 502);
    const result = applied.data || {};
    if (result.ok !== true) {
        const reason = cleanText(result.error, 60);
        if (reason === 'already_paid') return jsonResponse({ ok: false, status: 409, error: 'This application is already paid.' }, 409);
        if (reason === 'not_found') return jsonResponse({ ok: false, status: 404, error: 'Application not found.' }, 404);
        if (reason === 'no_payable_amount') return jsonResponse({ ok: false, status: 400, error: 'This application does not have a payable amount.' }, 400);
        return jsonResponse({ ok: false, status: 422, error: 'Please check the payment details and try again.' }, 422);
    }
    return jsonResponse({
        ok: true,
        transaction_id: result.transaction_id,
        reference: result.reference,
        status: 'pending',
        payment_status: 'pending',
        amount: result.amount,
        currency: result.currency,
        proof_uploaded: Boolean(proofPath),
    });
}

Deno.serve(async (request: Request): Promise<Response> => {
    if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);
    const action = url.pathname.split('/').filter(Boolean).pop() || '';

    try {
        if (request.method === 'GET' && action === 'status') return await handleStatus();
        if (request.method === 'POST' && action === 'create') return await handleCreate(request);
        if (request.method === 'POST' && action === 'verify') return await handleVerify(request);
        if (request.method === 'POST' && action === 'manual-payment') return await handleManualPayment(request);
        if (request.method === 'POST' && (action === 'webhook' || action === 'callback')) return await handleWebhook(request);
        if (action === '') return await handleStatus();
        return jsonResponse({ ok: false, status: 404, error: 'API endpoint not found.' }, 404);
    } catch (error) {
        console.error('HesabPay function error', (error as Error)?.message || error);
        return jsonResponse({ ok: false, status: 500, error: 'Unexpected server error.' }, 500);
    }
});
