package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.cms.search.meili.api.SearchIndexedDto
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.stele.domain.Widget
import io.swcode.urbo.stele.domain.WidgetGeometry
import io.swcode.urbo.stele.domain.steleconfiguration.ContentPage
import io.swcode.urbo.stele.domain.steleconfiguration.ContentPageType
import io.swcode.urbo.stele.domain.steleconfiguration.DisplayOrientation
import io.swcode.urbo.stele.domain.steleconfiguration.LocalizedPageContent
import io.swcode.urbo.stele.domain.steleconfiguration.ScreenSaverSlide
import io.swcode.urbo.stele.domain.steleconfiguration.Screensaver
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfiguration
import io.swcode.urbo.stele.domain.steleconfiguration.TickerConfiguration
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.util.UUID

data class SteleConfigurationResponseDto(
    val id: UUID,
    val name: String,
    val displayOrientation: DisplayOrientation,
    val ticker: TickerConfigurationResponseDto,
    val screensaver: ScreensaverResponseDto,
    val appearance: AppearanceDto,
    val widgets: List<WidgetResponseDto>,
    val contentPages: List<ContentPageResponseDto>,
) : SearchIndexedDto {
    companion object {
        fun fromEntity(steleConfiguration: SteleConfiguration): SteleConfigurationResponseDto {
            return SteleConfigurationResponseDto(
                id = steleConfiguration.id,
                name = steleConfiguration.name,
                displayOrientation = steleConfiguration.displayOrientation,
                screensaver = ScreensaverResponseDto.fromDomain(steleConfiguration.screensaver),
                ticker = TickerConfigurationResponseDto.fromEntity(steleConfiguration.ticker),
                appearance = AppearanceDto.fromEntity(steleConfiguration.appearance),
                widgets = steleConfiguration.widgets.map { WidgetResponseDto.fromEntity(it) },
                contentPages = steleConfiguration.contentPages
                    .mapIndexed { index, page -> ContentPageResponseDto.fromEntity(page, index) }
            )
        }
    }
}

data class CreateSteleConfigurationDto(
    @field:NotBlank
    @field:Size(max = 100, message = "Name must be at most 100 characters.")
    val name: String,

    val displayOrientation: DisplayOrientation,

    @field:Valid @field:NotNull
    val ticker: TickerConfigurationDto,

    @field:Valid @field:NotNull
    val screensaver: CreateScreensaverDto,

    @field:Valid
    val appearance: AppearanceDto = AppearanceDto(),

    @field:Valid
    val widgets: List<WidgetDto> = emptyList(),

    @field:Valid
    val contentPages: List<ContentPageRequestDto> = emptyList(),
) {
    fun toEntity(): SteleConfiguration =
        SteleConfiguration(
            name = name,
            ticker = ticker.toEntity(),
            screensaver = screensaver.toEntity(),
            appearance = appearance.toEntity(),
            widgets = widgets.map { it.toEntity() }.toMutableList(),
            contentPages = contentPages.map { it.toEntity() }.toMutableList()
        )
}

data class TickerConfigurationResponseDto(
    val enabled: Boolean,
    val filter: String
) {
    companion object {
        fun fromEntity(ticker: TickerConfiguration) =
            TickerConfigurationResponseDto(enabled = ticker.enabled, filter = ticker.filter)
    }
}

data class ScreensaverResponseDto(
    val slideDurationSeconds: Long,
    val selections: List<FolderSelectionResponseDto>
) {
    companion object {
        fun fromDomain(screensaver: Screensaver): ScreensaverResponseDto {
            return ScreensaverResponseDto(
                screensaver.slideDuration.toSeconds(),
                screensaver.folderSelections.mapIndexed { idx, sel ->
                    FolderSelectionResponseDto(
                        sel.folderId,
                        sel.takeCount,
                        idx
                    )
                }
            )
        }
    }
}

data class FolderSelectionResponseDto(
    val folderId: UUID,
    val takeCount: Int,
    val position: Int
)

data class ScreensaverPlaylistResponseDto(
    val slideDurationSeconds: Long,
    val slides: List<SlideResponseDto>
) {
    companion object {
        fun fromDomain(config: SteleConfiguration, playlist: List<ScreenSaverSlide>): ScreensaverPlaylistResponseDto {
            return ScreensaverPlaylistResponseDto(
                slideDurationSeconds = config.screensaver.slideDuration.seconds,
                slides = playlist.map(SlideResponseDto::fromEntity)
            )
        }
    }
}

data class WidgetResponseDto(
    val id: UUID,
    val geometry: WidgetGeometry,
    val position: Int,
    val type: String,
    val filter: String
) {
    companion object {
        fun fromEntity(widget: Widget): WidgetResponseDto {
            return WidgetResponseDto(
                id = widget.id,
                geometry = widget.geometry,
                position = widget.position,
                type = widget.type,
                filter = widget.filter
            )
        }
    }
}

data class ContentPageTranslationRequestDto(
    @field:NotNull
    val language: Language,

    @field:NotBlank
    val title: String,

    @field:NotBlank
    val contentHtml: String,
)

data class ContentPageRequestDto(
    @field:NotNull
    val type: ContentPageType,

    @field:Valid
    @field:Size(min = 1, message = "At least one translation is required.")
    val pageTranslations: List<ContentPageTranslationRequestDto>,
) {
    fun toEntity(): ContentPage =
        ContentPage(
            type = type,
            translations = pageTranslations.map {
                LocalizedPageContent(
                    language = it.language,
                    title = it.title,
                    contentHtml = it.contentHtml
                )
            }.toMutableList()
        )
}

data class ContentPageTranslationResponseDto(
    val language: Language,
    val title: String,
    val contentHtml: String,
)

data class ContentPageResponseDto(
    val id: UUID,
    val type: ContentPageType,
    val position: Int,
    val pageTranslations: List<ContentPageTranslationResponseDto>,
) {
    companion object {
        fun fromEntity(page: ContentPage, position: Int): ContentPageResponseDto =
            ContentPageResponseDto(
                id = page.id,
                type = page.type,
                position = position,
                pageTranslations = page.translations.map {
                    ContentPageTranslationResponseDto(
                        language = it.language,
                        title = it.title,
                        contentHtml = it.contentHtml
                    )
                }
            )
    }
}
