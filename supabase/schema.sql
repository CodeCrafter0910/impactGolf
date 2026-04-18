create extension if not exists "uuid-ossp";

create type user_role as enum ('subscriber', 'admin');
create type subscription_status as enum ('active', 'inactive', 'cancelled', 'lapsed');
create type subscription_plan as enum ('monthly', 'yearly');
create type draw_type as enum ('random', 'algorithmic');
create type draw_status as enum ('pending', 'simulated', 'published');
create type payment_status as enum ('pending', 'paid', 'rejected');

create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  role user_role not null default 'subscriber',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan subscription_plan,
  status subscription_status not null default 'inactive',
  amount integer,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.golf_scores (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 45),
  played_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, played_date)
);

create table public.charities (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  image_url text,
  website text,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.charity_selections (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  charity_id uuid references public.charities(id) on delete set null,
  percentage integer not null default 10 check (percentage >= 10 and percentage <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.draws (
  id uuid primary key default uuid_generate_v4(),
  month integer not null check (month >= 1 and month <= 12),
  year integer not null,
  draw_type draw_type not null default 'random',
  numbers integer[],
  status draw_status not null default 'pending',
  total_prize_pool integer not null default 0,
  jackpot_rollover integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.draw_results (
  id uuid primary key default uuid_generate_v4(),
  draw_id uuid references public.draws(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  matched_count integer not null check (matched_count >= 3 and matched_count <= 5),
  prize_amount integer not null default 0,
  payment_status payment_status not null default 'pending',
  proof_url text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.golf_scores enable row level security;
alter table public.charities enable row level security;
alter table public.charity_selections enable row level security;
alter table public.draws enable row level security;
alter table public.draw_results enable row level security;

create policy "Users can read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Admins can read all profiles" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can read own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);

create policy "Service role can manage subscriptions" on public.subscriptions
  for all using (true);

create policy "Admins can read all subscriptions" on public.subscriptions
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can manage own scores" on public.golf_scores
  for all using (auth.uid() = user_id);

create policy "Admins can read all scores" on public.golf_scores
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Anyone can read active charities" on public.charities
  for select using (active = true);

create policy "Admins can manage charities" on public.charities
  for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can manage own charity selection" on public.charity_selections
  for all using (auth.uid() = user_id);

create policy "Anyone can read published draws" on public.draws
  for select using (status = 'published');

create policy "Admins can manage draws" on public.draws
  for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can read own draw results" on public.draw_results
  for select using (auth.uid() = user_id);

create policy "Admins can manage draw results" on public.draw_results
  for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create index idx_golf_scores_user_id on public.golf_scores(user_id);
create index idx_golf_scores_played_date on public.golf_scores(played_date);
create index idx_subscriptions_user_id on public.subscriptions(user_id);
create index idx_subscriptions_status on public.subscriptions(status);
create index idx_draw_results_draw_id on public.draw_results(draw_id);
create index idx_draw_results_user_id on public.draw_results(user_id);
create index idx_draws_status on public.draws(status);

insert into public.charities (name, description, website, featured, active) values
  ('Irish Cancer Society', 'Supporting people affected by cancer in Ireland through patient care, research and advocacy.', 'https://www.cancer.ie', true, true),
  ('Simon Community', 'Tackling homelessness through housing, healthcare and support for those most in need.', 'https://www.simon.ie', true, true),
  ('Pieta House', 'Providing free, therapeutic services to people in suicidal distress and those affected by self-harm.', 'https://www.pieta.ie', true, true),
  ('ISPCC Childline', 'Protecting children from abuse and offering support to young people in Ireland.', 'https://www.ispcc.ie', false, true),
  ('Trócaire', 'Working globally to tackle poverty and injustice, supporting communities affected by crisis.', 'https://www.trocaire.org', false, true);
