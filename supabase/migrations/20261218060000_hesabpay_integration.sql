-- ============================================================================
-- HesabPay hosted checkout integration (official API v1)
--   * payment session columns + idempotent webhook processing
--   * service-role-only RPCs used by the hesabpay Edge Function
--   * public settings expose the admin-enabled flag
-- ============================================================================

alter table public.payment_transactions add column if not exists session_id text not null default '';
alter table public.payment_transactions add column if not exists checkout_url text not null default '';
alter table public.payment_transactions add column if not exists failure_reason text not null default '';
alter table public.payment_transactions add column if not exists paid_at timestamptz;

create unique index if not exists payment_transactions_hesabpay_reference_uidx
    on public.payment_transactions (provider, provider_reference)
    where provider = 'hesabpay' and provider_reference <> '';

create index if not exists payment_transactions_session_idx
    on public.payment_transactions (session_id)
    where session_id <> '';

-- Public settings: respect the admin-enabled flag (never expose secrets).
create or replace function public.public_settings()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
    website jsonb;
    pay jsonb;
begin
    website := public.vgaf_settings_json('website', jsonb_build_object(
        'site_name', jsonb_build_object('en', 'VISA GUIDE AF', 'fa', 'ویزا گاید اف', 'ps', 'ویزا ګایډ اف'),
        'whatsapp_number', '0792665622',
        'whatsapp_link', 'https://wa.me/93792665622',
        'contact_email', 'visa.guide.af.123@gmail.com',
        'contact_phone', '0792665622',
        'default_currency', 'AFN',
        'default_language', 'fa',
        'fees', jsonb_build_object('visa_individual', 2000, 'visa_family', 2500, 'scholarship', 3000, 'job', 1500)
    ));
    pay := public.vgaf_settings_json('hesabpay', jsonb_build_object(
        'provider_label', 'HesabPay',
        'enabled', false,
        'currency', 'AFN',
        'integration_ready', false
    ));
    return jsonb_build_object(
        'website', website,
        'hesabpay', jsonb_build_object(
            'provider_label', coalesce(pay ->> 'provider_label', 'HesabPay'),
            'enabled', coalesce((pay ->> 'enabled')::boolean, false),
            'currency', coalesce(pay ->> 'currency', 'AFN'),
            'integration_ready', coalesce((pay ->> 'integration_ready')::boolean, false),
            'notes', coalesce(pay ->> 'notes', '')
        )
    );
end $$;

-- Attach a provider checkout session to a pending application.
create or replace function public.hesabpay_attach_session(
    p_application_id bigint,
    p_session_id text,
    p_checkout_url text,
    p_expires_at text default '',
    p_provider_payload jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
    a public.applications%rowtype;
    tx public.payment_transactions%rowtype;
    v_session text := btrim(coalesce(p_session_id, ''));
    v_url text := btrim(coalesce(p_checkout_url, ''));
begin
    if v_session = '' or v_url = '' or v_url !~* '^https?://' then
        return jsonb_build_object('ok', false, 'error', 'invalid_session');
    end if;
    select * into a from public.applications where id = p_application_id for update;
    if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
    if a.payment_status = 'paid' then return jsonb_build_object('ok', false, 'error', 'already_paid'); end if;
    if a.total_amount is null or a.total_amount <= 0 then return jsonb_build_object('ok', false, 'error', 'no_payable_amount'); end if;

    insert into public.payment_transactions (
        application_id, provider, amount, currency, status, provider_reference,
        provider_payload, session_id, checkout_url, failure_reason, updated_at
    ) values (
        a.id, 'hesabpay', a.total_amount, a.currency, 'pending', '',
        coalesce(p_provider_payload, '{}'::jsonb) || jsonb_build_object('expires_at', coalesce(p_expires_at, '')),
        v_session, v_url, '', now()
    ) returning * into tx;

    update public.applications
    set payment_status = 'pending',
        status = case when status in ('new', 'pending') then 'pending_payment' else status end,
        updated_at = now()
    where id = a.id;

    return jsonb_build_object(
        'ok', true,
        'transaction', jsonb_build_object(
            'id', tx.id, 'session_id', tx.session_id, 'checkout_url', tx.checkout_url,
            'amount', tx.amount, 'currency', tx.currency
        ),
        'application', jsonb_build_object(
            'id', a.id, 'reference', a.reference, 'total_amount', a.total_amount, 'currency', a.currency,
            'payment_status', 'pending'
        )
    );
end $$;

-- Called only after the Edge Function has verified the webhook signature.
create or replace function public.hesabpay_process_success(
    p_user_id text,
    p_transaction_id text,
    p_amount numeric,
    p_payload jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
    a public.applications%rowtype;
    tx public.payment_transactions%rowtype;
    v_ref text := upper(btrim(coalesce(p_user_id, '')));
    v_txid text := btrim(coalesce(p_transaction_id, ''));
begin
    if v_ref = '' or v_txid = '' or p_amount is null then
        return jsonb_build_object('ok', false, 'error', 'invalid_payload');
    end if;
    select * into a from public.applications where upper(reference) = v_ref for update;
    if not found then return jsonb_build_object('ok', false, 'error', 'unknown_order'); end if;

    select * into tx from public.payment_transactions
    where provider = 'hesabpay' and provider_reference = v_txid
    limit 1 for update;
    if found then
        if tx.application_id = a.id and tx.status = 'paid' then
            return jsonb_build_object('ok', true, 'already_processed', true, 'application_id', a.id, 'reference', a.reference, 'transaction_id', v_txid);
        end if;
        if tx.application_id <> a.id then
            return jsonb_build_object('ok', false, 'error', 'transaction_belongs_to_other_order');
        end if;
    end if;

    if a.payment_status = 'paid' then
        return jsonb_build_object('ok', true, 'already_processed', true, 'already_paid', true, 'application_id', a.id, 'reference', a.reference, 'transaction_id', a.payment_reference);
    end if;
    if abs(a.total_amount - p_amount) > 0.009 then
        return jsonb_build_object('ok', false, 'error', 'amount_mismatch', 'expected', a.total_amount, 'received', p_amount);
    end if;

    if tx.id is not null then
        update public.payment_transactions
        set status = 'paid', provider_payload = coalesce(p_payload, '{}'::jsonb), paid_at = now(), failure_reason = '', updated_at = now()
        where id = tx.id;
    else
        select * into tx from public.payment_transactions
        where application_id = a.id and provider = 'hesabpay' and status = 'pending'
        order by created_at desc, id desc limit 1 for update;
        if found then
            update public.payment_transactions
            set status = 'paid', provider_reference = v_txid, provider_payload = coalesce(p_payload, '{}'::jsonb),
                paid_at = now(), failure_reason = '', updated_at = now()
            where id = tx.id;
        else
            insert into public.payment_transactions (
                application_id, provider, amount, currency, status, provider_reference, provider_payload, paid_at, updated_at
            ) values (
                a.id, 'hesabpay', a.total_amount, a.currency, 'paid', v_txid, coalesce(p_payload, '{}'::jsonb), now(), now()
            );
        end if;
    end if;

    update public.applications
    set payment_status = 'paid',
        payment_reference = v_txid,
        status = case when status in ('new', 'pending', 'pending_payment') then 'paid' else status end,
        updated_at = now()
    where id = a.id;

    return jsonb_build_object('ok', true, 'already_processed', false, 'application_id', a.id, 'reference', a.reference, 'transaction_id', v_txid);
end $$;

create or replace function public.hesabpay_process_failure(
    p_user_id text,
    p_payload jsonb default '{}'::jsonb
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
    a public.applications%rowtype;
    tx public.payment_transactions%rowtype;
    v_payload jsonb := coalesce(p_payload, '{}'::jsonb);
    v_ref text := upper(btrim(coalesce(p_user_id, '')));
    v_session text := btrim(coalesce(v_payload ->> 'session_id', ''));
    v_txid text := btrim(coalesce(v_payload ->> 'transaction_id', ''));
    v_reason text := left(coalesce(nullif(v_payload ->> 'reason', ''), nullif(v_payload ->> 'status', ''), 'failed'), 200);
begin
    if v_ref <> '' then
        select * into a from public.applications where upper(reference) = v_ref for update;
    end if;
    if not found and v_session <> '' then
        select a2.* into a
        from public.applications a2
        join public.payment_transactions t on t.application_id = a2.id
        where t.provider = 'hesabpay' and t.session_id = v_session
        order by t.created_at desc limit 1
        for update of a2;
    end if;
    if not found then return jsonb_build_object('ok', false, 'error', 'unknown_order'); end if;
    if a.payment_status = 'paid' then
        return jsonb_build_object('ok', true, 'ignored', true, 'already_paid', true, 'application_id', a.id, 'reference', a.reference);
    end if;

    select * into tx from public.payment_transactions
    where application_id = a.id and provider = 'hesabpay'
      and (v_session = '' or session_id = v_session)
    order by created_at desc, id desc limit 1 for update;
    if found then
        update public.payment_transactions
        set status = 'failed',
            failure_reason = v_reason,
            provider_payload = v_payload,
            provider_reference = case when v_txid <> '' and provider_reference = '' then v_txid else provider_reference end,
            updated_at = now()
        where id = tx.id;
    end if;

    update public.applications
    set payment_status = 'failed', updated_at = now()
    where id = a.id and payment_status <> 'paid';
    return jsonb_build_object('ok', true, 'ignored', false, 'application_id', a.id, 'reference', a.reference);
end $$;

-- Admin payments list with session/reference audit fields.
create or replace function public.admin_list_payments()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_tx jsonb;
    v_stats jsonb;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', t.id,
        'application_id', t.application_id,
        'reference', a.reference,
        'full_name', a.full_name,
        'provider', t.provider,
        'amount', t.amount,
        'currency', t.currency,
        'status', t.status,
        'provider_reference', t.provider_reference,
        'provider_payload', t.provider_payload,
        'session_id', t.session_id,
        'checkout_url', t.checkout_url,
        'failure_reason', t.failure_reason,
        'paid_at', public.vgaf_iso_ts(t.paid_at),
        'created_at', public.vgaf_iso_ts(t.created_at),
        'updated_at', public.vgaf_iso_ts(t.updated_at)
    ) order by t.created_at desc, t.id desc), '[]'::jsonb)
    into v_tx
    from public.payment_transactions t
    left join public.applications a on a.id = t.application_id;
    select jsonb_build_object(
        'payment_pending', (select count(*) from public.applications where payment_status = 'pending'),
        'paid', (select count(*) from public.applications where payment_status = 'paid'),
        'payment_failed', (select count(*) from public.applications where payment_status = 'failed'),
        'payment_refunded', (select count(*) from public.applications where payment_status = 'refunded'),
        'paid_amount', (select coalesce(sum(total_amount), 0) from public.applications where payment_status = 'paid'),
        'pending_amount', (select coalesce(sum(total_amount), 0) from public.applications where payment_status = 'pending')
    ) into v_stats;
    return jsonb_build_object('transactions', v_tx, 'stats', v_stats);
end $$;

-- Settings save: allow enabling HesabPay after backend configuration.
create or replace function public.admin_save_settings(p_key text, p_value jsonb)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_value jsonb := coalesce(p_value, '{}'::jsonb);
    v_filtered jsonb := '{}'::jsonb;
    v_num numeric;
    v_fk text;
    v_fees jsonb := '{}'::jsonb;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;
    if p_key not in ('website', 'hesabpay') then return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid setting key.'); end if;
    if jsonb_typeof(v_value) <> 'object' then return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid settings payload.'); end if;
    if p_key = 'website' then
        if v_value ? 'site_name' then
            if not public.vgaf_i18n_nonempty(v_value -> 'site_name') or not public.vgaf_i18n_within(v_value -> 'site_name', 120) then
                return jsonb_build_object('ok', false, 'status', 422, 'error', 'Site name is required.', 'details', jsonb_build_object('site_name', 'Site name is required.'));
            end if;
            v_filtered := v_filtered || jsonb_build_object('site_name', v_value -> 'site_name');
        end if;
        if v_value ? 'whatsapp_number' then v_filtered := v_filtered || jsonb_build_object('whatsapp_number', left(public.vgaf_clean_text(v_value ->> 'whatsapp_number', false), 40)); end if;
        if v_value ? 'whatsapp_link' then
            if coalesce(btrim(v_value ->> 'whatsapp_link'), '') <> '' and not public.vgaf_is_valid_http_url(v_value ->> 'whatsapp_link') then
                return jsonb_build_object('ok', false, 'status', 422, 'error', 'WhatsApp link must be a valid URL.', 'details', jsonb_build_object('whatsapp_link', 'Invalid URL.'));
            end if;
            v_filtered := v_filtered || jsonb_build_object('whatsapp_link', public.vgaf_clean_text(v_value ->> 'whatsapp_link', false));
        end if;
        if v_value ? 'whatsapp_message_template' then
            v_filtered := v_filtered || jsonb_build_object('whatsapp_message_template', left(public.vgaf_clean_text(v_value ->> 'whatsapp_message_template', true), 1000));
        end if;
        if v_value ? 'payment_url' then
            if coalesce(btrim(v_value ->> 'payment_url'), '') <> '' and not public.vgaf_is_valid_http_url(v_value ->> 'payment_url') then
                return jsonb_build_object('ok', false, 'status', 422, 'error', 'Payment URL must be a valid URL.', 'details', jsonb_build_object('payment_url', 'Invalid URL.'));
            end if;
            v_filtered := v_filtered || jsonb_build_object('payment_url', public.vgaf_clean_text(v_value ->> 'payment_url', false));
        end if;
        if v_value ? 'contact_email' then v_filtered := v_filtered || jsonb_build_object('contact_email', left(public.vgaf_clean_text(v_value ->> 'contact_email', false), 120)); end if;
        if v_value ? 'contact_phone' then v_filtered := v_filtered || jsonb_build_object('contact_phone', left(public.vgaf_clean_text(v_value ->> 'contact_phone', false), 40)); end if;
        if v_value ? 'default_currency' then v_filtered := v_filtered || jsonb_build_object('default_currency', upper(left(public.vgaf_clean_text(v_value ->> 'default_currency', false), 8))); end if;
        if v_value ? 'default_language' and (v_value ->> 'default_language') in ('fa', 'ps', 'en') then v_filtered := v_filtered || jsonb_build_object('default_language', v_value ->> 'default_language'); end if;
        if v_value ? 'fees' and jsonb_typeof(v_value -> 'fees') = 'object' then
            foreach v_fk in array array['visa_individual', 'visa_family', 'scholarship', 'job'] loop
                if v_value -> 'fees' ? v_fk then
                    if jsonb_typeof(v_value -> 'fees' -> v_fk) <> 'number' then
                        return jsonb_build_object('ok', false, 'status', 422, 'error', 'Fee amounts must be numbers.');
                    end if;
                    v_num := (v_value -> 'fees' ->> v_fk)::numeric;
                    if v_num < 0 or v_num > 1000000 then return jsonb_build_object('ok', false, 'status', 422, 'error', 'Fee amount is out of range.'); end if;
                    v_fees := v_fees || jsonb_build_object(v_fk, v_num);
                end if;
            end loop;
            v_filtered := v_filtered || jsonb_build_object('fees', v_fees);
        end if;
    else
        v_filtered := jsonb_build_object(
            'provider_label', left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'provider_label', false), ''), 'HesabPay'), 40),
            'enabled', coalesce((v_value ->> 'enabled')::boolean, false),
            'currency', upper(left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'currency', false), ''), 'AFN'), 8)),
            'environment', case when v_value ->> 'environment' in ('sandbox', 'production') then v_value ->> 'environment' else 'sandbox' end,
            'integration_ready', coalesce((v_value ->> 'integration_ready')::boolean, false),
            'required_env_vars', jsonb_build_array('HESABPAY_API_KEY', 'HESABPAY_ENV', 'HESABPAY_MERCHANT_ACCOUNT'),
            'callback_path_placeholder', '/functions/v1/hesabpay/webhook',
            'site_url', left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'site_url', false), ''), 'https://visaguide.abrdns.com'), 200),
            'notes', left(public.vgaf_clean_text(v_value ->> 'notes', true), 2000)
        );
    end if;
    insert into public.site_settings (key, value, updated_at, updated_by) values (p_key, v_filtered, now(), auth.uid())
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = auth.uid();
    return public.admin_get_settings();
end $$;

-- Update stored HesabPay default metadata.
update public.site_settings
set value = coalesce(value, '{}'::jsonb) || jsonb_build_object(
    'enabled', coalesce((value ->> 'enabled')::boolean, false),
    'environment', coalesce(nullif(value ->> 'environment', ''), 'sandbox'),
    'required_env_vars', jsonb_build_array('HESABPAY_API_KEY', 'HESABPAY_ENV', 'HESABPAY_MERCHANT_ACCOUNT'),
    'callback_path_placeholder', '/functions/v1/hesabpay/webhook',
    'site_url', coalesce(nullif(value ->> 'site_url', ''), 'https://visaguide.abrdns.com')
)
where key = 'hesabpay';

revoke all on function public.hesabpay_attach_session(bigint, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.hesabpay_attach_session(bigint, text, text, text, jsonb) to service_role;
revoke all on function public.hesabpay_process_success(text, text, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.hesabpay_process_success(text, text, numeric, jsonb) to service_role;
revoke all on function public.hesabpay_process_failure(text, jsonb) from public, anon, authenticated;
grant execute on function public.hesabpay_process_failure(text, jsonb) to service_role;
