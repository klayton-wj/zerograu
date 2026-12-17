-- =============================================================================
-- Zero Grau Bebidas — configuração inicial
-- Roda com `supabase db reset` (local) ou cole no SQL Editor do projeto, DEPOIS das migrations.
-- Categorias e produtos vêm de supabase/catalogo_zerograu.sql (gerado por scripts/montar-demo.py).
-- =============================================================================

update public.settings set
  store_name = 'Zero Grau Bebidas',
  whatsapp_number = null,          -- preencha no painel: só dígitos com DDI, ex.: 5511999999999
  instagram_handle = null,
  wholesale_min_first_order_cents = 30000,
  wholesale_min_reorder_cents = 30000,
  pickup_enabled = true,
  pickup_address = 'São Paulo - SP (combinar pelo WhatsApp)';

-- Feriados nacionais (complete com os municipais de São Paulo)
insert into public.holidays (day, name) values
  ('2026-12-25', 'Natal'),
  ('2027-01-01', 'Confraternização Universal'),
  ('2027-03-26', 'Sexta-feira Santa'),
  ('2027-04-21', 'Tiradentes'),
  ('2027-05-01', 'Dia do Trabalho'),
  ('2027-09-07', 'Independência'),
  ('2027-10-12', 'Nossa Senhora Aparecida'),
  ('2027-11-02', 'Finados'),
  ('2027-11-15', 'Proclamação da República'),
  ('2027-11-20', 'Dia Nacional de Zumbi e da Consciência Negra'),
  ('2027-12-25', 'Natal')
on conflict do nothing;

