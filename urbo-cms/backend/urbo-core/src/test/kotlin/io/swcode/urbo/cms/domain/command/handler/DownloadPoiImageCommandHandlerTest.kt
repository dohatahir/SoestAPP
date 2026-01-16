package io.swcode.urbo.cms.domain.command.handler

import io.kotest.matchers.shouldBe
import io.mockk.clearMocks
import io.mockk.every
import io.swcode.urbo.testsupport.BaseTest
import io.swcode.urbo.cms.domain.command.DownloadPoiImageCommand
import io.swcode.urbo.cms.domain.model.poi.PoiRepository
import io.swcode.urbo.cms.domain.model.shared.Image
import io.swcode.urbo.cms.domain.model.shared.ImageFile
import io.swcode.urbo.core.api.image.ImageProcessingAdapter
import io.swcode.urbo.core.api.image.ImageProcessingFileDto
import io.swcode.urbo.core.api.image.ImageProcessingResult
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import testUtil.createNewPoi

class DownloadPoiImageCommandHandlerTest : BaseTest() {

    @Autowired
    private lateinit var poiRepository: PoiRepository


    @Autowired
    private lateinit var imageProcessingAdapterMock: ImageProcessingAdapter

    @Autowired
    private lateinit var handler: DownloadPoiImageCommandHandler

    private val imageProcessingResult =
        ImageProcessingResult("test", ImageProcessingFileDto("image.jpg", 100, 100), null)

    @BeforeEach
    fun setup() {
        every { imageProcessingAdapterMock.downloadAndProcessImage(any()) } returns imageProcessingResult
    }

    @AfterEach
    fun cleanup() {
        clearMocks(imageProcessingAdapterMock)
    }

    @Test
    fun `should download and process image for poi`() {
        // Given
        val poi = poiRepository.save(createNewPoi())

        val imageSource = "https://example.com/image.jpg"
        val image = Image(imageSource)
        val command = DownloadPoiImageCommand(poi.id, image)

        handler.handle(command)
        poi.image!!.source shouldBe imageSource
        poi.image!!.thumbnail shouldBe ImageFile("image.jpg", 100, 100)
    }
}
