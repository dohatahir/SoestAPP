package io.swcode.urbo.cms.s3.starter

import io.mockk.Runs
import io.mockk.every
import io.mockk.just
import io.mockk.mockk
import io.swcode.urbo.cms.s3.api.S3Adapter
import io.swcode.urbo.testsupport.UrboMockMvcConfiguration
import org.hamcrest.Matchers.`is`
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockMultipartFile
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.multipart
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.header
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import java.net.URI
import java.time.Duration

class FileControllerTest {

    private lateinit var s3Adapter: S3Adapter
    private lateinit var mockMvc: MockMvc

    @BeforeEach
    fun setup() {
        s3Adapter = mockk()
        mockMvc = UrboMockMvcConfiguration.createStandaloneMockMvc(
            FileController(s3Adapter),
            "openapi/file-controller-openapi.yaml"
        )
    }

    @Test
    fun `should redirect to signed URL`() {
        val fileName = "test.jpg"
        val expectedUrl = URI.create("https://example.com").toURL()

        every { s3Adapter.requestSignedDownloadUrl(fileName, Duration.ofDays(1)) } returns expectedUrl

        mockMvc
            .get("/files/{fileName}", fileName)
            .andExpect { status().isFound }
            .andExpect {
                header().string("Location", "https://example.com")
            }
    }

    @Test
    fun `should return signed URL directly`() {
        val fileName = "test.jpg"
        val expectedUrl = URI.create("https://example.com").toURL()

        every { s3Adapter.requestSignedDownloadUrl(fileName, Duration.ofDays(1)) } returns expectedUrl

        mockMvc
            .get("/files/{fileName}/url", fileName)
            .andExpect { status().isOk }
            .andExpect { jsonPath("$.url", `is`(expectedUrl.toString())) }
    }

    @Test
    fun `should upload file successfully`() {
        val mockFile = MockMultipartFile(
            "file",
            "testfile.txt",
            "text/plain",
            "test content".toByteArray()
        )

        every { s3Adapter.putS3Object(any(), any()) } just Runs

        mockMvc
            .multipart("/files") { file(mockFile) }
            .andExpect { status().isOk }
    }
}