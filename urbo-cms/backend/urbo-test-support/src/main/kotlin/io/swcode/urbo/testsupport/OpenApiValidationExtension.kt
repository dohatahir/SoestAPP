package io.swcode.urbo.testsupport

import org.junit.jupiter.api.extension.AfterEachCallback
import org.junit.jupiter.api.extension.BeforeEachCallback
import org.junit.jupiter.api.extension.ExtendWith
import org.junit.jupiter.api.extension.ExtensionContext

/**
 * Annotation for enabling OpenAPI validation in tests.
 * This annotation can be applied to test classes or methods to validate
 * API responses against a specified OpenAPI specification file.
 */
@Retention(AnnotationRetention.RUNTIME)
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
@ExtendWith(OpenApiValidationExtension::class)
annotation class OpenApiValidation(val openApiSpec: String = "openapi-spec.yaml", val openApiDir: String = "static/")

/**
 * JUnit extension that handles OpenAPI validation for tests.
 * This extension enables validation before each test and disables it after each test,
 * based on the presence of the OpenApiValidation annotation.
 */
class OpenApiValidationExtension : BeforeEachCallback, AfterEachCallback {
    override fun beforeEach(context: ExtensionContext) {

        val annotation = findOpenApiValidationAnnotation(context)
        annotation?.let {
            OpenApiValidationContext.enable("${it.openApiDir}${it.openApiSpec}")
        }
    }

    override fun afterEach(context: ExtensionContext) {
        OpenApiValidationContext.disable()
    }

    private fun findOpenApiValidationAnnotation(context: ExtensionContext): OpenApiValidation? {
        return if(context.requiredTestClass.isAnnotationPresent(OpenApiValidation::class.java)) {
            context.requiredTestClass.getAnnotation(OpenApiValidation::class.java)
        }
        else if(context.requiredTestMethod.isAnnotationPresent(OpenApiValidation::class.java)) {
            context.requiredTestMethod.getAnnotation(OpenApiValidation::class.java)
        } else {
            null
        }
    }
}
