package io.swcode.urbo.cms.application

import com.ninjasquad.springmockk.MockkBean
import io.mockk.every
import io.mockk.verify
import io.swcode.urbo.core.api.image.ImageFit
import io.swcode.urbo.core.api.image.ImageFormat
import io.swcode.urbo.core.api.image.ImageProcessingAdapter
import io.swcode.urbo.core.api.image.SignedImageUrl
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import org.junit.jupiter.api.Test
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.get

@OpenApiValidation
class ImageProxyControllerTest : BaseControllerTest() {

    @MockkBean
    private lateinit var imageProcessingAdapter: ImageProcessingAdapter

    @Test
    fun `should redirect to signed URL with default parameters`() {
        val fileName = "test-image.jpg"
        val expectedUrl = "https://imgproxy.example.com/signed-url-for-test-image.jpg"

        every {
            imageProcessingAdapter.buildSignedUrlForFile(
                fileName = fileName,
                width = 800,
                height = 600,
                fit = ImageFit.FILL,
                format = ImageFormat.JPEG
            )
        } returns expectedUrl

        mockMvc.get("/images/$fileName")
            .andExpect {
                status { isFound() }
                header { string(HttpHeaders.LOCATION, expectedUrl) }
            }

        verify {
            imageProcessingAdapter.buildSignedUrlForFile(
                fileName = fileName,
                width = 800,
                height = 600,
                fit = ImageFit.FILL,
                format = ImageFormat.JPEG
            )
        }
    }

    @Test
    fun `should redirect to signed URL with custom parameters`() {
        val fileName = "test-image.jpg"
        val expectedUrl = "https://imgproxy.example.com/signed-url-for-test-image.jpg"

        every {
            imageProcessingAdapter.buildSignedUrlForFile(
                fileName = fileName,
                width = 1200,
                height = 900,
                fit = ImageFit.FIT,
                format = ImageFormat.WEBP
            )
        } returns expectedUrl

        mockMvc.get("/images/$fileName") {
            param("w", "1200")
            param("h", "900")
            param("fit", "FIT")
            param("format", "WEBP")
        }
            .andExpect {
                status { isFound() }
                header { string(HttpHeaders.LOCATION, expectedUrl) }
            }

        verify {
            imageProcessingAdapter.buildSignedUrlForFile(
                fileName = fileName,
                width = 1200,
                height = 900,
                fit = ImageFit.FIT,
                format = ImageFormat.WEBP
            )
        }
    }

    @Test
    fun `should return metadata with default parameters`() {
        val fileName = "test-image.jpg"
        val expectedUrl = "https://imgproxy.example.com/signed-url-for-test-image.jpg"

        every {
            imageProcessingAdapter.buildSignedUrlForFileWithResult(
                fileName = fileName,
                width = 800,
                height = 600,
                fit = ImageFit.FILL,
                format = ImageFormat.JPEG
            )
        } returns SignedImageUrl(
            url = expectedUrl,
            width = 800,
            height = 600,
            fit = ImageFit.FILL,
            format = ImageFormat.JPEG
        )

        mockMvc.get("/images/$fileName/metadata")
            .andExpect {
                status { isOk() }
                content { contentType(MediaType.APPLICATION_JSON) }
                jsonPath("$.url") { value(expectedUrl) }
                jsonPath("$.width") { value(800) }
                jsonPath("$.height") { value(600) }
                jsonPath("$.fit") { value("FILL") }
                jsonPath("$.format") { value("JPEG") }
            }

        verify {
            imageProcessingAdapter.buildSignedUrlForFileWithResult(
                fileName = fileName,
                width = 800,
                height = 600,
                fit = ImageFit.FILL,
                format = ImageFormat.JPEG
            )
        }
    }

    @Test
    fun `should return metadata with custom parameters`() {
        val fileName = "test-image.jpg"
        val expectedUrl = "https://imgproxy.example.com/signed-url-for-test-image.jpg"

        every {
            imageProcessingAdapter.buildSignedUrlForFileWithResult(
                fileName = fileName,
                width = 1200,
                height = 900,
                fit = ImageFit.FIT,
                format = ImageFormat.WEBP
            )
        } returns SignedImageUrl(
            url = expectedUrl,
            width = 1200,
            height = 900,
            fit = ImageFit.FIT,
            format = ImageFormat.WEBP
        )

        mockMvc.get("/images/$fileName/metadata") {
            param("w", "1200")
            param("h", "900")
            param("fit", "FIT")
            param("format", "WEBP")
        }
            .andExpect {
                status { isOk() }
                content { contentType(MediaType.APPLICATION_JSON) }
                jsonPath("$.url") { value(expectedUrl) }
                jsonPath("$.width") { value(1200) }
                jsonPath("$.height") { value(900) }
                jsonPath("$.fit") { value("FIT") }
                jsonPath("$.format") { value("WEBP") }
            }

        verify {
            imageProcessingAdapter.buildSignedUrlForFileWithResult(
                fileName = fileName,
                width = 1200,
                height = 900,
                fit = ImageFit.FIT,
                format = ImageFormat.WEBP
            )
        }
    }
}
