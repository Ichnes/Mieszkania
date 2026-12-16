export const DUPLICATE_GROUP_REVIEW_SCHEMA = `
  alter table listing_duplicate_groups
    add column if not exists listing_changed_at timestamptz;

  create or replace function queue_duplicate_group_review()
  returns trigger language plpgsql as $$
  begin
    update listing_duplicate_groups g
    set listing_changed_at = now()
    from listing_duplicate_group_members m
    where m.listing_id = new.id and m.group_id = g.id
      and g.listing_changed_at is null;
    return null;
  end;
  $$;

  create or replace trigger listings_queue_duplicate_group_review
  after update on listings
  for each row
  when (
    (old.title, old.description, old.city, old.district, old.address_text,
     old.area_sqm, old.rooms, old.floor, old.total_floors, old.year_built,
     old.offer_type, old.market_type)
    is distinct from
    (new.title, new.description, new.city, new.district, new.address_text,
     new.area_sqm, new.rooms, new.floor, new.total_floors, new.year_built,
     new.offer_type, new.market_type)
  )
  execute function queue_duplicate_group_review();
`;
