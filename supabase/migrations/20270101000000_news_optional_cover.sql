-- News articles no longer require a cover/banner image to be published.
-- Uploading an image remains optional and is validated only when provided.

create or replace function public.admin_save_news(
    p_id bigint default null,
    p_payload jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare
    v_err jsonb;
    v_payload jsonb := coalesce(p_payload, '{}'::jsonb);
    v_existing public.news%rowtype;
    v_has_existing boolean := false;
    v_requested_status text;
    v_mode text;
    v_publishing boolean;
    v_primary_lang text;
    v_raw_trans jsonb;
    v_src jsonb;
    v_lang text;
    v_entry_title text;
    v_entry_short text;
    v_entry_full text;
    v_entry_srcname text;
    v_entry_srcurl text;
    v_has_content boolean;
    v_must_complete boolean;
    v_title_min int;
    v_errors jsonb := '{}'::jsonb;
    v_stored_trans jsonb := '{}'::jsonb;
    v_raw_cat jsonb;
    v_cat_id bigint := null;
    v_cat_num numeric;
    v_cover text;
    v_raw_date text;
    v_published_at timestamptz := null;
    v_raw_slug text;
    v_slug_provided boolean := false;
    v_slug text := null;
    v_source_title text;
    v_conflict_id bigint;
    v_now timestamptz := now();
    v_new_id bigint;
    v_err_msg text;
    v_base text;
    v_counter int;
    v_candidate text;
begin
    v_err := public.vgaf_auth_error('editor');
    if v_err is not null then return v_err; end if;

    if p_id is not null then
        select * into v_existing from public.news where id = p_id;
        if not found then
            return jsonb_build_object('ok', false, 'status', 404, 'error', 'Article not found.');
        end if;
        v_has_existing := true;
    end if;

    v_requested_status := v_payload ->> 'status';
    if v_has_existing then
        if v_requested_status in ('published', 'draft') then
            v_mode := v_requested_status;
        else
            v_mode := v_existing.status;
        end if;
    else
        v_mode := case when v_requested_status = 'published' then 'published' else 'draft' end;
    end if;
    v_publishing := v_mode = 'published';

    -- Primary language
    if v_has_existing and not (v_payload ? 'primaryLanguage') then
        v_primary_lang := v_existing.primary_language;
    else
        v_primary_lang := nullif(btrim(coalesce(v_payload ->> 'primaryLanguage', '')), '');
        if v_primary_lang is null then
            v_primary_lang := case when v_has_existing then v_existing.primary_language else 'fa' end;
        end if;
    end if;
    if v_primary_lang not in ('fa', 'ps', 'en') then
        v_primary_lang := 'fa';
    end if;

    -- Translations validation
    v_raw_trans := coalesce(v_payload -> 'translations', '{}'::jsonb);
    if jsonb_typeof(v_raw_trans) <> 'object' then
        v_raw_trans := '{}'::jsonb;
    end if;

    foreach v_lang in array array['fa', 'ps', 'en'] loop
        v_src := coalesce(v_raw_trans -> v_lang, '{}'::jsonb);
        if jsonb_typeof(v_src) <> 'object' then
            v_src := '{}'::jsonb;
        end if;
        v_entry_title := public.vgaf_clean_text(v_src ->> 'title', false);
        v_entry_short := public.vgaf_clean_text(v_src ->> 'shortDescription', false);
        v_entry_full := public.vgaf_clean_text(v_src ->> 'fullContent', true);
        v_entry_srcname := public.vgaf_clean_text(v_src ->> 'sourceName', false);
        v_entry_srcurl := public.vgaf_clean_text(v_src ->> 'sourceUrl', false);
        v_has_content := v_entry_title <> '' or v_entry_short <> '' or v_entry_full <> ''
            or v_entry_srcname <> '' or v_entry_srcurl <> '';
        v_must_complete := v_publishing or v_lang = v_primary_lang or v_has_content;

        if v_must_complete then
            v_title_min := case when v_publishing then 3 else 2 end;
            if v_entry_title = '' then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.title'],
                    to_jsonb(case when v_lang = v_primary_lang or v_publishing
                        then 'Title is required.'
                        else 'Add a title for this language or clear its fields.' end), true);
            elsif char_length(v_entry_title) < v_title_min or char_length(v_entry_title) > 160 then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.title'],
                    to_jsonb('Title must be between ' || v_title_min || ' and 160 characters.'), true);
            end if;
        end if;

        if v_publishing then
            if v_entry_short = '' then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.shortDescription'],
                    to_jsonb('Short description is required.'::text), true);
            elsif char_length(v_entry_short) < 10 or char_length(v_entry_short) > 300 then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.shortDescription'],
                    to_jsonb('Short description must be between 10 and 300 characters.'::text), true);
            end if;
            if v_entry_full = '' then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.fullContent'],
                    to_jsonb('Full content is required.'::text), true);
            elsif char_length(v_entry_full) < 20 or char_length(v_entry_full) > 20000 then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.fullContent'],
                    to_jsonb('Full content must be between 20 and 20000 characters.'::text), true);
            end if;
        else
            if char_length(v_entry_short) > 300 then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.shortDescription'],
                    to_jsonb('Short description must be at most 300 characters.'::text), true);
            end if;
            if char_length(v_entry_full) > 20000 then
                v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.fullContent'],
                    to_jsonb('Full content must be at most 20000 characters.'::text), true);
            end if;
        end if;

        if char_length(v_entry_srcname) > 120 then
            v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.sourceName'],
                to_jsonb('Source name must be at most 120 characters.'::text), true);
        end if;
        if char_length(v_entry_srcurl) > 500 then
            v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.sourceUrl'],
                to_jsonb('Source URL must be at most 500 characters.'::text), true);
        elsif v_entry_srcurl <> '' and not public.vgaf_is_valid_http_url(v_entry_srcurl) then
            v_errors := jsonb_set(v_errors, array['translations.' || v_lang || '.sourceUrl'],
                to_jsonb('Source URL must be a valid http:// or https:// address.'::text), true);
        end if;

        if v_entry_title <> '' then
            v_stored_trans := v_stored_trans || jsonb_build_object(v_lang, jsonb_build_object(
                'title', v_entry_title,
                'shortDescription', v_entry_short,
                'fullContent', v_entry_full,
                'sourceName', v_entry_srcname,
                'sourceUrl', v_entry_srcurl
            ));
        end if;
    end loop;

    -- Category
    if v_has_existing and not (v_payload ? 'categoryId') then
        v_cat_id := v_existing.category_id;
    else
        v_raw_cat := v_payload -> 'categoryId';
        if v_raw_cat is null or jsonb_typeof(v_raw_cat) = 'null'
            or (jsonb_typeof(v_raw_cat) = 'string' and btrim(v_raw_cat #>> '{}') = '') then
            v_cat_id := null;
        else
            begin
                v_cat_num := (v_raw_cat #>> '{}')::numeric;
                if v_cat_num <> trunc(v_cat_num) or v_cat_num <= 0 then
                    v_errors := jsonb_set(v_errors, array['categoryId'], to_jsonb('Choose a valid category.'::text), true);
                    v_cat_id := null;
                else
                    v_cat_id := v_cat_num::bigint;
                end if;
            exception when others then
                v_errors := jsonb_set(v_errors, array['categoryId'], to_jsonb('Choose a valid category.'::text), true);
                v_cat_id := null;
            end;
        end if;
    end if;
    if v_publishing and v_cat_id is null then
        v_errors := jsonb_set(v_errors, array['categoryId'], to_jsonb('Category is required before publishing.'::text), true);
    end if;
    if v_cat_id is not null and not exists (select 1 from public.categories where id = v_cat_id) then
        v_errors := jsonb_set(v_errors, array['categoryId'], to_jsonb('Selected category does not exist.'::text), true);
    end if;

    -- Cover image
    if v_has_existing and not (v_payload ? 'coverImage') then
        v_cover := v_existing.cover_image;
    else
        v_cover := public.vgaf_clean_text(v_payload ->> 'coverImage', false);
    end if;
    if v_cover <> '' then
        if not exists (select 1 from public.media where url = v_cover) then
            v_errors := jsonb_set(v_errors, array['coverImage'], to_jsonb('Cover image file was not found. Upload it again.'::text), true);
        end if;
    end if;

    -- Publication date
    if v_has_existing and not (v_payload ? 'publishedAt') then
        v_raw_date := coalesce(public.vgaf_iso_ts(v_existing.published_at), '');
    else
        v_raw_date := public.vgaf_clean_text(v_payload ->> 'publishedAt', false);
    end if;
    if v_raw_date <> '' then
        begin
            v_published_at := v_raw_date::timestamptz;
            if extract(year from (v_published_at at time zone 'UTC')) < 2000
                or extract(year from (v_published_at at time zone 'UTC')) > 2100 then
                v_errors := jsonb_set(v_errors, array['publishedAt'], to_jsonb('Publication date is not valid.'::text), true);
                v_published_at := null;
            end if;
        exception when others then
            v_errors := jsonb_set(v_errors, array['publishedAt'], to_jsonb('Publication date is not valid.'::text), true);
            v_published_at := null;
        end;
    elsif v_publishing then
        v_published_at := v_now;
    end if;

    -- Slug
    if v_has_existing and not (v_payload ? 'slug') then
        v_raw_slug := v_existing.slug;
    else
        v_raw_slug := lower(public.vgaf_clean_text(v_payload ->> 'slug', false));
    end if;
    v_slug_provided := v_raw_slug <> '';
    if v_has_existing and not v_slug_provided then
        v_slug := v_existing.slug;
    elsif v_raw_slug <> '' then
        if not (v_raw_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(v_raw_slug) between 2 and 120) then
            v_errors := jsonb_set(v_errors, array['slug'],
                to_jsonb('Slug may contain lowercase letters, numbers and single hyphens (2-120 characters).'::text), true);
        else
            v_slug := v_raw_slug;
        end if;
    else
        v_source_title := coalesce(
            nullif(public.vgaf_clean_text(v_raw_trans -> 'en' ->> 'title', false), ''),
            public.vgaf_clean_text(v_raw_trans -> v_primary_lang ->> 'title', false),
            ''
        );
        v_slug := public.vgaf_slugify(v_source_title, 'news');
    end if;
    if v_slug is not null and not (v_errors ? 'slug') then
        if v_slug_provided or v_has_existing then
            select id into v_conflict_id from public.news
            where slug = v_slug and (p_id is null or id <> p_id)
            limit 1;
            if v_conflict_id is not null then
                v_errors := jsonb_set(v_errors, array['slug'],
                    to_jsonb('This slug is already in use. Choose another one.'::text), true);
            end if;
        else
            v_base := left(v_slug, 100);
            v_counter := 2;
            v_candidate := v_base;
            while exists (select 1 from public.news where slug = v_candidate) loop
                v_candidate := left(v_base, 100 - char_length('-' || v_counter)) || '-' || v_counter;
                v_counter := v_counter + 1;
            end loop;
            v_slug := v_candidate;
        end if;
    end if;

    if v_errors <> '{}'::jsonb then
        v_err_msg := case when v_publishing
            then 'Please complete all required fields before publishing.'
            else 'Please fix the highlighted fields.' end;
        return jsonb_build_object('ok', false, 'status', 422, 'error', v_err_msg, 'details', v_errors);
    end if;

    -- Persist
    if v_has_existing then
        update public.news
        set slug = v_slug,
            category_id = v_cat_id,
            cover_image = v_cover,
            status = v_mode,
            primary_language = v_primary_lang,
            published_at = v_published_at,
            updated_at = v_now
        where id = p_id;
        delete from public.news_translations where news_id = p_id;
        v_new_id := p_id;
    else
        insert into public.news (slug, category_id, cover_image, status, primary_language, published_at, created_at, updated_at)
        values (v_slug, v_cat_id, v_cover, v_mode, v_primary_lang, v_published_at, v_now, v_now)
        returning id into v_new_id;
    end if;

    for v_lang in select jsonb_object_keys(v_stored_trans) loop
        insert into public.news_translations (news_id, language, title, short_description, full_content, source_name, source_url)
        values (
            v_new_id,
            v_lang,
            coalesce(v_stored_trans -> v_lang ->> 'title', ''),
            coalesce(v_stored_trans -> v_lang ->> 'shortDescription', ''),
            coalesce(v_stored_trans -> v_lang ->> 'fullContent', ''),
            coalesce(v_stored_trans -> v_lang ->> 'sourceName', ''),
            coalesce(v_stored_trans -> v_lang ->> 'sourceUrl', '')
        );
    end loop;

    return jsonb_build_object('article', public.vgaf_admin_article_id(v_new_id));
end $$;

revoke all on function public.admin_save_news(bigint, jsonb) from public, anon;
grant execute on function public.admin_save_news(bigint, jsonb) to authenticated;
