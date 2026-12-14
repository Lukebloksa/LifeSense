package com.example.lifesense.services.dashboard;

import com.example.lifesense.models.view.MeasurementSummaryViewModel;
import com.example.lifesense.models.view.MeasurementViewModel;

import java.util.List;

public interface MeasurementService {
    /*
     * Gets latest measurement of a sensor that belongs to the logged in user.
     */
    MeasurementViewModel getLatestMeasurement(String userEmail, String sensorId);

    /*
     * Gets weekly measurements from sensor
     */
    List<MeasurementSummaryViewModel> getWeeklyMeasurements(String userEmail, String sensorId);

    /*
     * Calculates measurement summary for a given user and sensor.
     */
    void getMeasurementSummary();
}
