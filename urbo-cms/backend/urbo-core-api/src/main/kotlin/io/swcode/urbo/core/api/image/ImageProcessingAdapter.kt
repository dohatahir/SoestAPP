package io.swcode.urbo.core.api.image

interface ImageProcessingAdapter {

    fun downloadAndProcessImage(imageUrl: String): ImageProcessingResult

    fun downloadAndProcessImageConditionally(
        imageUrl: String,
        maxBytes: Long = 10L * 1024 * 1024,
        maxDimension: Int = 1920
    ): SingleImageProcessingResult

    fun buildSignedUrlForFile(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int = 100,
    ): String

    fun buildSignedUrlForFileWithResult(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int = 100,
    ): SignedImageUrl
}