package io.swcode.urbo.cms.image.processing.util

import org.junit.jupiter.api.extension.BeforeAllCallback
import org.junit.jupiter.api.extension.ExtendWith
import org.junit.jupiter.api.extension.ExtensionContext
import org.testcontainers.containers.localstack.LocalStackContainer
import org.testcontainers.utility.DockerImageName
import kotlin.annotation.AnnotationRetention.RUNTIME
import kotlin.annotation.AnnotationTarget.CLASS

@Retention(RUNTIME)
@Target(CLASS)
@ExtendWith(LocalStackExtension::class)
annotation class WithLocalStackContainer

object LocalStackTestContainer {
    private const val LOCALSTACK_VERSION = "localstack/localstack:latest"
    private val SERVICE = LocalStackContainer.Service.S3

    val container: LocalStackContainer = LocalStackContainer(DockerImageName.parse(LOCALSTACK_VERSION))
        .withServices(SERVICE)
        .withReuse(true)
        .apply { start() }
}

class LocalStackExtension : BeforeAllCallback {
    override fun beforeAll(context: ExtensionContext) {
        System.setProperty("aws.s3.bucketName", "test-bucket")
        System.setProperty("aws.s3.endpoint", LocalStackTestContainer.container.endpoint.toString())
        System.setProperty("aws.s3.accessKey", LocalStackTestContainer.container.accessKey)
        System.setProperty("aws.s3.secretKey", LocalStackTestContainer.container.secretKey)
    }
}