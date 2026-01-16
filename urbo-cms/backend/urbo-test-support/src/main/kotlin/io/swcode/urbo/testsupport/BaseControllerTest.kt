package io.swcode.urbo.testsupport

import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.boot.webmvc.test.autoconfigure.MockMvcBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.MvcResult
import org.springframework.test.web.servlet.ResultHandler
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.test.web.servlet.setup.StandaloneMockMvcBuilder

@AutoConfigureMockMvc
@Import(UrboMockMvcConfiguration::class)
abstract class BaseControllerTest : BaseTest() {
    @Autowired
    lateinit var mockMvc: MockMvc
}

@TestConfiguration
class UrboMockMvcConfiguration {
    companion object {
        fun createStandaloneMockMvc(
            controller: Any,
            openapiSpecPath: String,
        ): MockMvc {
            val builder: StandaloneMockMvcBuilder = MockMvcBuilders.standaloneSetup(controller)
            builder.alwaysDo<StandaloneMockMvcBuilder>(OpenApiResultHandler(openapiSpecPath))
            return builder.build()
        }
    }

    @Bean
    fun mockMvcCustomizer(): MockMvcBuilderCustomizer {
        return MockMvcBuilderCustomizer { builder ->
            builder.apply(springSecurity())
            builder.alwaysDo(ConditionalOpenApiResultHandler())
        }
    }
}

/**
 * Thread-local context for OpenAPI validation.
 * This object manages the OpenAPI specification path for the current thread,
 * allowing validation to be enabled and disabled on a per-thread basis.
 */
object OpenApiValidationContext {
    private val enabledSpecPath = ThreadLocal<String?>()

    fun enable(specPath: String) {
        enabledSpecPath.set(specPath)
    }

    fun disable() {
        enabledSpecPath.remove()
    }

    fun getSpecPath(): String? = enabledSpecPath.get()
}

private class ConditionalOpenApiResultHandler : ResultHandler {
    override fun handle(result: MvcResult) {
        OpenApiValidationContext.getSpecPath()?.let {
            OpenApiResultHandler(it).handle(result)
        }
    }
}
