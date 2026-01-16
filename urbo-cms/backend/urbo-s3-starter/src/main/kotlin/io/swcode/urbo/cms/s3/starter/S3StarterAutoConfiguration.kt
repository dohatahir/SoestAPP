package io.swcode.urbo.cms.s3.starter

import io.swcode.urbo.cms.s3.S3Configuration
import io.swcode.urbo.cms.s3.S3Properties
import io.swcode.urbo.cms.s3.S3Service
import io.swcode.urbo.cms.s3.api.S3Adapter
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import software.amazon.awssdk.services.s3.S3Client
import software.amazon.awssdk.services.s3.presigner.S3Presigner
import software.amazon.awssdk.transfer.s3.S3TransferManager

@AutoConfiguration
@Import(S3Configuration::class)
@EnableConfigurationProperties(S3Properties::class)
@ConditionalOnProperty("aws.s3.endpoint")
class S3StarterAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    fun s3Adapter(
        s3Client: S3Client,
        transferManager: S3TransferManager,
        s3Presigner: S3Presigner,
    ): S3Adapter {
        return S3Service(s3Client, transferManager, s3Presigner)
    }

    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnWebApplication
    fun fileController(s3Adapter: S3Adapter): FileController {
        return FileController(s3Adapter)
    }
}