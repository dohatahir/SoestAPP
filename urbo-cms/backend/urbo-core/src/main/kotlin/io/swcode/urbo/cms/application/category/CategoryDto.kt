package io.swcode.urbo.cms.application.category

import io.swcode.urbo.cms.application.shared.image.localization.LocalizationDto
import io.swcode.urbo.cms.application.shared.image.localization.toDto
import io.swcode.urbo.cms.domain.model.category.Category
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.Icon
import io.swcode.urbo.cms.domain.model.category.group.CategoryGroup
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Size
import java.util.*

data class CategoryResponseDto(
    val id: UUID,
    val localizedNames: List<LocalizationDto>,
    val sourceCategories: List<UUID>,
    val customIcon: CustomIconDto?,
    val type: CategoryType,
    val categoryGroup: CategoryGroupResponseDto?,
    val colors: CategoryColorsDto?
) {
    companion object {
        fun fromEntity(entity: Category): CategoryResponseDto {
            return CategoryResponseDto(
                id = entity.id,
                localizedNames = entity.localizedNames.map { it.toDto() },
                sourceCategories = entity.sourceCategories.map { it.id },
                customIcon = entity.icon?.let {
                    CustomIconDto(it.filename)
                },
                type = entity.type,
                categoryGroup = entity.categoryGroup?.let { CategoryGroupResponseDto.fromEntity(it) },
                colors = entity.colors?.let { CategoryColorsDto(it.lightThemeHex, it.darkThemeHex) },
            )
        }
    }
}

data class CategoryColorsDto(
    @field:Size(min = 7, max = 7) @field:Pattern(
        regexp = "^#[0-9a-fA-F]{6}$",
        message = "Invalid hex color format"
    )
    val lightThemeHexColor: String,
    @field:Size(min = 7, max = 7) @field:Pattern(
        regexp = "^#[0-9a-fA-F]{6}$",
        message = "Invalid hex color format"
    )
    val darkThemeHexColor: String
)

data class CategoryGroupResponseDto(
    val id: UUID,
    val type: CategoryType,
    val localizedNames: List<LocalizationDto>,
    val icon: CustomIconDto?,
    val sortOrder: Int,
    val colors: CategoryColorsDto?
) {
    companion object {
        fun fromEntity(entity: CategoryGroup): CategoryGroupResponseDto {
            return CategoryGroupResponseDto(
                id = entity.id,
                localizedNames = entity.localizedNames.map { it.toDto() },
                type = entity.type,
                icon = entity.icon?.let { CustomIconDto(it.filename) },
                sortOrder = entity.sortOrder,
                colors = entity.colors?.let { CategoryColorsDto(it.lightThemeHex, it.darkThemeHex) }
            )
        }
    }
}

data class CategoryCreateDto(
    @field:Valid val localizedNames: List<LocalizationDto>,
    val type: CategoryType,
    val categoryGroupId: UUID? = null,
    @field:Valid val colors: CategoryColorsDto? = null
)

@Deprecated("Replaced by CustomIcon, remove after migrating to customIcon")
data class IconDto(@field:Size(min = 1, max = 50) @field:NotBlank val key: String)

data class CategoryUpdateDto(
    @field:Valid val localizedNames: List<LocalizationDto>,
    @field:Size(max = 100) val filename: String?,
    val sourceCategories: List<UUID>,
    val categoryGroupId: UUID? = null,
    @field:Valid val colors: CategoryColorsDto? = null
)

data class CustomIconDto(
    @field:Size(min = 1, max = 50) @field:NotBlank val filename: String
) {
    fun toDomain(): Icon {
        return Icon(filename)
    }
}

data class CategoryGroupCreateDto(
    val type: CategoryType,
    @field:Valid val localizedNames: List<LocalizationDto>,
    val sortOrder: Int
) {
    fun toEntity(): CategoryGroup {
        return CategoryGroup(
            UUID.randomUUID(),
            type,
            localizedNames.map { it.toLocalization() },
            icon = null,
            sortOrder = sortOrder
        )
    }
}

data class CategoryGroupUpdateDto(
    @field:Valid val localizedNames: List<LocalizationDto>,
    @field:Valid val icon: CustomIconDto?,
    @field:Valid val colors: CategoryColorsDto? = null
) {
}

data class CategoryUpdateOrderDto(
    val id: UUID,
    val order: Int
)

data class CategoryGroupUpdateOrderDto(
    val id: UUID,
    val order: Int
)

data class SourceCategoryResponse(
    val id: UUID,
    val name: String,
    val apiSource: String
)
