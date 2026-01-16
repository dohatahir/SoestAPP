package io.swcode.urbo.cms.notification.sendinblue

import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.context.annotation.ComponentScan
import org.springframework.context.annotation.Configuration

@Configuration
@ComponentScan
@EnableConfigurationProperties(SendinblueProperties::class)
open class SendinblueNotificationConfig
