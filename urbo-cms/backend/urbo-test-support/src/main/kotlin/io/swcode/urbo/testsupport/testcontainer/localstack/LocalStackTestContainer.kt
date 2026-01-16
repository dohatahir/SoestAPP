package io.swcode.urbo.testsupport.testcontainer.localstack

import org.testcontainers.containers.localstack.LocalStackContainer
import org.testcontainers.utility.DockerImageName

object LocalStackTestContainer {
    private const val BUCKET_NAME = "test-bucket"
    const val ACCESS_KEY = "accessKey"
    const val SECRET_KEY = "secret"

    private val container = LocalStackContainer(DockerImageName.parse("localstack/localstack:latest"))
        .withServices(LocalStackContainer.Service.S3)
        .withReuse(true)

    fun getS3EndpointUrl() = container.getEndpointOverride(LocalStackContainer.Service.S3).toString()
    fun getBucketName() = BUCKET_NAME

    init {
        container.start()
        container.execInContainer("awslocal", "s3api", "create-bucket", "--bucket", BUCKET_NAME)
    }
}