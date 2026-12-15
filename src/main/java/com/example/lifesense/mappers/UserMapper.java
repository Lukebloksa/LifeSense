package com.example.lifesense.mappers;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.models.form.UserFormModel;
import com.example.lifesense.models.view.AccountViewModel;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "apiKey", ignore = true)
    UserEntity toEntity(UserFormModel user);

    AccountViewModel toAccountViewModel(UserEntity user, long sensorCount, long measurementCount);
}
