package com.example.lifesense.mappers;

import com.example.lifesense.entity.MeasurementEntity;
import com.example.lifesense.entity.MeasurementSummaryEntity;
import com.example.lifesense.models.view.MeasurementSummaryViewModel;
import com.example.lifesense.models.view.MeasurementViewModel;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MeasurementMapper {

    @Mapping(target = "sensorId", source = "sensorId.id")
    MeasurementViewModel toViewModel(MeasurementEntity measurement);

    @Mapping(target = "sensorId", source = "sensorId.id")
    MeasurementSummaryViewModel toSummaryViewModel(MeasurementSummaryEntity summary);

    List<MeasurementSummaryViewModel> toSummaryViewModels(List<MeasurementSummaryEntity> summaries);
}
