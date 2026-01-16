package io.swcode.urbo.cms.application.citizenService.dto

import io.swcode.urbo.cms.domain.model.citizenService.CitizenService
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Pattern
import jakarta.validation.constraints.Size
import java.util.UUID

data class CitizenServicePushIntegrationRequest(
    val visible: Boolean = true,
    val favorite: Boolean = false,

    @field:NotBlank(message = "External ID is required")
    @field:Size(max = 100, message = "External ID must be at most 100 characters")
    val externalId: String,

    @field:NotBlank(message = "Title is required")
    @field:Size(max = 100, message = "Title must be at most 100 characters")
    val title: String,

    @field:NotBlank(message = "Description is required")
    @field:Size(max = 1000, message = "Description must be at most 1000 characters")
    val description: String,

    @field:NotBlank(message = "URL is required")
    @field:Size(max = 500, message = "URL must be at most 500 characters")
    @field:Pattern(
        regexp = "^(https?://)[a-zA-Z0-9\\-.]+\\.[a-zA-Z]{2,}(:[0-9]+)?(/[a-zA-Z0-9\\-._~:/?#\\[\\]@!$&'()*+,;=]*)?$",
        message = "URL must be a valid HTTP or HTTPS URL"
    )
    val url: String
) {
    fun toDomain(): CitizenService = CitizenService(
        id = UUID.randomUUID(),
        visible = visible,
        favorite = favorite,
        externalId = externalId,
        title = title,
        description = description,
        url = url
    )
}
