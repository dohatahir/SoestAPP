package io.swcode.urbo.core.api.image

const val DEFAULT_BACKGROUND_COLOR = "255,255,255"

enum class ImageSpecs(
    val width: Int,
    val height: Int,
    val quality: Int,
    val backgroundColor: String,
    val noRotation: Boolean,
    val processingType: ProcessingType
) {

    THUMBNAIL_RESOLUTION(256, 512, 60, DEFAULT_BACKGROUND_COLOR, true, ProcessingType.FIT),
    HIGH_RESOLUTION(4000, 4000, 80, DEFAULT_BACKGROUND_COLOR, true, ProcessingType.FIT),
    DEFAULT(1920, 1080, 90, DEFAULT_BACKGROUND_COLOR, true, ProcessingType.FIT);
}

enum class ProcessingType {
    FIT,
    RESIZE
}
