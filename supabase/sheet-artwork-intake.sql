-- Draft: review on staging before production.
-- Add-only sheet intake. Existing artworks are never updated or deleted.
begin;
create unique index if not exists seraai_records_unique_ssid
on public.seraai_records ((upper(trim(data->>'newInventoryId'))))
where kind='artwork' and nullif(trim(data->>'newInventoryId'),'') is not null;

create or replace function public.seraai_sheet_intake(p_source text, p_row jsonb, p_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 old_id text; artist_name text; canonical_artist text; title_text text; existing record;
 ss_num bigint; ss_id text; record_id bigint; clean jsonb; key text; v text;
begin
 if p_source is null or p_source !~ '^[a-zA-Z0-9_-]{10,200}$'
   or p_hash is null or p_hash !~ '^[a-f0-9]{64}$'
   or jsonb_typeof(p_row) is distinct from 'object' then
   return jsonb_build_object('status','Error','message','Invalid source or row');
 end if;
 old_id := trim(coalesce(p_row->>'legacyInventoryId',''));
 title_text := trim(coalesce(p_row->>'title',''));
 artist_name := trim(coalesce(p_row->>'artist',''));
 if old_id='' or length(old_id)>100 or title_text='' or length(title_text)>150
   or artist_name='' or length(artist_name)>150 then
   return jsonb_build_object('status','Error','message','Old inventory number, artist and title are required');
 end if;
 -- Lock against concurrent INSERT/UPDATE, including other OS writers.
 lock table public.seraai_records in share row exclusive mode;
 select id, data into existing from public.seraai_records
 where kind='artwork' and lower(trim(data->>'legacyInventoryId'))=lower(old_id)
 order by id limit 1;
 if found then
   if existing.data->>'intakeSource'=p_source and existing.data->>'intakePayloadHash'=p_hash
     and not coalesce((existing.data->>'archived')::boolean,false) then
     return jsonb_build_object('status','Synced','ssId',existing.data->>'newInventoryId','recordId',existing.id,'message','Already imported');
   end if;
   return jsonb_build_object('status','Error','message','Old inventory number exists; review in OS');
 end if;
 if exists(select 1 from public.seraai_artwork_qr_identities where lower(trim(old_inv_id))=lower(old_id)) then
   return jsonb_build_object('status','Error','message','Old inventory number belongs to a historical artwork');
 end if;
 select data->>'title' into canonical_artist from public.seraai_records
 where kind='artist' and lower(trim(data->>'title'))=lower(artist_name)
 order by id limit 1;
 if canonical_artist is null then return jsonb_build_object('status','Error','message','Artist not found in OS'); end if;
 clean := jsonb_build_object('title',title_text,'artist',canonical_artist,
   'legacyInventoryId',old_id,'archived',false,'dimensionUnit','cm',
   'intakeSource',p_source,'intakePayloadHash',p_hash);
 foreach key in array array['medium','surface','style','theme','notes','location','status','condition','ownership'] loop
   v := trim(coalesce(p_row->>key,''));
   if length(v)>case when key='notes' then 5000 else 150 end then
     return jsonb_build_object('status','Error','message','Field too long: '||key);
   end if;
   if key='status' and v='' then v:='Available'; end if;
   if key='condition' and v='' then v:='Excellent'; end if;
   if key='ownership' and v='' then v:='Gallery-owned'; end if;
   if (key='status' and v not in ('Available','Reserved','Sold'))
     or (key='condition' and v not in ('Excellent','Good','Fair','Poor'))
     or (key='ownership' and v not in ('Gallery-owned','Consignment'))
     or (key='location' and v not in ('','HOUSE','ON DISPLAY','WAREHOUSE','PERSONAL COLLECTIONS','OFFICE','A-UP','A-MID','A-DOWN','B-UP','B-MID','B-DOWN')) then
     return jsonb_build_object('status','Error','message','Invalid '||key);
   end if;
   clean := clean || jsonb_build_object(key,v);
 end loop;
 foreach key in array array['width','height','price','year'] loop
   v:=trim(coalesce(p_row->>key,''));
   if v<>'' then
     if v !~ '^[0-9]+([.][0-9]+)?$' or length(v)>18 then
       return jsonb_build_object('status','Error','message','Invalid '||key);
     end if;
     if (key in ('width','height') and (v::numeric<=0 or v::numeric>1000000))
        or (key='price' and v::numeric>1000000000000000)
        or (key='year' and (v::numeric<>trunc(v::numeric) or v::numeric<1 or v::numeric>9999)) then
       return jsonb_build_object('status','Error','message','Invalid '||key);
     end if;
     clean:=clean||jsonb_build_object(key,v);
   end if;
 end loop;
 if (clean ? 'width') <> (clean ? 'height') then
   return jsonb_build_object('status','Error','message','Enter both dimensions or leave both blank');
 end if;
 if clean ? 'width' and exists(
   select 1 from public.seraai_records where kind='artwork'
   and lower(trim(data->>'title'))=lower(title_text)
   and lower(trim(data->>'artist'))=lower(canonical_artist)
   and case when data->>'width' ~ '^[0-9]+([.][0-9]+)?$' then (data->>'width')::numeric end=(clean->>'width')::numeric
   and case when data->>'height' ~ '^[0-9]+([.][0-9]+)?$' then (data->>'height')::numeric end=(clean->>'height')::numeric
 ) then return jsonb_build_object('status','Error','message','Possible duplicate artwork; review in OS'); end if;
 -- Include QR history so removed/renamed IDs are not reused.
 select greatest(1100,coalesce(max(substring(ref from 4)::bigint),1100)) + 1 into ss_num
 from (select data->>'newInventoryId' as ref from public.seraai_records where kind='artwork'
       union all select ssid from public.seraai_artwork_qr_identities
       union all select reference_value from public.seraai_artwork_qr_aliases) refs
 where ref ~ '^SS-[0-9]{1,12}$';
 ss_id:='SS-'||ss_num::text;
 insert into public.seraai_records(kind,data) values('artwork',clean||jsonb_build_object('newInventoryId',ss_id)) returning id into record_id;
 return jsonb_build_object('status','Synced','ssId',ss_id,'recordId',record_id,'message','Artwork created');
end $$;
revoke all on function public.seraai_sheet_intake(text,jsonb,text) from public,anon,authenticated;
grant execute on function public.seraai_sheet_intake(text,jsonb,text) to service_role;
commit;
