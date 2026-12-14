-- Indexy pro rychlejsi dotazy nad casovymi daty mereni.
-- Pouze pridava indexy: data v tabulkach se nijak nemeni.

-- Posledni mereni senzoru a grafy: WHERE sensor_id = ? ORDER BY measured_at DESC
CREATE INDEX idx_measurement_sensor_time ON measurement_entity (sensor_id, measured_at);

-- Hodinovy souhrn: WHERE measured_at >= ...
CREATE INDEX idx_measurement_time ON measurement_entity (measured_at);

-- Tydenni graf: WHERE sensor_id = ? AND measured_at_per_hour >= ...
CREATE INDEX idx_summary_sensor_hour ON measurement_summary_entity (sensor_id, measured_at_per_hour);
