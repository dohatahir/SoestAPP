package io.swcode.urbo.cms.image.processing

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import io.swcode.urbo.cms.image.processing.util.ImageServerTestContainer
import io.swcode.urbo.cms.image.processing.util.IntegrationTest
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.core.api.image.ImageSpecs
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import kotlin.math.abs

@IntegrationTest
class ImageProcessingClientTest {

    @Autowired
    private lateinit var client: ImgproxyClient

    @Test
    fun `should process and verify dimensions`() {
        val result = client.processImageFromUrl(
            ImageServerTestContainer.get200x300ImageUrl(),
            ImageSpecs.THUMBNAIL_RESOLUTION
        )

        result shouldNotBe null
        result.height shouldNotBe null
        result.width shouldNotBe null
    }

    @Test
    fun `process image should throw exception on invalid url`() {
        shouldThrow<UrboException> {
            client.processImageFromUrl(
                ImageServerTestContainer.getImageUrl("non-existent-image.jpg"),
                ImageSpecs.THUMBNAIL_RESOLUTION
            )
        }
    }

    @Test
    fun `should handle urls with special characters`() {
        val url = ImageServerTestContainer.get200x300ImageUrl()

        val encodedUrl = url.replace(":", "%3A").replace("/", "%2F")
        val decodedUrl = java.net.URLDecoder.decode(encodedUrl, "UTF-8")

        val result = client.processImageFromUrl(
            decodedUrl,
            ImageSpecs.THUMBNAIL_RESOLUTION
        )

        result shouldNotBe null
        result.height shouldNotBe null
        result.width shouldNotBe null
    }

    @Test
    fun `should get dimensions from response headers`() {
        val result = client.processImageFromUrl(
            ImageServerTestContainer.get200x300ImageUrl(),
            ImageSpecs.THUMBNAIL_RESOLUTION
        )

        result shouldNotBe null

        (result.width <= ImageSpecs.THUMBNAIL_RESOLUTION.width) shouldBe true
        (result.height <= ImageSpecs.THUMBNAIL_RESOLUTION.height) shouldBe true

        val aspectRatio = result.width.toDouble() / result.height.toDouble()
        val expectedAspectRatio = 200.0 / 300.0

        (abs(aspectRatio - expectedAspectRatio) < 0.1) shouldBe true
    }

    @Test
    fun `probeImage should return original dimensions and size`() {
        val url = ImageServerTestContainer.get200x300ImageUrl()

        val info = client.probeImage(url)

        info shouldNotBe null
        info.width shouldBe 200
        info.height shouldBe 300

        info.sizeBytes shouldNotBe -1L
        (info.sizeBytes > 0L) shouldBe true
    }

    @Test
    fun `probeImage should throw on invalid url via imgproxy HEAD`() {
        val url = ImageServerTestContainer.getImageUrl("non-existent-image.jpg")

        shouldThrow<UrboException> {
            client.probeImage(url)
        }
    }
}
