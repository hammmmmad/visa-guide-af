-- ============================================================================
-- Customer registrations: attach the selected program / category
--   - program_id references a published service_items row
--   - program_kind snapshots the program type (visa, scholarship, job, software)
--   - program_title snapshots the localized title shown to the customer
-- Optional fields keep older cached forms working.
-- ============================================================================

alter table public.customers
    add column if not exists program_id bigint references public.service_items(id) on delete set null,
    add column if not exists program_kind text,
    add column if not exists program_title text not null default '';

alter table public.customers drop constraint if exists customers_program_kind_check;
alter table public.customers add constraint customers_program_kind_check
    check (program_kind is null or program_kind in ('visa', 'scholarship', 'job', 'software'));

create index if not exists customers_program_id_idx on public.customers (program_id);
create index if not exists customers_program_kind_idx on public.customers (program_kind);

-- Pick a localized string from a JSON value that may be a plain string or a
-- {fa, ps, en} object. Used only inside other security-definer functions.
create or replace function public.vgaf_pick_lang_text(p_value jsonb, p_lang text default 'fa')
returns text language sql immutable as $$
    select case
        when p_value is null or jsonb_typeof(p_value) = 'null' then ''
        when jsonb_typeof(p_value) = 'string' then btrim(p_value #>> '{}')
        when jsonb_typeof(p_value) = 'object' then coalesce(
            nullif(btrim(p_value ->> lower(coalesce(nullif(btrim(p_lang), ''), 'fa'))), ''),
            nullif(btrim(p_value ->> 'fa'), ''),
            nullif(btrim(p_value ->> 'en'), ''),
            nullif(btrim(p_value ->> 'ps'), ''),
            ''
        )
        else btrim(p_value::text)
    end
$$;

create or replace function public.vgaf_customer_json(p_id bigint)
returns jsonb language sql stable security definer set search_path = public as $$
    select jsonb_build_object(
        'id', c.id,
        'first_name', c.first_name,
        'last_name', c.last_name,
        'email', c.email,
        'request_type', c.request_type,
        'program_id', c.program_id,
        'program_kind', c.program_kind,
        'program_title', c.program_title,
        'created_at', public.vgaf_iso_ts(c.created_at)
    )
    from public.customers c
    where c.id = p_id
$$;

create or replace function public.public_customer_register(p_payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
    v_payload jsonb := coalesce(p_payload, '{}'::jsonb);
    v_errors jsonb := '{}'::jsonb;
    v_first text;
    v_last text;
    v_email text;
    v_type text;
    v_lang text;
    v_prog_raw text;
    v_prog_id bigint;
    v_prog_kind text := '';
    v_prog_title text := '';
    v_prog_data jsonb;
    v_id bigint;
    v_recent bigint;
begin
    if jsonb_typeof(v_payload) <> 'object' then
        return jsonb_build_object('ok', false, 'status', 400, 'error', 'Invalid request.');
    end if;

    v_first := public.vgaf_clean_text(v_payload ->> 'first_name', false);
    v_last := public.vgaf_clean_text(v_payload ->> 'last_name', false);
    v_email := lower(public.vgaf_clean_text(v_payload ->> 'email', false));
    v_type := lower(btrim(coalesce(v_payload ->> 'request_type', '')));
    v_lang := lower(btrim(coalesce(v_payload ->> 'language', 'fa')));
    if v_lang not in ('fa', 'ps', 'en') then v_lang := 'fa'; end if;

    v_prog_raw := btrim(coalesce(v_payload ->> 'program_id', ''));

    if char_length(v_first) < 2 or char_length(v_first) > 80 then
        v_errors := jsonb_set(v_errors, '{first_name}', to_jsonb('First name is required (2-80 characters).'::text), true);
    end if;
    if char_length(v_last) < 2 or char_length(v_last) > 80 then
        v_errors := jsonb_set(v_errors, '{last_name}', to_jsonb('Last name is required (2-80 characters).'::text), true);
    end if;
    if char_length(v_email) > 120 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
        v_errors := jsonb_set(v_errors, '{email}', to_jsonb('A valid email address is required.'::text), true);
    end if;
    if v_type not in ('visa', 'scholarship', 'job', 'software', 'other') then
        v_errors := jsonb_set(v_errors, '{request_type}', to_jsonb('Please choose a valid request type.'::text), true);
    end if;
    if v_prog_raw <> '' and v_prog_raw <> 'null' then
        if v_prog_raw !~ '^[0-9]{1,18}$' then
            v_errors := jsonb_set(v_errors, '{program_id}', to_jsonb('Please choose a valid program.'::text), true);
        else
            v_prog_id := v_prog_raw::bigint;
        end if;
    end if;
    if v_errors <> '{}'::jsonb then
        return jsonb_build_object('ok', false, 'status', 422, 'error', 'Please complete the required fields.', 'details', v_errors);
    end if;

    -- A program is optional (older forms and the generic "other" option send
    -- none), but when supplied it must be a published item of the chosen type.
    if v_prog_id is not null then
        select s.kind, s.data
        into v_prog_kind, v_prog_data
        from public.service_items s
        where s.id = v_prog_id
          and s.status = 'published';
        if v_prog_kind is null then
            return jsonb_build_object(
                'ok', false,
                'status', 422,
                'error', 'Please complete the required fields.',
                'details', jsonb_build_object('program_id', 'The selected program is not available. Please choose another program.')
            );
        end if;
        if v_prog_kind <> v_type then
            return jsonb_build_object(
                'ok', false,
                'status', 422,
                'error', 'Please complete the required fields.',
                'details', jsonb_build_object('program_id', 'The selected program does not match the request type.')
            );
        end if;
        v_prog_title := left(coalesce(
            nullif(public.vgaf_pick_lang_text(v_prog_data -> 'title', v_lang), ''),
            nullif(public.vgaf_pick_lang_text(v_prog_data -> 'country_name', v_lang), ''),
            ''
        ), 240);
        v_prog_title := coalesce(v_prog_title, '');
    end if;

    -- Guard against accidental double-submits from the same email/type/program.
    select id into v_recent
    from public.customers
    where lower(email) = v_email
      and request_type = v_type
      and program_id is not distinct from v_prog_id
      and created_at > now() - interval '2 minutes'
    order by created_at desc
    limit 1;
    if v_recent is not null then
        return jsonb_build_object('customer', public.vgaf_customer_json(v_recent) || jsonb_build_object('duplicate', true));
    end if;

    insert into public.customers (first_name, last_name, email, request_type, program_id, program_kind, program_title)
    values (v_first, v_last, v_email, v_type, v_prog_id, nullif(v_prog_kind, ''), v_prog_title)
    returning id into v_id;

    return jsonb_build_object('customer', jsonb_build_object(
        'id', v_id,
        'first_name', v_first,
        'last_name', v_last,
        'email', v_email,
        'request_type', v_type,
        'program_id', v_prog_id,
        'program_kind', nullif(v_prog_kind, ''),
        'program_title', v_prog_title,
        'created_at', public.vgaf_iso_ts(now())
    ));
end $$;

create or replace function public.admin_list_customers(p_search text default '', p_request_type text default '')
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_search text := left(public.vgaf_clean_text(p_search, false), 120);
    v_type text := case when p_request_type in ('visa', 'scholarship', 'job', 'software', 'other') then p_request_type else '' end;
    v_items jsonb;
    v_stats jsonb;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;

    select coalesce(jsonb_agg(public.vgaf_customer_json(c.id) order by c.created_at desc, c.id desc), '[]'::jsonb)
    into v_items
    from public.customers c
    where (v_type = '' or c.request_type = v_type)
      and (v_search = ''
          or strpos(lower(c.first_name), lower(v_search)) > 0
          or strpos(lower(c.last_name), lower(v_search)) > 0
          or strpos(lower(c.first_name || ' ' || c.last_name), lower(v_search)) > 0
          or strpos(lower(c.email), lower(v_search)) > 0
          or strpos(lower(c.request_type), lower(v_search)) > 0
          or strpos(lower(coalesce(c.program_title, '')), lower(v_search)) > 0
          or strpos(lower(coalesce(c.program_kind, '')), lower(v_search)) > 0);

    select jsonb_build_object(
        'total', (select count(*) from public.customers),
        'today', (select count(*) from public.customers where created_at >= date_trunc('day', now())),
        'week', (select count(*) from public.customers where created_at >= now() - interval '7 days'),
        'by_type', coalesce((
            select jsonb_object_agg(t.request_type, t.cnt)
            from (
                select request_type, count(*)::int as cnt
                from public.customers
                group by request_type
            ) t
        ), '{}'::jsonb)
    ) into v_stats;

    return jsonb_build_object('items', v_items, 'stats', v_stats);
end $$;

create or replace function public.admin_delete_customer(p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb;
begin
    v_err := public.vgaf_auth_error('admin');
    if v_err is not null then return v_err; end if;
    if not exists (select 1 from public.customers where id = p_id) then
        return jsonb_build_object('ok', false, 'status', 404, 'error', 'Customer not found.');
    end if;
    delete from public.customers where id = p_id;
    return jsonb_build_object('ok', true, 'id', p_id);
end $$;

revoke all on function public.vgaf_pick_lang_text(jsonb, text) from public, anon, authenticated;
revoke all on function public.vgaf_customer_json(bigint) from public;
revoke all on function public.public_customer_register(jsonb) from public;
grant execute on function public.public_customer_register(jsonb) to anon, authenticated;
revoke all on function public.admin_list_customers(text, text) from public;
grant execute on function public.admin_list_customers(text, text) to authenticated;
revoke all on function public.admin_delete_customer(bigint) from public;
grant execute on function public.admin_delete_customer(bigint) to authenticated;
