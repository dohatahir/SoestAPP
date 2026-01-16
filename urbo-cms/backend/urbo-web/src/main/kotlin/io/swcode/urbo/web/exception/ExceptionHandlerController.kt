package io.swcode.urbo.web.exception

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.logging.createLogger
import jakarta.validation.ConstraintViolationException
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.HttpStatusCode
import org.springframework.http.ProblemDetail
import org.springframework.http.ResponseEntity
import org.springframework.validation.FieldError
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ControllerAdvice
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.context.request.WebRequest
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler


@ControllerAdvice
open class ExceptionHandlerController : ResponseEntityExceptionHandler() {

    @ExceptionHandler(UrboException::class)
    fun handleUrboException(e: UrboException): ResponseEntity<ProblemDetail> {
        val status = when (e.errorType) {
            ErrorType.RESOURCE_NOT_FOUND -> HttpStatus.NOT_FOUND
            ErrorType.RESOURCE_ALREADY_EXISTS -> HttpStatus.CONFLICT
            ErrorType.INVALID_REQUEST -> HttpStatus.BAD_REQUEST
            ErrorType.IMAGE_PROXY_API_ERROR, ErrorType.BRIGHTSKY_PROXY_API_ERROR -> HttpStatus.BAD_GATEWAY
            else -> {
                log.error("UrboException (unexpected): {}", e.message, e)
                HttpStatus.INTERNAL_SERVER_ERROR
            }
        }

        val problemDetail = ProblemDetail.forStatusAndDetail(status, e.errorType.userFriendlyMessage)
        problemDetail.title = e.errorType.name

        return ResponseEntity(problemDetail, status)
    }

    @ExceptionHandler(ConstraintViolationException::class)
    fun handleConstraintViolation(ex: ConstraintViolationException): ResponseEntity<ProblemDetail> {
        val invalidParams = ex.constraintViolations.map { v ->
            mapOf(
                "attribute" to v.propertyPath.toString(),
                "cause" to v.message
            )
        }
        val pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Request validation failed").apply {
            title = "Validation Failed"
            setProperty("invalidParams", invalidParams)
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(pd)
    }

    override fun handleMethodArgumentNotValid(
        ex: MethodArgumentNotValidException,
        headers: HttpHeaders,
        status: HttpStatusCode,
        request: WebRequest
    ): ResponseEntity<Any> {
        val invalidParams = ex.bindingResult.fieldErrors.map { fe: FieldError ->
            mapOf(
                "attribute" to fe.field,
                "cause" to (fe.defaultMessage ?: "Invalid value")
            )
        }

        val body = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Request validation failed").apply {
            title = "Validation Failed"
            setProperty("invalidParams", invalidParams)
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body)
    }

    @ExceptionHandler(DataIntegrityViolationException::class)
    fun handleDataIntegrityViolation(ex: DataIntegrityViolationException): ResponseEntity<ProblemDetail> {
        val message = ex.message ?: "Data integrity violation"
        
        // Check if it's a unique constraint violation
        val isUniqueConstraint = message.contains("duplicate key", ignoreCase = true) ||
                message.contains("unique constraint", ignoreCase = true) ||
                message.contains("UNIQUE constraint", ignoreCase = true)
        
        val status = if (isUniqueConstraint) {
            HttpStatus.CONFLICT
        } else {
            HttpStatus.BAD_REQUEST
        }
        
        // Extract field name from constraint name if possible
        val fieldName = when {
            message.contains("slide_folder_name_key", ignoreCase = true) -> "name"
            message.contains("name", ignoreCase = true) -> "name"
            else -> "field"
        }
        
        val userFriendlyMessage = if (isUniqueConstraint) {
            "A resource with this $fieldName already exists. Please choose a different $fieldName."
        } else {
            "Data integrity violation: $message"
        }
        
        val pd = ProblemDetail.forStatusAndDetail(status, userFriendlyMessage).apply {
            title = if (isUniqueConstraint) "Resource Already Exists" else "Data Integrity Violation"
            setProperty("field", fieldName)
        }
        
        return ResponseEntity.status(status).body(pd)
    }

    @ExceptionHandler(Exception::class)
    fun handleGenericException(e: Exception): ResponseEntity<ProblemDetail> {
        log.error("Unhandled exception: {}", e.message, e)
        val pd = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, e.message ?: "Internal server error")
        pd.title = "Internal Server Error"
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(pd)
    }

    companion object {
        private val log = createLogger()
    }
}
