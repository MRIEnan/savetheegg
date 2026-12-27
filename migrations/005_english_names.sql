-- গেম ইংরেজি হলো, তাই নিজে না বাছা (চরিত্রের) নামগুলোও ইংরেজি। খেলোয়াড়দের নিজের লেখা নামে হাত পড়ে না
update players set name = case name when 'বাবলু' then 'Bablu' when 'টুনি' then 'Tuni' when 'নানা' then 'Nana' when 'শাপলা' then 'Shapla' else 'Montu' end
  where name in ('বাবলু', 'টুনি', 'নানা', 'শাপলা', 'মন্টু');
update matches set crew = (select jsonb_agg(p || case p->>'name' when 'বাবলু' then '{"name":"Bablu"}' when 'টুনি' then '{"name":"Tuni"}' when 'নানা' then '{"name":"Nana"}' when 'শাপলা' then '{"name":"Shapla"}' when 'মন্টু' then '{"name":"Montu"}' else '{}' end::jsonb order by i)
  from jsonb_array_elements(crew) with ordinality as t(p, i)) where jsonb_array_length(crew) > 0;
