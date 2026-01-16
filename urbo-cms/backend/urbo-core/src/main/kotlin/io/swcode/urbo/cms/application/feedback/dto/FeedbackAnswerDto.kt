package io.swcode.urbo.cms.application.feedback.dto

import io.swcode.urbo.cms.application.feedback.assembler.FeedbackAssembler
import io.swcode.urbo.cms.domain.model.feedback.response.Environment
import io.swcode.urbo.cms.domain.model.feedback.response.FeedbackAnswer
import io.swcode.urbo.cms.domain.model.feedback.response.FeedbackSubmission
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.*

data class FeedbackSubmissionResponseDto(
    val id: UUID,
    val createdAt: Instant,
    val deduplicationKey: String,
    val environment: EnvironmentDto,
    val answers: List<FeedbackAnswerResponseDto>,
    val email: String? = null,
    val metadata: String? = null
) {
    companion object {
        fun fromDomain(entity: FeedbackSubmission): FeedbackSubmissionResponseDto {
            return FeedbackSubmissionResponseDto(
                entity.id,
                entity.submissionTime.toInstant(),
                entity.deduplicationKey,
                EnvironmentDto.fromDomain(entity.environment),
                entity.answers.map {
                    FeedbackAnswerResponseDto.fromDomain(it)
                },
                entity.email,
                entity.metadata
            )
        }
    }
}

data class FeedbackSubmissionRequestDto(
    val version: Int?,
    @param:Size(min = 1, max = 100) val deduplicationKey: String,
    val environment: EnvironmentDto,
    @param:NotEmpty val answers: List<FeedbackAnswerRequestDto>,
    @param:Size(max = 350) @field:Email val email: String? = null,
    @param:Size(max = 1000) val metadata: String? = null
)

data class FeedbackAnswerRequestDto(
    val questionId: UUID,
    val selectedOptionId: UUID?,
    @param:Size(max = 500) val freeText: String? = null
)

data class FeedbackAnswerResponseDto(
    val question: FeedbackQuestionDto,
    val selectedOption: FeedbackOptionDto?,
    val freeText: String?
) {
    companion object {
        fun fromDomain(answer: FeedbackAnswer): FeedbackAnswerResponseDto {
            return FeedbackAnswerResponseDto(
                FeedbackAssembler.mapToDto(answer.question),
                answer.selectedOption?.let { FeedbackAssembler.mapOptionToDto(it) },
                answer.freeAnswerOrEmpty
            )
        }
    }
}

data class EnvironmentDto(
    @param:Size(max = 100) val deviceModelName: String,
    @param:Size(max = 100) val operatingSystemName: String,
    @param:Size(max = 50) val operatingSystemVersion: String,
    @param:Size(max = 500) val appSettings: String,
    @param:Size(max = 100) val appVersion: String,
    @param:Size(max = 100) val browserName: String,
    @param:Size(max = 100) val usedAs: String
) {
    companion object {
        fun fromDomain(environment: Environment): EnvironmentDto {
            return EnvironmentDto(
                environment.deviceModelName,
                environment.operatingSystem.name,
                environment.operatingSystem.version,
                environment.appSettings,
                environment.app.version,
                environment.app.browserName,
                environment.app.usedAs,
            )
        }
    }
}
