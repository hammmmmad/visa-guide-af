-- ============================================================================
-- Customer registrations:
--   - "Other / another program" requires a free-text description (program_other)
--   - Humanitarian visa snapshots use only the country name (no extra wording)
-- ============================================================================

alter table public.customers
    add column if not exists program_other text not null default '';

-- Build the program/category snapshot saved on a customer record.
-- For humanitarian visas the label is reduced to the destination country name.
create or replace function public.vgaf_program_snapshot_title(p_kind text, p_data jsonb, p_lang text default 'fa')
returns text language plpgsql immutable as $$
declare
    v_lang text := lower(coalesce(nullif(btrim(p_lang), ''), 'fa'));
    v_data jsonb := coalesce(p_data, '{}'::jsonb);
    v_text text := '';
begin
    if p_kind = 'visa' then
        v_text := coalesce(
            nullif(public.vgaf_pick_lang_text(v_data -> 'country_name', v_lang), ''),
            nullif(public.vgaf_pick_lang_text(v_data -> 'title', v_lang), ''),
            ''
        );
        if v_lang = 'en' then
            if v_text ~* 'australia' then v_text := 'Australia';
            elsif v_text ~* 'france|french' then v_text := 'France';
            elsif v_text ~* 'brazil' then v_text := 'Brazil';
            elsif v_text ~* 'italy|italian' then v_text := 'Italy';
            elsif v_text ~* 'netherlands|dutch' then v_text := 'Netherlands';
            elsif v_text ~* 'new[[:space:]]*zealand' then v_text := 'New Zealand';
            else
                v_text := regexp_replace(v_text, 'Humanitarian[[:space:]]+Visa([[:space:]]+Program)?', '', 'gi');
                v_text := regexp_replace(v_text, '[[:space:]]+(for|program|scheme)([[:space:]].*)?$', '', 'i');
                v_text := regexp_replace(v_text, '[[:space:]]+', ' ', 'g');
                v_text := btrim(v_text);
            end if;
        else
            if v_text ~ 'استرالیا|آسترالیا' then v_text := 'استرالیا';
            elsif v_text ~ 'فرانسه' then v_text := 'فرانسه';
            elsif v_text ~ 'برازیل|برزیل' then v_text := 'برازیل';
            elsif v_text ~ 'ایتالیا' then v_text := 'ایتالیا';
            elsif v_text ~ 'هالند|هلند' then v_text := 'هالند';
            elsif v_text ~ 'نیوزیلند|نیوزلند' then v_text := 'نیوزیلند';
            else
                v_text := regexp_replace(v_text, '^[[:space:]]*(برنامه[[:space:]]+)?ویزای[[:space:]]+بشردوستانه[[:space:]]*', '', 'i');
                v_text := regexp_replace(v_text, '^[[:space:]]*برنامه[[:space:]]+', '', 'i');
                v_text := regexp_replace(v_text, '[[:space:]]+(ویژه|مخصوص|برای).*$', '', 'i');
                v_text := btrim(v_text);
            end if;
        end if;
        v_text := btrim(v_text, E' \t\n\r-—–|,،');
        if v_text = '' then
            v_text := coalesce(nullif(public.vgaf_pick_lang_text(v_data -> 'title', v_lang), ''), '');
        end if;
        return left(v_text, 240);
    end if;

    v_text := coalesce(
        nullif(public.vgaf_pick_lang_text(v_data -> 'title', v_lang), ''),
        nullif(public.vgaf_pick_lang_text(v_data -> 'country_name', v_lang), ''),
        ''
    );
    return left(v_text, 240);
end $$;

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
        'program_other', c.program_other,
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
    v_prog_other text := '';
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
    v_prog_other := public.vgaf_clean_text(v_payload ->> 'program_other', false);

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

    -- A published program is optional only for the generic/other path. When
    -- supplied it must exist, be published and match the chosen request type.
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
        v_prog_title := public.vgaf_program_snapshot_title(v_prog_kind, v_prog_data, v_lang);
        v_prog_other := '';
    else
        -- New forms always send the program_other key; when no specific
        -- program is chosen the customer must describe what they need.
        if (v_payload ? 'program_other') then
            if char_length(v_prog_other) < 2 or char_length(v_prog_other) > 240 then
                return jsonb_build_object(
                    'ok', false,
                    'status', 422,
                    'error', 'Please complete the required fields.',
                    'details', jsonb_build_object('program_other', 'Please specify your program or request (2-240 characters).')
                );
            end if;
        end if;
        v_prog_other := left(v_prog_other, 240);
    end if;

    -- Guard against accidental double-submits from the same email/type/program.
    select id into v_recent
    from public.customers
    where lower(email) = v_email
      and request_type = v_type
      and program_id is not distinct from v_prog_id
      and program_other = v_prog_other
      and created_at > now() - interval '2 minutes'
    order by created_at desc
    limit 1;
    if v_recent is not null then
        return jsonb_build_object('customer', public.vgaf_customer_json(v_recent) || jsonb_build_object('duplicate', true));
    end if;

    insert into public.customers (first_name, last_name, email, request_type, program_id, program_kind, program_title, program_other)
    values (v_first, v_last, v_email, v_type, v_prog_id, nullif(v_prog_kind, ''), v_prog_title, v_prog_other)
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
        'program_other', v_prog_other,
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
          or strpos(lower(coalesce(c.program_kind, '')), lower(v_search)) > 0
          or strpos(lower(coalesce(c.program_other, '')), lower(v_search)) > 0);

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

revoke all on function public.vgaf_program_snapshot_title(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.vgaf_pick_lang_text(jsonb, text) from public, anon, authenticated;
revoke all on function public.vgaf_customer_json(bigint) from public;
revoke all on function public.public_customer_register(jsonb) from public;
grant execute on function public.public_customer_register(jsonb) to anon, authenticated;
revoke all on function public.admin_list_customers(text, text) from public;
grant execute on function public.admin_list_customers(text, text) to authenticated;
revoke all on function public.admin_delete_customer(bigint) from public;
grant execute on function public.admin_delete_customer(bigint) to authenticated;
