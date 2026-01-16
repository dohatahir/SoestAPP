package io.swcode.urbo.stele.domain.steleconfiguration

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.testutil.SteleTestDataProvider
import io.swcode.urbo.testsupport.BaseTest
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Duration
import java.util.UUID

class SteleConfigurationServiceTest : BaseTest() {

    @Autowired
    private lateinit var service: SteleConfigurationService

    @Autowired
    private lateinit var configRepo: SteleConfigurationRepository

    @Autowired
    private lateinit var data: SteleTestDataProvider

    private lateinit var folderA: UUID
    private lateinit var folderB: UUID
    private lateinit var baseConfig: SteleConfiguration

    @BeforeEach
    fun setUp() {
        folderA = data.folder(name = "Folder A", description = "A").id
        folderB = data.folder(name = "Folder B", description = "B").id

        data.slides(
            folderId = folderA,
            count = 4,
            baseName = "a",
            baseUrl = "https://example.com",
            mediaType = "image/jpeg",
            ext = "jpg"
        )
        data.slides(
            folderId = folderB,
            count = 3,
            baseName = "b",
            baseUrl = "https://example.com",
            mediaType = "image/jpeg",
            ext = "jpg"
        )

        baseConfig = data.createSteleConfiguration(
            name = "Base CFG",
            tickerEnabled = true,
            tickerFilter = "category:news",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 1,
            folderId = folderA,
            takeCount = 2
        )
    }

    @Test
    fun `createSteleConfiguration should persist entity`() {
        val cfg = SteleConfiguration(
            id = UUID.randomUUID(),
            name = "Created CFG",
            ticker = TickerConfiguration(enabled = false, filter = "category:created"),
            screensaver = Screensaver(
                id = UUID.randomUUID(),
                slideDuration = Duration.ofSeconds(7)
            ).apply {
                replaceFolderSelections(listOf(FolderSelection(folderId = folderB, takeCount = 2)))
            },
            widgets = mutableListOf()
        )

        val saved = service.createSteleConfiguration(cfg)

        val roundTrip = configRepo.findById(saved.id).orElseThrow()
        roundTrip.name shouldBe "Created CFG"
        roundTrip.ticker.enabled shouldBe false
        roundTrip.screensaver.folderSelections shouldHaveSize 1
        roundTrip.screensaver.folderSelections.first().folderId shouldBe folderB
        roundTrip.screensaver.folderSelections.first().takeCount shouldBe 2
    }

    @Test
    fun `updateSteleConfiguration should mutate existing entity`() {
        val updated = SteleConfiguration(
            id = baseConfig.id,
            name = "Updated CFG",
            ticker = TickerConfiguration(enabled = false, filter = "category:updated"),
            screensaver = Screensaver(
                id = UUID.randomUUID(),
                slideDuration = Duration.ofSeconds(9)
            ).apply {
                replaceFolderSelections(listOf(FolderSelection(folderId = folderA, takeCount = 3)))
            },
            widgets = mutableListOf()
        )

        val result = service.updateSteleConfiguration(baseConfig.id, updated)

        result.name shouldBe "Updated CFG"
        result.ticker.enabled shouldBe false
        result.ticker.filter shouldBe "category:updated"
        result.screensaver.slideDuration.seconds shouldBe 9
        result.screensaver.folderSelections shouldHaveSize 1
        result.screensaver.folderSelections.first().takeCount shouldBe 3
    }

    @Test
    fun `getSteleConfigurationById should return entity`() {
        val found = service.getSteleConfigurationById(baseConfig.id)
        found.id shouldBe baseConfig.id
        found.name shouldBe "Base CFG"
    }

    @Test
    fun `getSteleConfigurationById should throw when not found`() {
        val ex = shouldThrow<UrboException> {
            service.getSteleConfigurationById(UUID.randomUUID())
        }
        ex.errorType shouldBe ErrorType.RESOURCE_NOT_FOUND
    }

    @Test
    fun `getAllSteleConfigurations should page through configs`() {
        data.createSteleConfiguration(name = "Second CFG", folderId = folderB, takeCount = 1)

        val page = service.getAllSteleConfigurations(org.springframework.data.domain.PageRequest.of(0, 10))
        page.totalElements shouldBe 2
    }

    @Test
    fun `deleteSteleConfiguration should remove entity`() {
        service.deleteSteleConfiguration(baseConfig.id)

        val ex = shouldThrow<UrboException> {
            service.getSteleConfigurationById(baseConfig.id)
        }
        ex.errorType shouldBe ErrorType.RESOURCE_NOT_FOUND
    }

    @Test
    fun `buildScreensaverPlaylist should follow selections and wrap within Folder A on second occurrence`() {
        val cfg = data.createSteleConfiguration(
            name = "Playlist CFG",
            tickerEnabled = false,
            tickerFilter = "",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 0
        ).apply {
            screensaver.replaceFolderSelections(
                listOf(
                    FolderSelection(folderId = folderA, takeCount = 2),
                    FolderSelection(folderId = folderB, takeCount = 2),
                    FolderSelection(folderId = folderA, takeCount = 2),
                )
            )
        }

        val playlist = service.buildScreensaverPlaylist(cfg.id)

        val urls = playlist.map { it.mediaFile.url }
        urls.shouldContainExactly(
            listOf(
                "https://example.com/a1.jpg",
                "https://example.com/a2.jpg",
                "https://example.com/b1.jpg",
                "https://example.com/b2.jpg",
                "https://example.com/a3.jpg",
                "https://example.com/a4.jpg"
            )
        )
    }

    @Test
    fun `buildScreensaverPlaylist should wrap within a single folder when takeCount exceeds slides`() {
        val folderC = data.folder(name = "Solo", description = "single").id
        data.slides(
            folderId = folderC,
            count = 3,
            baseName = "s",
            baseUrl = "https://example.com",
            mediaType = "image/jpeg",
            ext = "jpg"
        )

        val cfg = data.createSteleConfiguration(
            name = "Wrap Solo",
            tickerEnabled = false,
            tickerFilter = "",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 0,
            folderId = folderC,
            takeCount = 5
        )

        val playlist = service.buildScreensaverPlaylist(cfg.id)
        val urls = playlist.map { it.mediaFile.url }

        urls.shouldContainExactly(
            listOf(
                "https://example.com/s1.jpg",
                "https://example.com/s2.jpg",
                "https://example.com/s3.jpg",
                "https://example.com/s1.jpg",
                "https://example.com/s2.jpg"
            )
        )
    }

    @Test
    fun `buildScreensaverPlaylist should skip empty selections gracefully`() {
        val emptyFolder = data.folder(name = "Empty", description = null).id

        val cfg = data.createSteleConfiguration(
            name = "Skip Empty",
            tickerEnabled = false,
            tickerFilter = "",
            slideDuration = Duration.ofSeconds(5),
            widgetCount = 0,
            folderId = folderA,
            takeCount = 1
        ).apply {
            screensaver.replaceFolderSelections(
                listOf(
                    FolderSelection(folderId = emptyFolder, takeCount = 3),
                    FolderSelection(folderId = folderA, takeCount = 2)
                )
            )
        }

        val playlist = service.buildScreensaverPlaylist(cfg.id)
        val urls = playlist.map { it.mediaFile.url }

        urls.shouldContainExactly(
            listOf(
                "https://example.com/a1.jpg",
                "https://example.com/a2.jpg"
            )
        )
    }
}
