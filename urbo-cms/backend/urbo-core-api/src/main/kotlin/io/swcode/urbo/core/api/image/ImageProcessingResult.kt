package io.swcode.urbo.core.api.image

data class ImageProcessingResult(
    val imageSource: String,
    val thumbnail: ImageProcessingFileDto? = null,
    val highRes: ImageProcessingFileDto? = null,
    val description: String? = null,
    val copyrightHolder: String? = null
)

data class SingleImageProcessingResult (
    val imageSource: String,
    val file: ImageProcessingFileDto,
    val description: String? = null,
    val copyrightHolder: String? = null
)

data class ImageProcessingFileDto(
    val filename: String,
    var width: Int? = null,
    var height: Int? = null
)

data class SignedImageUrl(
    val url: String,
    val width: Int,
    val height: Int,
    val fit: ImageFit,
    val format: ImageFormat
)

enum class ImageFit {
    FILL,
    FIT;
}

enum class ImageFormat {
    JPEG,
    WEBP,
    PNG;
}

