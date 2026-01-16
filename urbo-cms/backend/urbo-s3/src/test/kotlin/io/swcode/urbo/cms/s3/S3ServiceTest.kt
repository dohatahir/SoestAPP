package io.swcode.urbo.cms.s3

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainAll
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.swcode.urbo.cms.s3.api.DeletingObject
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.context.annotation.Import
import org.springframework.test.context.ContextConfiguration
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import org.springframework.test.context.junit.jupiter.SpringExtension
import org.testcontainers.containers.localstack.LocalStackContainer
import org.testcontainers.utility.DockerImageName
import software.amazon.awssdk.services.s3.S3Client
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.time.Duration

@ContextConfiguration
@Import(S3Configuration::class)
@ExtendWith(SpringExtension::class)
class S3ServiceTest {

    @Autowired
    private lateinit var s3StorageService: S3Service

    @Autowired
    private lateinit var s3Client: S3Client

    @BeforeEach
    fun setup() {
        s3StorageService.createBucket()
    }

    @Test
    fun `should save image to S3`() {
        val imageBytes = "test image".byteInputStream()
        val imageName = "test.jpg"

        s3StorageService.putS3Object(imageBytes, imageName)

        val retrievedImageStream = s3StorageService.getObjectBytes(imageName)
        val retrievedImageContent = BufferedReader(InputStreamReader(retrievedImageStream)).readText()

        retrievedImageContent shouldBe "test image"
    }

    @Test
    fun `should delete image from S3`() {
        val imageName = "test.jpg"
        s3StorageService.deleteS3Object(DeletingObject(imageName))

        shouldThrow<Exception> { s3StorageService.getObjectBytes(imageName) }
    }

    @Test
    fun `test does bucket exist`() {
        s3StorageService.doesBucketExist() shouldBe true
    }

    @Test
    fun `should presign url`() {
        val imageName = "test.jpg"
        val imageContent = "test image"
        s3StorageService.putS3Object(imageContent.byteInputStream(), imageName)

        val url = s3StorageService.requestSignedDownloadUrl(imageName, Duration.ofMinutes(10))

        val connection = url.openConnection() as HttpURLConnection
        connection.requestMethod = "GET"
        val responseCode = connection.responseCode

        responseCode shouldBe HttpURLConnection.HTTP_OK

        val inputStream = connection.inputStream
        val content = BufferedReader(InputStreamReader(inputStream)).readText()
        content shouldBe imageContent
    }

    @Test
    fun `should configure CORS rules correctly`() {
        val corsConfig = s3Client.getBucketCors { it.bucket(BUCKET_NAME) }

        val rules = corsConfig.corsRules()
        rules shouldHaveSize 1

        val expectedOrigins = listOf("http://localhost:4200", "http://localhost:8080")
        val rule = rules.first()

        rule.allowedOrigins() shouldContainAll expectedOrigins
        rule.allowedMethods() shouldContainAll listOf("GET", "PUT", "POST", "DELETE", "HEAD")
        rule.allowedHeaders() shouldContainExactlyInAnyOrder listOf("*")
        rule.exposeHeaders() shouldContainExactlyInAnyOrder listOf("ETag")
        rule.maxAgeSeconds() shouldBe 3600
    }

    companion object {
        private const val TEST_CORS_URLS = "http://localhost:4200,http://localhost:8080"
        private const val BUCKET_NAME = "test-bucket"
        private val localStackContainer = LocalStackContainer(DockerImageName.parse("localstack/localstack:latest"))
            .withServices(LocalStackContainer.Service.S3)
            .withReuse(true)

        @DynamicPropertySource
        @JvmStatic
        fun registerDynamicProperties(registry: DynamicPropertyRegistry) {
            localStackContainer.start()
            val endpointUrl = localStackContainer.getEndpointOverride(LocalStackContainer.Service.S3).toString()
            registry.add("aws.s3.bucketName") { BUCKET_NAME }
            registry.add("aws.s3.endpoint") { endpointUrl }
            registry.add("app.cors.urls") { TEST_CORS_URLS }
        }
    }
}
