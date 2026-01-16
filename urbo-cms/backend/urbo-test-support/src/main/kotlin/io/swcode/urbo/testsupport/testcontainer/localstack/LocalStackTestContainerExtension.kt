package io.swcode.urbo.testsupport.testcontainer.localstack

import org.junit.jupiter.api.extension.BeforeAllCallback
import org.junit.jupiter.api.extension.ExtensionContext

class LocalStackTestContainerExtension :  BeforeAllCallback {
    override fun beforeAll(context: ExtensionContext) {
        overrideSystemProperties()
    }

    private fun overrideSystemProperties() {
        System.setProperty(
            "aws.s3.bucketName", LocalStackTestContainer.getBucketName()
        )
        System.setProperty("aws.s3.endpoint", LocalStackTestContainer.getS3EndpointUrl())
        System.setProperty("aws.s3.accessKey", LocalStackTestContainer.ACCESS_KEY)
        System.setProperty("aws.s3.secretKey", LocalStackTestContainer.SECRET_KEY)
    }
}