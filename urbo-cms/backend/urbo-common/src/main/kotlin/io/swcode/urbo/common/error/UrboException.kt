package io.swcode.urbo.common.error

enum class ErrorType(val userFriendlyMessage: String) {
    UNEXPECTED("An unexpected error occurred."),
    RESOURCE_NOT_FOUND("Resource was not found."),
    RESOURCE_ALREADY_EXISTS("Resource already exists."),
    INVALID_REQUEST("The request is invalid."),
    IMAGE_PROXY_API_ERROR("The request to imgproxy failed."),
    BRIGHTSKY_PROXY_API_ERROR("The request to brightsky failed.")
}

class UrboException(
    message: String,
    val errorType: ErrorType = ErrorType.UNEXPECTED,
    cause: Throwable? = null
) : RuntimeException(message, cause)