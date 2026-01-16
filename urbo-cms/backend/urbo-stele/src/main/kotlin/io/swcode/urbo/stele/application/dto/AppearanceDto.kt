package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.steleconfiguration.Appearance
import jakarta.validation.Valid

data class AppearanceDto(
    @field:Valid
    val logoTopRight: MediaDto? = null,

    @field:Valid
    val backgroundImage: MediaDto? = null,

    @field:Valid
    val sponsorLogos: List<MediaDto> = emptyList()
) {
    fun toEntity(): Appearance {
        return Appearance(
            logoTopRight = logoTopRight?.toEntity(),
            backgroundImage = backgroundImage?.toEntity(),
            sponsorLogos = sponsorLogos.map { it.toEntity() }.toMutableList()
        )
    }

    companion object {
        fun fromEntity(appearance: Appearance): AppearanceDto {
            return AppearanceDto(
                logoTopRight = MediaDto.fromEntity(appearance.logoTopRight),
                backgroundImage = MediaDto.fromEntity(appearance.backgroundImage),
                sponsorLogos = appearance.sponsorLogos.mapNotNull { MediaDto.fromEntity(it) }
            )
        }
    }
}