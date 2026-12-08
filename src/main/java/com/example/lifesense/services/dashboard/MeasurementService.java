package com.example.lifesense.services.dashboard;

import com.example.lifesense.entity.MeasurementEntity;
import com.example.lifesense.entity.MeasurementSummaryEntity;

import java.util.List;

public interface MeasurementService {
    /*
     * Gets latest measurements for every sensor.
     */
    MeasurementEntity getLatestMeasurements(String userId, String sensorId);

    /*
     * Gets weekly measurements from sensor
     */
    List<MeasurementSummaryEntity> getWeeklyMeasurements(String userId, String sensorId);

    /*
     * Calculates measurement summary for a given user and sensor.
     */
    void getMeasurementSummary();
}
