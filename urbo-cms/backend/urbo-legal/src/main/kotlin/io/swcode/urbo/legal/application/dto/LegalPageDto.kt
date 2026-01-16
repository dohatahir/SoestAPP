package io.swcode.urbo.legal.application.dto

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.legal.domain.LegalPage
import io.swcode.urbo.legal.domain.LegalPageType
import io.swcode.urbo.legal.domain.LocalizedLegalContent
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.util.UUID

data class LocalizedLegalContentRequestDto(
    val language: Language,

    @field:NotBlank
    val title: String,

    @field:NotBlank
    val contentHtml: String
)

data class LegalPageRequestDto(
    val type: LegalPageType,

    @field:Valid
    @field:Size(min = 1, message = "At least one translation is required.")
    val translations: List<LocalizedLegalContentRequestDto>
) {
    fun toEntity(): LegalPage {
        return LegalPage(
            type = type,
            translations = translations.map {
                LocalizedLegalContent(
                    language = it.language,
                    title = it.title,
                    contentHtml = it.contentHtml
                )
            }.toMutableList()
        )
    }
}

data class LocalizedLegalContentResponseDto(
    val language: Language,
    val title: String,
    val contentHtml: String
)

data class LegalPageResponseDto(
    val id: UUID,
    val type: LegalPageType,
    val translations: List<LocalizedLegalContentResponseDto>
) {
    companion object {
        fun fromEntity(legalPage: LegalPage): LegalPageResponseDto {
            return LegalPageResponseDto(
                id = legalPage.id,
                type = legalPage.type,
                translations = legalPage.translations.map {
                    LocalizedLegalContentResponseDto(
                        language = it.language,
                        title = it.title,
                        contentHtml = it.contentHtml
                    )
                }
            )
        }
    }
}

data class SingleLocalizedLegalContentResponseDto(
    val type: LegalPageType,
    val language: Language,
    val title: String,
    val contentHtml: String
) {
    companion object {
        fun fromEntity(legalPage: LegalPage, language: Language): SingleLocalizedLegalContentResponseDto {
            val content = legalPage.translations.find { it.language == language }
                ?: throw UrboException("Content not available in language $language", ErrorType.RESOURCE_NOT_FOUND)

            return SingleLocalizedLegalContentResponseDto(
                type = legalPage.type,
                language = language,
                title = content.title,
                contentHtml = content.contentHtml
            )
        }
    }
}