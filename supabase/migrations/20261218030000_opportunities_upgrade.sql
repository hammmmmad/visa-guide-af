-- ============================================================================
-- Jobs & Scholarships upgrade: registrations, statuses, featured order, PDFs
-- ============================================================================

alter table public.applications add column if not exists country_residence text not null default '';
alter table public.applications add column if not exists additional_info text not null default '';
alter table public.applications add column if not exists opportunity_kind text not null default '';
alter table public.applications add column if not exists opportunity_id bigint;
alter table public.applications add column if not exists opportunity_reference text not null default '';
alter table public.applications add column if not exists payment_reference text not null default '';

alter table public.applications drop constraint if exists applications_status_check;
alter table public.applications add constraint applications_status_check
    check (status in ('new', 'pending', 'pending_payment', 'paid', 'under_review', 'approved', 'rejected', 'completed'));

create or replace function public.vgaf_application_json(p_id bigint, p_public boolean default false)
returns jsonb language plpgsql stable as $$
declare
    a public.applications%rowtype;
    items jsonb;
begin
    select * into a from public.applications where id = p_id;
    if not found then return null; end if;
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', i.id, 'service_type', i.service_type, 'service_id', i.service_id,
        'title', i.title, 'quantity', i.quantity, 'unit_price', i.unit_price,
        'line_total', i.line_total, 'meta', i.meta
    ) order by i.id), '[]'::jsonb)
    into items from public.application_items i where i.application_id = a.id;
    if p_public then
        return jsonb_build_object(
            'id', a.id, 'reference', a.reference, 'full_name', a.full_name, 'phone', a.phone,
            'language', a.language, 'total_amount', a.total_amount, 'currency', a.currency,
            'status', a.status, 'payment_status', a.payment_status,
            'country_residence', a.country_residence, 'opportunity_kind', a.opportunity_kind,
            'opportunity_id', a.opportunity_id, 'opportunity_reference', a.opportunity_reference,
            'payment_reference', a.payment_reference,
            'created_at', public.vgaf_iso_ts(a.created_at),
            'updated_at', public.vgaf_iso_ts(a.updated_at),
            'items', items
        );
    end if;
    return jsonb_build_object(
        'id', a.id, 'reference', a.reference, 'full_name', a.full_name, 'phone', a.phone,
        'email', a.email, 'notes', a.notes, 'language', a.language,
        'total_amount', a.total_amount, 'currency', a.currency,
        'status', a.status, 'payment_status', a.payment_status, 'admin_note', a.admin_note,
        'country_residence', a.country_residence, 'additional_info', a.additional_info,
        'opportunity_kind', a.opportunity_kind, 'opportunity_id', a.opportunity_id,
        'opportunity_reference', a.opportunity_reference, 'payment_reference', a.payment_reference,
        'created_at', public.vgaf_iso_ts(a.created_at),
        'updated_at', public.vgaf_iso_ts(a.updated_at),
        'items', items
    );
end $$;

create or replace function public.public_submit_registration(p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
    v_payload jsonb := coalesce(p_payload, '{}'::jsonb);
    v_errors jsonb := '{}'::jsonb;
    v_name text; v_phone text; v_email text; v_country text; v_info text; v_lang text;
    v_kind text; v_id bigint; v_row public.service_items%rowtype;
    v_fee numeric(12, 2) := 0; v_currency text := 'AFN'; v_website jsonb;
    v_title jsonb; v_ref_opp text; v_ref text; v_app_id bigint; v_meta jsonb; v_idx int;
begin
    if jsonb_typeof(v_payload) <> 'object' then
        return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid request.');
    end if;
    v_name := public.vgaf_clean_text(coalesce(v_payload ->> 'full_name', v_payload ->> 'name'), false);
    v_phone := public.vgaf_clean_text(coalesce(v_payload ->> 'whatsapp', v_payload ->> 'phone'), false);
    v_email := public.vgaf_clean_text(v_payload ->> 'email', false);
    v_country := left(public.vgaf_clean_text(v_payload ->> 'country_residence', false), 100);
    v_info := left(public.vgaf_clean_text(coalesce(v_payload ->> 'additional_info', v_payload ->> 'additional_information'), true), 1500);
    v_lang := case when v_payload ->> 'language' in ('fa', 'ps', 'en') then v_payload ->> 'language' else 'fa' end;
    v_kind := v_payload ->> 'opportunity_kind';
    begin v_id := (v_payload ->> 'opportunity_id')::bigint; exception when others then v_id := null; end;

    if char_length(v_name) < 2 or char_length(v_name) > 120 then
        v_errors := jsonb_set(v_errors, '{full_name}', to_jsonb('Full name is required.'::text), true);
    end if;
    if char_length(v_phone) < 5 or char_length(v_phone) > 30 or v_phone !~ '^[0-9+()\- ]+$' then
        v_errors := jsonb_set(v_errors, '{whatsapp}', to_jsonb('A valid WhatsApp number is required.'::text), true);
    end if;
    if v_email <> '' and (char_length(v_email) > 120 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') then
        v_errors := jsonb_set(v_errors, '{email}', to_jsonb('Email address is not valid.'::text), true);
    end if;
    if v_kind not in ('job', 'scholarship') or v_id is null or v_id <= 0 then
        v_errors := jsonb_set(v_errors, '{opportunity}', to_jsonb('Invalid opportunity.'::text), true);
    end if;
    if v_errors = '{}'::jsonb then
        select * into v_row from public.service_items where id = v_id and kind = v_kind and status = 'published';
        if not found then
            return jsonb_build_object('ok', false, 'status', 404, 'error', 'This opportunity is no longer available.');
        end if;
        v_website := public.vgaf_settings_json('website', '{}'::jsonb);
        v_currency := coalesce(nullif(v_website ->> 'default_currency', ''), 'AFN');
        begin
            v_fee := coalesce(nullif(v_row.data ->> 'fee', '')::numeric, nullif(v_row.data ->> 'price', '')::numeric, 0);
        exception when others then v_fee := 0; end;
        if v_fee < 0 then v_fee := 0; end if;
        v_title := coalesce(v_row.data -> 'title', v_row.data -> 'country_name', '{}'::jsonb);
        v_ref_opp := coalesce(nullif(v_row.data ->> 'reference_number', ''), nullif(v_row.data ->> 'reference_id', ''),
            nullif(v_row.data ->> 'opportunity_id', ''), nullif(v_row.data ->> 'opportunity_reference', ''), '');
        v_meta := jsonb_strip_nulls(jsonb_build_object(
            'country_code', v_row.data ->> 'country_code',
            'country_name', v_row.data -> 'country_name',
            'country', v_row.data ->> 'country',
            'fee_type', v_row.data ->> 'fee_type',
            'level', v_row.data ->> 'level',
            'category', v_row.data ->> 'category',
            'opportunity_reference', v_ref_opp,
            'official_application_url', coalesce(v_row.data ->> 'official_application_url', v_row.data ->> 'application_url', ''),
            'official_website', coalesce(v_row.data ->> 'official_website', ''),
            'currency', coalesce(nullif(v_row.data ->> 'currency', ''), v_currency)
        ));
    end if;

    if v_errors <> '{}'::jsonb then
        return jsonb_build_object('ok', false, 'status', 422, 'error', 'Please complete the required fields.', 'details', v_errors);
    end if;

    for v_idx in 1..10 loop
        v_ref := 'VGAF-' || to_char(now() at time zone 'UTC', 'YYMMDD') || '-' ||
            upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
        exit when not exists (select 1 from public.applications where reference = v_ref);
    end loop;

    insert into public.applications (
        reference, full_name, phone, email, notes, language, total_amount, currency,
        status, payment_status, country_residence, additional_info, opportunity_kind, opportunity_id, opportunity_reference
    ) values (
        v_ref, v_name, v_phone, v_email, '', v_lang, v_fee, v_currency,
        'new', 'pending', v_country, v_info, v_kind, v_id, v_ref_opp
    ) returning id into v_app_id;

    insert into public.application_items (
        application_id, service_type, service_id, title, quantity, unit_price, line_total, meta
    ) values (
        v_app_id, v_kind, v_id, v_title, 1, v_fee, v_fee, v_meta
    );

    return jsonb_build_object('application', public.vgaf_application_json(v_app_id, true));
end $$;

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
        insert into public.payment_transactions (application_id, provider, amount, currency, status, provider_reference, provider_payload)
        values (p_id, 'manual_admin', v_app.total_amount, v_app.currency, p_payment_status,
            'manual-' || coalesce(auth.uid()::text, 'admin'),
            jsonb_build_object('note', coalesce(v_note, ''), 'previous_status', v_app.payment_status));
    end if;
    return jsonb_build_object('application', public.vgaf_application_json(p_id, false));
end $$;

create or replace function public.admin_list_applications(
    p_status text default '', p_payment_status text default '', p_search text default ''
) returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_status text := case when p_status in ('new', 'pending', 'pending_payment', 'paid', 'under_review', 'approved', 'rejected', 'completed') then p_status else '' end;
    v_pay text := case when p_payment_status in ('pending', 'paid', 'failed', 'refunded') then p_payment_status else '' end;
    v_search text := left(public.vgaf_clean_text(p_search, false), 100);
    v_items jsonb; v_stats jsonb;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;
    select coalesce(jsonb_agg(public.vgaf_application_json(a.id, false) order by a.created_at desc, a.id desc), '[]'::jsonb)
    into v_items from public.applications a
    where (v_status = '' or a.status = v_status)
      and (v_pay = '' or a.payment_status = v_pay)
      and (v_search = '' or strpos(lower(a.reference), lower(v_search)) > 0
          or strpos(lower(a.full_name), lower(v_search)) > 0
          or strpos(lower(a.phone), lower(v_search)) > 0
          or strpos(lower(a.email), lower(v_search)) > 0
          or strpos(lower(a.opportunity_reference), lower(v_search)) > 0
          or strpos(lower(a.country_residence), lower(v_search)) > 0);
    select jsonb_build_object(
        'total', (select count(*) from public.applications),
        'new', (select count(*) from public.applications where status = 'new'),
        'pending', (select count(*) from public.applications where status = 'pending'),
        'pending_payment', (select count(*) from public.applications where status = 'pending_payment'),
        'paid', (select count(*) from public.applications where status = 'paid'),
        'under_review', (select count(*) from public.applications where status = 'under_review'),
        'approved', (select count(*) from public.applications where status = 'approved'),
        'rejected', (select count(*) from public.applications where status = 'rejected'),
        'completed', (select count(*) from public.applications where status = 'completed'),
        'payment_pending', (select count(*) from public.applications where payment_status = 'pending'),
        'paid_orders', (select count(*) from public.applications where payment_status = 'paid'),
        'payment_failed', (select count(*) from public.applications where payment_status = 'failed'),
        'payment_refunded', (select count(*) from public.applications where payment_status = 'refunded'),
        'paid_amount', (select coalesce(sum(total_amount), 0) from public.applications where payment_status = 'paid'),
        'pending_amount', (select coalesce(sum(total_amount), 0) from public.applications where payment_status = 'pending')
    ) into v_stats;
    return jsonb_build_object('items', v_items, 'stats', v_stats);
end $$;

create or replace function public.admin_dashboard()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare v_err jsonb; v_recent jsonb;
begin
    v_err := public.vgaf_auth_error('editor');
    if v_err is not null then return v_err; end if;
    select coalesce(jsonb_agg(public.vgaf_admin_summary_id(x.id) order by x.published_at desc nulls last, x.id desc), '[]'::jsonb)
    into v_recent from (select id, published_at from public.news where status = 'published' order by published_at desc nulls last, id desc limit 5) x;
    return jsonb_build_object(
        'stats', jsonb_build_object(
            'published', (select count(*) from public.news where status = 'published'),
            'drafts', (select count(*) from public.news where status = 'draft'),
            'categories', (select count(*) from public.categories),
            'images', (select count(*) from public.media),
            'total', (select count(*) from public.news),
            'visaPrograms', (select count(*) from public.service_items where kind = 'visa'),
            'scholarships', (select count(*) from public.service_items where kind = 'scholarship'),
            'scholarshipsPublished', (select count(*) from public.service_items where kind = 'scholarship' and status = 'published'),
            'jobs', (select count(*) from public.service_items where kind = 'job'),
            'jobsPublished', (select count(*) from public.service_items where kind = 'job' and status = 'published'),
            'softwareServices', (select count(*) from public.service_items where kind = 'software'),
            'applications', (select count(*) from public.applications),
            'pendingApplications', (select count(*) from public.applications where status in ('new', 'pending', 'pending_payment', 'under_review')),
            'completedApplications', (select count(*) from public.applications where status = 'completed'),
            'paidOrders', (select count(*) from public.applications where payment_status = 'paid'),
            'pendingPayments', (select count(*) from public.applications where payment_status = 'pending')
        ),
        'recentPublished', v_recent
    );
end $$;

create or replace function public.public_items(p_kind text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_kind text := nullif(btrim(coalesce(p_kind, '')), ''); v_items jsonb;
begin
    if v_kind is not null and v_kind not in ('visa', 'scholarship', 'job', 'software') then
        return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid category filter.');
    end if;
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'kind', s.kind, 'sort_order', s.sort_order, 'data', s.data,
        'created_at', public.vgaf_iso_ts(s.created_at), 'updated_at', public.vgaf_iso_ts(s.updated_at)
    ) order by case when lower(coalesce(s.data ->> 'featured', '')) in ('true', 'yes', '1') then 0 else 1 end,
               s.sort_order asc, s.id desc), '[]'::jsonb)
    into v_items from public.service_items s
    where s.status = 'published' and (v_kind is null or s.kind = v_kind);
    return jsonb_build_object('items', v_items, 'kind', v_kind);
end $$;

-- Extend website settings save whitelist (WhatsApp message template + payment URL)
create or replace function public.admin_save_settings(p_key text, p_value jsonb)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb; v_value jsonb := coalesce(p_value, '{}'::jsonb); v_filtered jsonb := '{}'::jsonb; v_num numeric; v_fk text; v_fees jsonb := '{}'::jsonb;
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
        if coalesce((v_value ->> 'enabled')::boolean, false) is true then
            return jsonb_build_object('ok', false, 'status', 422, 'error', 'HesabPay integration is not configured yet. Official API credentials are required.');
        end if;
        v_filtered := jsonb_build_object(
            'provider_label', left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'provider_label', false), ''), 'HesabPay'), 40),
            'enabled', false,
            'currency', upper(left(coalesce(nullif(public.vgaf_clean_text(v_value ->> 'currency', false), ''), 'AFN'), 8)),
            'integration_ready', false,
            'required_env_vars', jsonb_build_array('HESABPAY_API_BASE_URL', 'HESABPAY_MERCHANT_ID', 'HESABPAY_API_KEY', 'HESABPAY_WEBHOOK_SECRET'),
            'callback_path_placeholder', '/functions/v1/hesabpay/callback',
            'notes', left(public.vgaf_clean_text(v_value ->> 'notes', true), 2000)
        );
    end if;
    insert into public.site_settings (key, value, updated_at, updated_by) values (p_key, v_filtered, now(), auth.uid())
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = auth.uid();
    return public.admin_get_settings();
end $$;

revoke all on function public.public_submit_registration(jsonb) from public;
grant execute on function public.public_submit_registration(jsonb) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('opportunity-pdfs', 'opportunity-pdfs', false, 10485760, array['application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "opp_pdfs_editor_read" on storage.objects;
create policy "opp_pdfs_editor_read" on storage.objects for select to authenticated using (bucket_id = 'opportunity-pdfs' and public.vgaf_is_editor());
drop policy if exists "opp_pdfs_editor_insert" on storage.objects;
create policy "opp_pdfs_editor_insert" on storage.objects for insert to authenticated with check (bucket_id = 'opportunity-pdfs' and public.vgaf_is_editor());
drop policy if exists "opp_pdfs_editor_delete" on storage.objects;
create policy "opp_pdfs_editor_delete" on storage.objects for delete to authenticated using (bucket_id = 'opportunity-pdfs' and public.vgaf_is_editor());
