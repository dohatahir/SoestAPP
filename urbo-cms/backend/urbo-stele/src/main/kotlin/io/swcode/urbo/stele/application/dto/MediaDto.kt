package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.steleconfiguration.Media
import jakarta.validation.constraints.Size

data class MediaDto(
    @field:Size(max = 2048, message = "URL must be at most 2048 characters.")
    val url: String,

    @field:Size(max = 50, message = "Type must be at most 50 characters.")
    val type: String,

    @field:Size(max = 255, message = "Filename must be at most 255 characters.")
    val filename: String
) {
    fun toEntity(): Media {
        return Media(
            url = url,
            type = type,
            filename = filename
        )
    }

    companion object {
        fun fromEntity(media: Media?): MediaDto? {
            if (media == null) return null
            return MediaDto(
                url = media.url,
                type = media.type,
                filename = media.filename
            )
        }
    }
}