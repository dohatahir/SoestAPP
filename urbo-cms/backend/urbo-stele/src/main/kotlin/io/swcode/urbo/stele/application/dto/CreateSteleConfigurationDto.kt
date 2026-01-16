package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.Widget
import io.swcode.urbo.stele.domain.WidgetGeometry
import io.swcode.urbo.stele.domain.steleconfiguration.FolderSelection
import io.swcode.urbo.stele.domain.steleconfiguration.Screensaver
import io.swcode.urbo.stele.domain.steleconfiguration.TickerConfiguration
import jakarta.validation.Valid
import jakarta.validation.constraints.*
import java.time.Duration
import java.util.*

data class CreateScreensaverDto(
    @field:Min(1)
    val slideDurationSeconds: Long,

    @field:Valid
    @field:NotEmpty(message = "At least one folder selection is required.")
    val selections: List<CreateFolderSelectionDto>
) {
    fun toEntity(): Screensaver =
        Screensaver(
            slideDuration = Duration.ofSeconds(slideDurationSeconds),
            folderSelections = selections
                .map { FolderSelection(folderId = it.folderId, takeCount = it.takeCount) }
                .toMutableList()
        )
}

data class CreateFolderSelectionDto(
    @field:NotNull
    val folderId: UUID,

    @field:Min(value = 1, message = "takeCount must be at least 1.")
    val takeCount: Int
)

data class TickerConfigurationDto(
    val enabled: Boolean,

    @field:Size(max = 500, message = "Filter must be at most 500 characters.")
    val filter: String
) {
    fun toEntity(): TickerConfiguration {
        return TickerConfiguration(
            enabled = enabled,
            filter = filter
        )
    }
}

data class WidgetDto(
    @field:NotNull
    val geometry: WidgetGeometry,

    @field:Min(value = 0, message = "Position must be at least 0.")
    val position: Int,

    @field:NotBlank
    @field:Size(max = 50, message = "Type must be at most 50 characters.")
    val type: String,

    @field:Size(max = 5000, message = "Filter must be at most 5000 characters.")
    val filter: String
) {
    fun toEntity(): Widget {
        return Widget(
            id = UUID.randomUUID(),
            geometry = geometry,
            position = position,
            type = type,
            filter = filter
        )
    }
}
