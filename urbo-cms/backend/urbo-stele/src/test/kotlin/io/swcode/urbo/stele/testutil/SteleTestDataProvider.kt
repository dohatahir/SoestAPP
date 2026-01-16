package io.swcode.urbo.stele.testutil

import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.stele.application.dto.*
import io.swcode.urbo.stele.application.dto.MediaDto
import io.swcode.urbo.stele.application.dto.AppearanceDto
import io.swcode.urbo.stele.domain.Stele
import io.swcode.urbo.stele.domain.SteleRepository
import io.swcode.urbo.stele.domain.Widget
import io.swcode.urbo.stele.domain.WidgetGeometry
import io.swcode.urbo.stele.domain.contact.Contact
import io.swcode.urbo.stele.domain.contact.ContactRepository
import io.swcode.urbo.stele.domain.slidefolder.SlideFolder
import io.swcode.urbo.stele.domain.slidefolder.SlideFolderRepository
import io.swcode.urbo.stele.domain.slidefolder.SlideFolderService
import io.swcode.urbo.stele.domain.steleconfiguration.*
import io.swcode.urbo.stele.domain.steleconfiguration.Media
import org.springframework.stereotype.Component
import java.time.Duration
import java.util.UUID

@Component
class SteleTestDataProvider(
    private val steleConfigurationRepository: SteleConfigurationRepository,
    private val steleRepository: SteleRepository,
    private val slideFolderRepository: SlideFolderRepository,
    private val slideFolderService: SlideFolderService,
    private val contactRepository: ContactRepository,
) {

    fun createSteleConfiguration(
        name: String = "Test Stele Configuration",
        tickerEnabled: Boolean = true,
        tickerFilter: String = "category:news",
        slideDuration: Duration = Duration.ofSeconds(5),
        widgetCount: Int = 1,
        folderId: UUID? = null,
        takeCount: Int = 3,
        appearance: Appearance = createAppearance(),
        contentPages: MutableList<ContentPage> = defaultContentPages()
    ): SteleConfiguration {
        val folder = folderId?.let {
            slideFolderRepository.findById(it).orElseThrow()
        } ?: createTestFolder(name = "Test Folder")

        val screensaver = createScreensaverWithSelections(
            slideDuration = slideDuration,
            selections = listOf(folder to takeCount)
        )

        return steleConfigurationRepository.saveAndFlush(
            SteleConfiguration(
                id = UUID.randomUUID(),
                name = name,
                ticker = TickerConfiguration(enabled = tickerEnabled, filter = tickerFilter),
                screensaver = screensaver,
                appearance = appearance,
                widgets = createWidgets(widgetCount),
                contentPages = contentPages
            )
        )
    }

    fun contact(
        name: String,
        number: String? = null,
        mobileNumber: String? = null,
        email: String? = null,
        office: String? = null,
        officeTimes: String? = null,
        description: String? = null,
        shortDescription: String = "short desc",
    ): Contact = contactRepository.save(
        Contact(
            name = name,
            number = number,
            mobileNumber = mobileNumber,
            email = email,
            office = office,
            officeTimes = officeTimes,
            description = description,
            shortDescription = shortDescription,
        )
    )


    fun defaultContentPages(): MutableList<ContentPage> =
        mutableListOf(
            ContentPage(
                type = ContentPageType.HELP,
                translations = mutableListOf(
                    LocalizedPageContent(
                        language = Language.EN,
                        title = "Help",
                        contentHtml = "<p>Help EN</p>"
                    ),
                    LocalizedPageContent(
                        language = Language.DE,
                        title = "Hilfe",
                        contentHtml = "<p>Hilfe DE</p>"
                    )
                )
            )
        )


    fun createAppearance(
        logoTopRight: Media? = createMedia("logo.png", "image/png"),
        backgroundImage: Media? = createMedia("background.jpg", "image/jpeg"),
        sponsorLogos: List<Media> = listOf(
            createMedia("sponsor1.png", "image/png"),
            createMedia("sponsor2.png", "image/png")
        )
    ): Appearance {
        return Appearance(
            logoTopRight = logoTopRight,
            backgroundImage = backgroundImage,
            sponsorLogos = sponsorLogos.toMutableList()
        )
    }

    fun createMedia(
        filename: String = "image.jpg",
        type: String = "image/jpeg",
        url: String = "https://example.com/images/$filename"
    ): Media {
        return Media(
            url = url,
            type = type,
            filename = filename
        )
    }

    fun createStele(
        name: String = "Test Stele",
        latitude: Double = 52.520008,
        longitude: Double = 13.404954,
        steleConfiguration: SteleConfiguration? = null
    ): Stele {
        val config = steleConfiguration ?: createSteleConfiguration()
        return steleRepository.saveAndFlush(
            Stele(
                id = UUID.randomUUID(),
                name = name,
                geolocation = GeoCoordinates(latitude, longitude),
                steleConfiguration = config
            )
        )
    }

    fun folder(name: String = "Folder", description: String? = null): SlideFolder =
        slideFolderRepository.saveAndFlush(SlideFolder(name = name, description = description))

    fun slides(
        folderId: UUID,
        count: Int = 3,
        baseName: String = "img",
        ext: String = "jpg",
        mediaType: String = "image/jpeg",
        baseUrl: String = "https://example.com"
    ): List<UUID> {
        val dtos = (1..count).map { i ->
            CreateSlideDto(
                url = "$baseUrl/$baseName$i.$ext",
                mediaType = mediaType,
                mediaFilename = "$baseName$i.$ext"
            )
        }
        return slideFolderService.addSlidesBatch(folderId, dtos).map { it.id }
    }

    fun createMediaDto(
        filename: String = "image.jpg",
        type: String = "image/jpeg",
        url: String = "https://example.com/images/$filename"
    ): MediaDto {
        return MediaDto(
            url = url,
            type = type,
            filename = filename
        )
    }

    fun createAppearanceDto(
        logoTopRight: MediaDto? = createMediaDto("logo.png", "image/png"),
        backgroundImage: MediaDto? = createMediaDto("background.jpg", "image/jpeg"),
        sponsorLogos: List<MediaDto> = listOf(
            createMediaDto("sponsor1.png", "image/png"),
            createMediaDto("sponsor2.png", "image/png")
        )
    ): AppearanceDto {
        return AppearanceDto(
            logoTopRight = logoTopRight,
            backgroundImage = backgroundImage,
            sponsorLogos = sponsorLogos
        )
    }

    fun createSteleConfigurationDto(
        name: String = "New Stele Configuration",
        tickerEnabled: Boolean = true,
        tickerFilter: String = "category:news",
        slideDurationSeconds: Long = 5,
        folderId: UUID,
        takeCount: Int = 3,
        appearance: AppearanceDto = createAppearanceDto(),
        widgets: List<WidgetDto> = listOf(
            WidgetDto(
                geometry = WidgetGeometry.LANDSCAPE,
                position = 0,
                type = "news",
                filter = "filter"
            )
        ),
        contentPages: List<ContentPageRequestDto> = defaultContentPagesRequestDto()
    ) = CreateSteleConfigurationDto(
        name = name,
        ticker = TickerConfigurationDto(enabled = tickerEnabled, filter = tickerFilter),
        screensaver = CreateScreensaverDto(
            slideDurationSeconds = slideDurationSeconds,
            selections = listOf(CreateFolderSelectionDto(folderId = folderId, takeCount = takeCount))
        ),
        appearance = appearance,
        widgets = widgets,
        contentPages = contentPages,
        displayOrientation = DisplayOrientation.PORTRAIT,
    )

    fun defaultContentPagesRequestDto(): List<ContentPageRequestDto> =
        listOf(
            ContentPageRequestDto(
                type = ContentPageType.HELP,
                pageTranslations = listOf(
                    ContentPageTranslationRequestDto(
                        language = Language.EN,
                        title = "Help",
                        contentHtml = "<p>Help EN</p>"
                    ),
                    ContentPageTranslationRequestDto(
                        language = Language.DE,
                        title = "Hilfe",
                        contentHtml = "<p>Hilfe DE</p>"
                    )
                )
            )
        )

    fun updateSteleConfigurationDto(
        name: String = "Updated Stele Configuration",
        tickerEnabled: Boolean = false,
        tickerFilter: String = "category:updated",
        slideDurationSeconds: Long = 10,
        folderId: UUID,
        takeCount: Int = 2,
        appearance: AppearanceDto = createAppearanceDto(
            logoTopRight = createMediaDto("updated-logo.png", "image/png"),
            backgroundImage = createMediaDto("updated-background.jpg", "image/jpeg"),
            sponsorLogos = listOf(
                createMediaDto("updated-sponsor1.png", "image/png"),
                createMediaDto("updated-sponsor2.png", "image/png"),
                createMediaDto("updated-sponsor3.png", "image/png")
            )
        ),
        widgets: List<WidgetDto> = listOf(
            WidgetDto(
                geometry = WidgetGeometry.SQUARE,
                position = 1,
                type = "updated",
                filter = "category:updated"
            )
        ),
        contentPages: List<ContentPageRequestDto> = defaultUpdatedContentPagesRequestDto()
    ) = UpdateSteleConfigurationDto(
        name = name,
        ticker = TickerConfigurationDto(enabled = tickerEnabled, filter = tickerFilter),
        screensaver = CreateScreensaverDto(
            slideDurationSeconds = slideDurationSeconds,
            selections = listOf(CreateFolderSelectionDto(folderId = folderId, takeCount = takeCount))
        ),
        appearance = appearance,
        widgets = widgets,
        contentPages = contentPages
    )

    fun defaultUpdatedContentPagesRequestDto(): List<ContentPageRequestDto> =
        listOf(
            ContentPageRequestDto(
                type = ContentPageType.HELP,
                pageTranslations = listOf(
                    ContentPageTranslationRequestDto(
                        language = Language.EN,
                        title = "Updated Help",
                        contentHtml = "<p>Updated Help EN</p>"
                    ),
                    ContentPageTranslationRequestDto(
                        language = Language.DE,
                        title = "Aktualisierte Hilfe",
                        contentHtml = "<p>Aktualisierte Hilfe DE</p>"
                    )
                )
            )
        )

    private fun createScreensaverWithSelections(
        slideDuration: Duration,
        selections: List<Pair<SlideFolder, Int>>
    ): Screensaver {
        val s = Screensaver(id = UUID.randomUUID(), slideDuration = slideDuration)
        val mapped = selections.map { (folder, take) ->
            FolderSelection(folderId = folder.id, takeCount = take)
        }
        s.replaceFolderSelections(mapped)
        return s
    }

    private fun createTestFolder(
        name: String = "Test Folder",
        description: String? = "for tests"
    ): SlideFolder =
        slideFolderRepository.saveAndFlush(SlideFolder(name = name, description = description))

    private fun createWidgets(count: Int): MutableList<Widget> =
        (0 until count).map { index ->
            Widget(
                id = UUID.randomUUID(),
                geometry = WidgetGeometry.LANDSCAPE,
                position = index,
                type = "news",
                filter = "filter"
            )
        }.toMutableList()
}
