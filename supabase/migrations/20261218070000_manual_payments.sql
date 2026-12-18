-- ============================================================================
-- Direct wallet / bank transfer payment method (no merchant API required)
--   * public accounts + QR details stored in site_settings.hesabpay
--   * payment-proofs storage bucket (private, admin/editor read)
--   * service-role RPC for submitting payment confirmation / receipt
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "payment_proofs_editor_read" on storage.objects;
create policy "payment_proofs_editor_read" on storage.objects
    for select to authenticated
    using (bucket_id = 'payment-proofs' and public.vgaf_is_editor());

-- Public payment settings: respect enabled flag + expose direct transfer details.
create or replace function public.public_settings()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
    website jsonb;
    pay jsonb;
    accounts jsonb;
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
        'integration_ready', false,
        'payment_mode', 'manual_transfer'
    ));
    accounts := coalesce(pay -> 'accounts', '{}'::jsonb);
    return jsonb_build_object(
        'website', website,
        'hesabpay', jsonb_build_object(
            'provider_label', coalesce(pay ->> 'provider_label', 'HesabPay'),
            'enabled', coalesce((pay ->> 'enabled')::boolean, false),
            'currency', coalesce(pay ->> 'currency', 'AFN'),
            'integration_ready', coalesce((pay ->> 'integration_ready')::boolean, false),
            'payment_mode', coalesce(nullif(pay ->> 'payment_mode', ''), 'manual_transfer'),
            'accounts', jsonb_build_object(
                'afpay_account', coalesce(accounts ->> 'afpay_account', ''),
                'hesabpay_number', coalesce(accounts ->> 'hesabpay_number', ''),
                'atoma_account', coalesce(accounts ->> 'atoma_account', ''),
                'qr_image_url', coalesce(accounts ->> 'qr_image_url', '')
            ),
            'instructions', coalesce(pay ->> 'instructions', ''),
            'notes', coalesce(pay ->> 'notes', '')
        )
    );
end $$;

create or replace function public.hesabpay_submit_manual_payment(
    p_application_id bigint,
    p_user_id text,
    p_method text,
    p_payer_name text,
    p_sender_account text,
    p_transaction_ref text,
    p_note text default '',
    p_proof_path text default ''
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
    a public.applications%rowtype;
    tx public.payment_transactions%rowtype;
    v_method text := btrim(coalesce(p_method, ''));
    v_payer text := left(public.vgaf_clean_text(p_payer_name, false), 120);
    v_sender text := left(public.vgaf_clean_text(p_sender_account, false), 80);
    v_ref text := left(public.vgaf_clean_text(p_transaction_ref, false), 120);
    v_note text := left(public.vgaf_clean_text(p_note, true), 1000);
    v_proof text := left(btrim(coalesce(p_proof_path, '')), 300);
    v_payload jsonb;
begin
    select * into a from public.applications where id = p_application_id for update;
    if not found or upper(a.reference) <> upper(btrim(coalesce(p_user_id, ''))) then
        return jsonb_build_object('ok', false, 'error', 'not_found');
    end if;
    if a.payment_status = 'paid' then
        return jsonb_build_object('ok', false, 'error', 'already_paid');
    end if;
    if a.total_amount is null or a.total_amount <= 0 then
        return jsonb_build_object('ok', false, 'error', 'no_payable_amount');
    end if;
    if v_method not in ('afpay_account', 'hesabpay_number', 'atoma_account') then
        return jsonb_build_object('ok', false, 'error', 'invalid_method');
    end if;
    if char_length(v_payer) < 2 then return jsonb_build_object('ok', false, 'error', 'invalid_payer_name'); end if;
    if char_length(v_sender) < 3 then return jsonb_build_object('ok', false, 'error', 'invalid_sender_account'); end if;
    if char_length(v_ref) < 3 then return jsonb_build_object('ok', false, 'error', 'invalid_transaction_ref'); end if;

    v_payload := jsonb_build_object(
        'method', v_method,
        'payer_name', v_payer,
        'sender_account', v_sender,
        'transaction_ref', v_ref,
        'note', v_note,
        'proof_path', v_proof,
        'submitted_at', public.vgaf_iso_ts(now())
    );

    select * into tx from public.payment_transactions
    where application_id = a.id and provider = 'manual_transfer' and status = 'pending'
    order by created_at desc, id desc limit 1 for update;
    if found then
        update public.payment_transactions
        set amount = a.total_amount, currency = a.currency, provider_reference = v_ref,
            provider_payload = v_payload, updated_at = now()
        where id = tx.id;
    else
        insert into public.payment_transactions (
            application_id, provider, amount, currency, status, provider_reference, provider_payload, updated_at
        ) values (
            a.id, 'manual_transfer', a.total_amount, a.currency, 'pending', v_ref, v_payload, now()
        ) returning * into tx;
    end if;

    update public.applications
    set payment_status = 'pending',
        status = case when status in ('new', 'pending') then 'pending_payment' else status end,
        updated_at = now()
    where id = a.id;

    return jsonb_build_object(
        'ok', true, 'transaction_id', tx.id, 'reference', a.reference,
        'status', 'pending', 'payment_status', 'pending',
        'amount', a.total_amount, 'currency', a.currency
    );
end $$;

-- Admin status update: when marking paid manually, mark the pending manual row paid too.
create or replace function public.admin_update_application(
    p_id bigint, p_status text default null, p_payment_status text default null, p_admin_note text default null
) returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb; v_app public.applications%rowtype; v_note text;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;
    select * into v_app from public.applications where id = p_id;
    if not found then return jsonb_build_object('ok', false, 'status', 404, 'error', 'Application not found.'); end if;
    if p_status is not null and p_status <> '' and p_status not in ('new', 'pending', 'pending_payment', 'paid', 'under_review', 'approved', 'rejected', 'completed') then
        return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid application status.');
    end if;
    if p_payment_status is not null and p_payment_status <> '' and p_payment_status not in ('pending', 'paid', 'failed', 'refunded') then
        return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid payment status.');
    end if;
    if p_admin_note is not null then v_note := left(public.vgaf_clean_text(p_admin_note, true), 1500); end if;
    update public.applications
    set status = coalesce(nullif(p_status, ''), status),
        payment_status = coalesce(nullif(p_payment_status, ''), payment_status),
        admin_note = coalesce(v_note, admin_note), updated_at = now()
    where id = p_id;
    if p_payment_status is not null and p_payment_status <> '' and p_payment_status <> v_app.payment_status then
        if p_payment_status = 'paid' then
            update public.payment_transactions
            set status = 'paid', paid_at = now(), updated_at = now()
            where application_id = p_id and provider = 'manual_transfer' and status = 'pending';
        end if;
        insert into public.payment_transactions (application_id, provider, amount, currency, status, provider_reference, provider_payload, paid_at)
        values (p_id, 'manual_admin', v_app.total_amount, v_app.currency, p_payment_status,
            'manual-' || coalesce(auth.uid()::text, 'admin'),
            jsonb_build_object('note', coalesce(v_note, ''), 'previous_status', v_app.payment_status),
            case when p_payment_status = 'paid' then now() else null end);
    end if;
    return jsonb_build_object('application', public.vgaf_application_json(p_id, false));
end $$;

-- Settings save: support manual transfer details + optional API metadata.
create or replace function public.admin_save_settings(p_key text, p_value jsonb)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_value jsonb := coalesce(p_value, '{}'::jsonb);
    v_filtered jsonb := '{}'::jsonb;
    v_num numeric;
    v_fk text;
    v_fees jsonb := '{}'::jsonb;
    v_accounts jsonb := '{}'::jsonb;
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
        if v_value ? 'accounts' and jsonb_typeof(v_value -> 'accounts') = 'object' then
            v_accounts := jsonb_build_object(
                'afpay_account', left(public.vgaf_clean_text(v_value -> 'accounts' ->> 'afpay_account', false), 60),
                'hesabpay_number', left(public.vgaf_clean_text(v_value -> 'accounts' ->> 'hesabpay_number', false), 60),
                'atoma_account', left(public.vgaf_clean_text(v_value -> 'accounts' ->> 'atoma_account', false), 60),
                'qr_image_url', case when public.vgaf_is_valid_http_url(v_value -> 'accounts' ->> 'qr_image_url') then public.vgaf_clean_text(v_value -> 'accounts' ->> 'qr_image_url', false) else left(public.vgaf_clean_text(v_value -> 'accounts' ->> 'qr_image_url', false), 300) end
            );
        end if;
        v_filtered := jsonb_build_object(
            'provider_label', left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'provider_label', false), ''), 'HesabPay'), 40),
            'enabled', case when lower(coalesce(v_value ->> 'enabled', 'false')) in ('true', 't', '1', 'yes') then true else false end,
            'currency', upper(left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'currency', false), ''), 'AFN'), 8)),
            'payment_mode', case when v_value ->> 'payment_mode' = 'api_checkout' then 'api_checkout' else 'manual_transfer' end,
            'environment', case when v_value ->> 'environment' in ('sandbox', 'production') then v_value ->> 'environment' else 'sandbox' end,
            'integration_ready', case when lower(coalesce(v_value ->> 'integration_ready', 'false')) in ('true', 't', '1', 'yes') then true else false end,
            'required_env_vars', jsonb_build_array('HESABPAY_API_KEY', 'HESABPAY_ENV', 'HESABPAY_MERCHANT_ACCOUNT'),
            'callback_path_placeholder', '/functions/v1/hesabpay/webhook',
            'site_url', left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'site_url', false), ''), 'https://visaguide.abrdns.com'), 200),
            'accounts', case when v_accounts = '{}'::jsonb then coalesce((select value -> 'accounts' from public.site_settings where key = 'hesabpay'), '{}'::jsonb) else v_accounts end,
            'instructions', left(public.vgaf_clean_text(v_value ->> 'instructions', true), 1000),
            'notes', left(public.vgaf_clean_text(v_value ->> 'notes', true), 2000)
        );
    end if;
    insert into public.site_settings (key, value, updated_at, updated_by) values (p_key, v_filtered, now(), auth.uid())
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = auth.uid();
    return public.admin_get_settings();
end $$;

-- Configure manual transfer payment details for this site.
update public.site_settings
set value = coalesce(value, '{}'::jsonb) || jsonb_build_object(
    'enabled', true,
    'payment_mode', 'manual_transfer',
    'accounts', coalesce(value -> 'accounts', '{}'::jsonb) || jsonb_build_object(
        'afpay_account', coalesce(nullif(value -> 'accounts' ->> 'afpay_account', ''), '9004134538514047'),
        'hesabpay_number', coalesce(nullif(value -> 'accounts' ->> 'hesabpay_number', ''), '0783873265'),
        'atoma_account', coalesce(nullif(value -> 'accounts' ->> 'atoma_account', ''), '0778501861'),
        'qr_image_url', coalesce(nullif(value -> 'accounts' ->> 'qr_image_url', ''), '/images/hesabpay-qr.jpg')
    ),
    'instructions', coalesce(nullif(value ->> 'instructions', ''), 'مبلغ فیس را به یکی از حساب‌های زیر انتقال دهید و سپس اطلاعات پرداخت و رسید را ثبت کنید.')
)
where key = 'hesabpay';

revoke all on function public.hesabpay_submit_manual_payment(bigint, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.hesabpay_submit_manual_payment(bigint, text, text, text, text, text, text, text) to service_role;
