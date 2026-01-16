package io.swcode.urbo.cms.image.processing.util

import io.swcode.urbo.cms.image.processing.ImageProcessingConfig
import io.swcode.urbo.cms.s3.S3Configuration
import org.junit.jupiter.api.extension.ExtendWith
import org.springframework.test.context.ContextConfiguration
import org.springframework.test.context.junit.jupiter.SpringExtension

@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.CLASS)
@ExtendWith(SpringExtension::class)
@ContextConfiguration(classes = [ImageProcessingConfig::class, S3Configuration::class])
@WithLocalStackContainer
@WithImgProxyContainer
@WithImageServerContainer
annotation class IntegrationTest
