package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.steleconfiguration.DisplayOrientation
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.util.UUID

data class UpdateSteleConfigurationDto(
    @field:NotBlank
    @field:Size(max = 100, message = "Name must be at most 100 characters.")
    val name: String,

    val displayOrientation: DisplayOrientation = DisplayOrientation.PORTRAIT,

    @field:Valid
    @field:NotNull
    val ticker: TickerConfigurationDto,

    @field:Valid
    @field:NotNull
    val screensaver: CreateScreensaverDto,

    @field:Valid
    val appearance: AppearanceDto = AppearanceDto(),

    @field:Valid
    val widgets: List<WidgetDto> = emptyList(),

    @field:Valid
    val contentPages: List<ContentPageRequestDto> = emptyList(),
) {
    fun toEntity(id: UUID): SteleConfiguration {
        return SteleConfiguration(
            id = id,
            name = name,
            displayOrientation = displayOrientation,
            ticker = ticker.toEntity(),
            screensaver = screensaver.toEntity(),
            appearance = appearance.toEntity(),
            widgets = widgets.map { it.toEntity() }.toMutableList(),
            contentPages = contentPages.map { it.toEntity() }.toMutableList()
        )
    }
}
