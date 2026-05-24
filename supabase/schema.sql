-- Run this in your Supabase SQL editor

-- Users (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  name text not null default '',
  created_at timestamptz default now()
);

-- Events
create table public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  location text not null,
  lat double precision,
  lng double precision,
  datetime timestamptz not null,
  type text not null check (type in ('IRL', 'online')),
  topic text not null default 'other' check (topic in ('story', 'career', 'tech', 'language', 'money', 'mindset', 'other')),
  creator_id uuid references public.users(id) on delete cascade not null,
  zoom_link text,
  is_free boolean not null default true,
  donation_link text,
  capacity integer,
  created_at timestamptz default now()
);

-- RSVPs
create table public.rsvps (
  user_id uuid references public.users(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  status text not null default 'confirmed',
  created_at timestamptz default now(),
  primary key (user_id, event_id)
);

-- Row Level Security
alter table public.users enable row level security;
alter table public.events enable row level security;
alter table public.rsvps enable row level security;

-- Users: anyone can read, only own row can be updated
create policy "Users are viewable by everyone" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);

-- Events: anyone can read, only authenticated users can create, only creator can update/delete
create policy "Events are viewable by everyone" on public.events for select using (true);
create policy "Authenticated users can create events" on public.events for insert with check (auth.uid() = creator_id);
create policy "Creators can update their events" on public.events for update using (auth.uid() = creator_id);
create policy "Creators can delete their events" on public.events for delete using (auth.uid() = creator_id);

-- RSVPs: anyone can read, only own RSVPs can be created/deleted
create policy "RSVPs are viewable by everyone" on public.rsvps for select using (true);
create policy "Authenticated users can RSVP" on public.rsvps for insert with check (auth.uid() = user_id);
create policy "Users can remove own RSVP" on public.rsvps for delete using (auth.uid() = user_id);

-- Auto-create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
