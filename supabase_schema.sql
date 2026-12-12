-- Tabel tenants untuk Pendaftaran Tenant Drama Musikal Adisuara Gadjah Mada 2026
create table if not exists tenants (
  id uuid default gen_random_uuid() primary key,
  nama text not null,
  telp text not null,
  brand text not null,
  produk text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table tenants enable row level security;

-- Policy allow public insert and read
create policy "Allow public insert tenants" on tenants for insert with check (true);
create policy "Allow public read tenants" on tenants for select using (true);
