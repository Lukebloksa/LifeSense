package com.example.lifesense.mappers;

import com.example.lifesense.entity.SensorEntity;
import com.example.lifesense.models.form.SensorFormModel;
import com.example.lifesense.models.view.SensorViewModel;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface SensorMapper {

    SensorViewModel toViewModel(SensorEntity sensor);

    List<SensorViewModel> toViewModels(List<SensorEntity> sensors);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    SensorEntity toEntity(SensorFormModel sensor);
}
