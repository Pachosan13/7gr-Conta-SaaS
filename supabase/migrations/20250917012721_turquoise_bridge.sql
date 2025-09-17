```sql
-- ISR (tramos vigentes de referencia; puedes ajustar si cambia normativa)
insert into public.rule_isr_tramo(valid_from, valid_to, bracket_min, bracket_max, rate, fixed_amount) values
 ('2020-01-01', null, 0,      11000, 0.00, 0),
 ('2020-01-01', null, 11000,  50000, 0.15, 0),
 ('2020-01-01', null, 50000,  1000000000, 0.25, 5850)
on conflict do nothing;

-- CSS (empleado y empleador) — valores de referencia
insert into public.rule_css_rate(valid_from, valid_to, employee_pct, employer_pct) values
 ('2020-01-01', null, 0.0975, 0.1225)
on conflict do nothing;

-- Seguro Educativo — referencia
insert into public.rule_edu_rate(valid_from, valid_to, employee_pct, employer_pct) values
 ('2020-01-01', null, 0.0125, 0.015)
on conflict do nothing;

-- Horas extra (multiplicadores de referencia)
insert into public.rule_overtime(valid_from, valid_to, kind, multiplier) values
 ('2020-01-01', null, 'daytime', 1.25),
 ('2020-01-01', null, 'night', 1.50),
 ('2020-01-01', null, 'prolonged_night', 1.75),
 ('2020-01-01', null, 'rest_holiday', 2.00)
on conflict do nothing;

-- 13er mes (3 cuotas fijas cada año; se puede rellenar para el año actual)
insert into public.rule_thirteenth(year, installment, due_date) values
 (extract(year from now())::int, 1, make_date(extract(year from now())::int, 4, 15)),
 (extract(year from now())::int, 2, make_date(extract(year from now())::int, 8, 15)),
 (extract(year from now())::int, 3, make_date(extract(year from now())::int, 12, 15))
on conflict do nothing;

-- Config por sucursal (defaults)
-- Se crea fila cuando la sucursal se use por primera vez
```