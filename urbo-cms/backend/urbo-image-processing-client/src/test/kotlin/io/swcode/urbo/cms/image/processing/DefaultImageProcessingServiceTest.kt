package io.swcode.urbo.cms.image.processing

import com.ninjasquad.springmockk.MockkBean
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.mockk.every
import io.mockk.slot
import io.mockk.verify
import io.swcode.urbo.cms.image.processing.util.ImageServerTestContainer
import io.swcode.urbo.cms.image.processing.util.IntegrationTest
import io.swcode.urbo.cms.s3.api.S3Adapter
import io.swcode.urbo.core.api.image.ImageProcessingAdapter
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.io.InputStream

@IntegrationTest
class DefaultImageProcessingServiceTest {

    @MockkBean
    private lateinit var s3Adapter: S3Adapter

    @Autowired
    private lateinit var adapter: ImageProcessingAdapter

    @Test
    fun `should download image and upload thumbnail and high resolution to s3`() {
        every { s3Adapter.putS3Object(any(), any()) } returns Unit

        val imageUrl = ImageServerTestContainer.get200x300ImageUrl()

        val actual = adapter.downloadAndProcessImage(imageUrl)

        verify(exactly = 2) {
            s3Adapter.putS3Object(any<InputStream>(), any<String>())
        }

        actual.thumbnail.shouldNotBeNull()
        actual.highRes.shouldNotBeNull()
    }

    @Test
    fun `should upload original image once when below thresholds`() {
        val fileNameSlot = slot<String>()
        every { s3Adapter.putS3Object(any<InputStream>(), capture(fileNameSlot)) } returns Unit

        val imageUrl = ImageServerTestContainer.get200x300ImageUrl()

        val result = adapter.downloadAndProcessImageConditionally(
            imageUrl = imageUrl,
            maxBytes = Long.MAX_VALUE,
            maxDimension = Int.MAX_VALUE
        )

        verify(exactly = 1) {
            s3Adapter.putS3Object(any<InputStream>(), any<String>())
        }

        result.shouldNotBeNull()
        result.file.shouldNotBeNull()

        val ext = result.file.filename.substringAfterLast('.', "")
        ext.lowercase() shouldBe "jpeg"
    }

    @Test
    fun `should downscale via imgproxy and upload jpeg once when above thresholds`() {
        val fileNameSlot = slot<String>()
        every { s3Adapter.putS3Object(any<InputStream>(), capture(fileNameSlot)) } returns Unit

        val imageUrl = ImageServerTestContainer.get200x300ImageUrl()

        val result = adapter.downloadAndProcessImageConditionally(
            imageUrl = imageUrl,
            maxBytes = 1L,
            maxDimension = 100
        )

        verify(exactly = 1) {
            s3Adapter.putS3Object(any<InputStream>(), any<String>())
        }

        result.shouldNotBeNull()
        result.file.shouldNotBeNull()

        val ext = result.file.filename.substringAfterLast('.', "")
        ext.lowercase() shouldBe "jpeg"
    }
}
