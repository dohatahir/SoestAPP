package io.swcode.urbo.cms.application.accessibilityFeedback.dto

import io.swcode.urbo.cms.application.feedback.dto.EnvironmentDto
import io.swcode.urbo.cms.domain.model.accessibilityFeedback.AccessibilityFeedback
import io.swcode.urbo.cms.domain.model.feedback.response.AppDetails
import io.swcode.urbo.cms.domain.model.feedback.response.Environment
import io.swcode.urbo.cms.domain.model.feedback.response.OperatingSystem
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

data class AccessibilityRequestDto(
    @param:Size(min = 1, max = 300) val answer: String,
    val imageFilenames: List<@Size(max = 100) String>,
    val environment: EnvironmentDto,
    @param:Size(max = 350) @param:Email val email: String? = null,
    @param:Size(max = 1000) val metadata: String? = null,
) {
    fun toDomain(): AccessibilityFeedback {
        return AccessibilityFeedback.create(
            answer = answer,
            environment = Environment(
                deviceModelName = environment.deviceModelName,
                app = AppDetails(
                    version = environment.appVersion,
                    browserName = environment.browserName,
                    usedAs = environment.usedAs
                ),
                operatingSystem = OperatingSystem(
                    name = environment.operatingSystemName,
                    version = environment.operatingSystemVersion
                ),
                appSettings = environment.appSettings
            ),
            imageFilenames = imageFilenames.toMutableList(),
            email = email,
            metadata = metadata
        )
    }
}

data class AccessibilityFeedbackDto(
    val id: UUID,
    val createdAt: Instant,
    val answer: String,
    val environment: EnvironmentDto,
    val imageFilenames: List<String>,
    val email: String? = null,
    val metadata: String? = null,
) {
    companion object {
        fun fromDomain(entity: AccessibilityFeedback): AccessibilityFeedbackDto {
            return AccessibilityFeedbackDto(
                entity.id,
                entity.createdAt,
                entity.answer,
                EnvironmentDto.fromDomain(entity.environment),
                entity.imageFilenames,
                entity.email,
                entity.metadata
            )
        }
    }
}
