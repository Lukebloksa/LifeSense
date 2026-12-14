-- Prejmenovani primarnich klicu na <tabulka>_id.
-- RENAME COLUMN jen zmeni nazev sloupce: data, AUTO_INCREMENT i cizi klice zustanou.
ALTER TABLE user_entity RENAME COLUMN id TO user_id;

ALTER TABLE sensor_entity RENAME COLUMN id TO sensor_id;

ALTER TABLE measurement_entity RENAME COLUMN id TO measurement_id;

ALTER TABLE measurement_summary_entity RENAME COLUMN id TO measurement_summary_id;
