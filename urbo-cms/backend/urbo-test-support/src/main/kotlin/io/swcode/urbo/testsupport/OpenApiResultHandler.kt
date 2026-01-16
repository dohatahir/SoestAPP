package io.swcode.urbo.testsupport

import com.atlassian.oai.validator.OpenApiInteractionValidator
import com.atlassian.oai.validator.mockmvc.OpenApiValidationMatchers
import org.springframework.test.web.servlet.MvcResult
import org.springframework.test.web.servlet.ResultHandler

/**
 * Result handler for validating Spring MVC test results against OpenAPI specifications.
 * This handler validates the response against the provided OpenAPI specification file.
 */
class OpenApiResultHandler(val openApiSpec: String) : ResultHandler {
    init {
        require(openApiSpec.isNotBlank()) { "OpenApiSpec must not be blank" }
    }

    override fun handle(mvcResult: MvcResult) {
        val validator = OpenApiInteractionValidator
            .createForSpecificationUrl(openApiSpec)
            .withResolveCombinators(true)
            .build()

        OpenApiValidationMatchers.openApi().isValid(validator).match(mvcResult)
    }
}
