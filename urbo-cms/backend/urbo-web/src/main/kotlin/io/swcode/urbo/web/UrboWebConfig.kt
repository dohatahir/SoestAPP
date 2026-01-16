package io.swcode.urbo.web

import io.swcode.urbo.web.exception.ExceptionHandlerController
import io.swcode.urbo.web.security.SecurityConfiguration
import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Import
import org.springframework.data.web.config.EnableSpringDataWebSupport

@Configuration
@EnableSpringDataWebSupport(pageSerializationMode = EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO)
@Import(SecurityConfiguration::class, ExceptionHandlerController::class)
open class UrboWebConfig