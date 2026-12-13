do $$ declare u1 uuid := 'c8e7151d-4645-4853-81be-2bede028c468'; u2 uuid := '857d29f8-612b-4ad6-b158-67a5a86b2174'; r text; j jsonb; out text := ''; e text;
begin
  -- donación de u1 (5 USD) y de u2 (2 USD)
  insert into ordenes_paypal (usuario, paquete, lunas, precio, moneda, paypal_order_id) values (u1, 'donacion', 0, 5, 'USD', 'TESTDON1');
  insert into ordenes_paypal (usuario, paquete, lunas, precio, moneda, paypal_order_id) values (u2, 'donacion', 0, 2, 'USD', 'TESTDON2');
  out := out || 'producto=' || (select producto from ordenes_paypal where paypal_order_id='TESTDON1') || E'\n';
  r := acreditar_orden_paypal('TESTDON1', 'TCAP1', 5, 'USD'); out := out || 'acreditar1=' || r || E'\n';
  r := acreditar_orden_paypal('TESTDON1', 'TCAP1', 5, 'USD'); out := out || 'repetir=' || r || E'\n';
  r := acreditar_orden_paypal('TESTDON2', 'TCAP2', 3, 'USD'); out := out || 'monto_malo=' || r || E'\n';
  out := out || 'donante u1=' || es_donante(u1) || ' u2=' || es_donante(u2) || E'\n';
  j := donantes_ranking(); out := out || 'ranking=' || left(j::text, 400) || E'\n';
  out := out || 'tiene_monto=' || (j::text like '%"total"%' or j::text like '%monto%') || E'\n';
  -- herramientas
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  begin perform herramienta_encuentro(); out := out || E'ERROR: no donante pudo usar\n'; exception when others then out := out || 'no_donante=' || sqlerrm || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  j := herramienta_dados('ataque', 'Fuerza', 3, 'ventaja', 15, 'Golpe al guardia'); out := out || 'dados=' || j::text || E'\n';
  out := out || 'verificar=' || left(dados_verificar(j->>'codigo')::text, 200) || E'\n';
  out := out || 'nombres=' || herramienta_nombres('Elfos', 'femenino')::text || E'\n';
  out := out || 'historia=' || left(herramienta_historia('Humanos')::text, 200) || E'\n';
  out := out || 'encuentro=' || herramienta_encuentro()::text || E'\n';
  out := out || 'estado=' || donante_estado()::text || E'\n';
  out := out || 'oculto=' || (donante_visible(false))::text || ' en_ranking=' || (donantes_ranking()::text like '%"pos": 1%') || E'\n';
  -- reembolso de la donación
  r := reembolsar_captura_paypal('TCAP1', 'TREF1', 5); out := out || 'reembolso=' || r || ' donante=' || es_donante(u1) || E'\n';
  -- Pase premium de temporada vencida
  update pase_temporadas set fin = now() - interval '1 minute' where id = 't1';
  out := out || 'cerrados=' || pase_cerrar_paquetes_vencidos() || E'\n';
  begin insert into ordenes_paypal (usuario, paquete, lunas, precio, moneda) values (u2, 'pase_premium_t1', 0, 12, 'USD'); out := out || E'ERROR: vendió premium vencido\n';
  exception when others then out := out || 'premium_vencido=' || sqlerrm || E'\n'; end;
  raise exception 'R %', out;
end $$;
