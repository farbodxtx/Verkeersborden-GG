INSERT INTO verkeersborden_tag (slug, label_nl, label_en, sort_order) VALUES
  ('highway',  'Snelweg / autoweg',        'Highway / motorway', 1),
  ('street',   'Straat / stedelijk',      'Street / urban',     2),
  ('square',   'Plein',                    'Square',             3),
  ('exit',     'Afrit',                    'Exit / ramp',        4),
  ('deadend',  'Doodlopende weg',          'Dead end / cul-de-sac', 5)
ON CONFLICT (slug) DO NOTHING;
