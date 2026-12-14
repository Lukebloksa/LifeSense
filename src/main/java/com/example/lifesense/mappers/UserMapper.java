package com.example.lifesense.mappers;

import com.example.lifesense.entity.UserEntity;
import com.example.lifesense.models.form.UserFormModel;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "apiKey", ignore = true)
    UserEntity toEntity(UserFormModel user);
}
