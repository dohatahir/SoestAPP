package io.swcode.urbo.cms.domain.model.shared

import io.swcode.urbo.core.api.image.ImageProcessingFileDto
import io.swcode.urbo.core.api.image.ImageProcessingResult
import jakarta.persistence.AttributeOverride
import jakarta.persistence.AttributeOverrides
import jakarta.persistence.Column
import jakarta.persistence.Embeddable
import jakarta.persistence.Embedded

@Embeddable
data class Image(

    @Column(name = "image_source")
    val source: String,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "filename", column = Column(name = "image_thumbnail_filename")),
        AttributeOverride(name = "width", column = Column(name = "image_thumbnail_width")),
        AttributeOverride(name = "height", column = Column(name = "image_thumbnail_height"))
    )
    var thumbnail: ImageFile? = null,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "filename", column = Column(name = "image_high_res_filename")),
        AttributeOverride(name = "width", column = Column(name = "image_high_res_width")),
        AttributeOverride(name = "height", column = Column(name = "image_high_res_height"))
    )
    var highRes: ImageFile? = null,

    @Column(name = "image_description")
    val description: String? = null,

    @Column(name = "image_copyright_holder")
    val copyrightHolder: String? = null,
) {
    fun from(imageProcessingResult: ImageProcessingResult): Image {
        return copy(
            thumbnail = imageProcessingResult.thumbnail?.let {
                ImageFile.of(it)
            },
            highRes = imageProcessingResult.highRes?.let {
                ImageFile.of(it)
            })
    }

    fun hasSourceChanged(newImage: Image?): Boolean {
        return newImage != null && (this.source != newImage.source)
    }
}

@Embeddable
data class ImageFile(
    val filename: String,
    var width: Int? = null,
    var height: Int? = null
) {
    companion object {
        fun of(dto: ImageProcessingFileDto): ImageFile {
            return ImageFile(
                dto.filename,
                dto.width,
                dto.height
            )
        }
    }
}