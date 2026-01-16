package io.swcode.urbo.stele.application.dto

import io.swcode.urbo.stele.domain.slidefolder.SlideFolder
import io.swcode.urbo.stele.domain.steleconfiguration.ScreenSaverSlide
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.Size
import java.util.*

data class CreateSlideFolderDto(
    @field:NotBlank @field:Size(max = 120) val name: String,
    @field:Size(max = 500) val description: String? = null
)

data class UpdateSlideFolderDto(
    @field:NotBlank @field:Size(max = 120) val name: String,
    @field:Size(max = 500) val description: String? = null
)

data class SlideFolderResponseDto(
    val id: UUID,
    val name: String,
    val description: String?,
    val slideCount: Int
) {
    companion object {
        fun fromEntity(f: SlideFolder) = SlideFolderResponseDto(f.id, f.name, f.description, f.slides.size)
    }
}

data class CreateSlideDto(
    @field:NotBlank @field:Size(max = 2000) val url: String,
    @field:NotBlank @field:Size(max = 50) val mediaType: String,
    @field:NotBlank @field:Size(max = 255) val mediaFilename: String
)

data class SlidesRequest(@field:Valid val slides: List<CreateSlideDto>)

data class SlideResponseDto(
    val id: UUID,
    val url: String,
    val mediaType: String,
    val mediaFilename: String,
    val sortIndex: Int
) {
    companion object {
        fun fromEntity(s: ScreenSaverSlide) =
            SlideResponseDto(s.id, s.mediaFile.url, s.mediaFile.type, s.mediaFile.filename, s.sortIndex)
    }
}

data class ReorderSlidesRequest(
    @field:NotEmpty
    val slideIds: List<UUID>
)
