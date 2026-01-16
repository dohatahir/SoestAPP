package io.swcode.urbo.cms.image.processing

import io.swcode.urbo.cms.s3.api.S3Adapter
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.logging.createLogger
import io.swcode.urbo.core.api.image.*
import org.springframework.stereotype.Component
import java.net.URI
import java.util.*

@Component
class DefaultImageProcessingAdapter(
    private val client: ImgproxyClient,
    private val s3Adapter: S3Adapter
) : ImageProcessingAdapter {
    companion object {
        private val logger = createLogger()
    }

    override fun downloadAndProcessImage(imageUrl: String): ImageProcessingResult {
        return try {
            val thumbnailResult = client.processImageFromUrl(imageUrl, ImageSpecs.THUMBNAIL_RESOLUTION)
            val thumbnailFileName = uploadToS3(thumbnailResult)

            val highResResult = client.processImageFromUrl(imageUrl, ImageSpecs.HIGH_RESOLUTION)
            val highResFileName = uploadToS3(highResResult)

            ImageProcessingResult(imageUrl, thumbnailFileName, highResFileName)
        } catch (e: Exception) {
            logger.debug("Error processing image: ${e.message}", e)
            throw UrboException("Error processing image", ErrorType.UNEXPECTED, e)
        }
    }

    override fun downloadAndProcessImageConditionally(
        imageUrl: String,
        maxBytes: Long,
        maxDimension: Int
    ): SingleImageProcessingResult {
        return try {
            val info = client.probeImage(imageUrl)

            val tooBigBytes = info.sizeBytes != -1L && info.sizeBytes > maxBytes
            val tooBigResolution = info.width > maxDimension || info.height > maxDimension
            val needsDownscale = tooBigBytes || tooBigResolution

            val fileDto =
                if (needsDownscale) {
                    val processed = client.processImageFromUrl(imageUrl, ImageSpecs.DEFAULT)
                    uploadToS3(processed)
                } else {
                    uploadOriginalToS3(imageUrl, info)
                }

            SingleImageProcessingResult(
                imageSource = imageUrl,
                file = fileDto
            )
        } catch (e: Exception) {
            logger.debug("Error in single-image conditional processing: ${e.message}", e)
            throw UrboException("Error processing image", ErrorType.UNEXPECTED, e)
        }
    }

    private fun uploadOriginalToS3(imageUrl: String, info: ProbedImageInfo): ImageProcessingFileDto {
        val fileName = "${UUID.randomUUID()}.jpeg"
        val url = URI.create(imageUrl).toURL()

        url.openStream().use { input ->
            s3Adapter.putS3Object(input, fileName)
        }

        return ImageProcessingFileDto(
            filename = fileName,
            width = info.width,
            height = info.height
        )
    }

    override fun buildSignedUrlForFile(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int,
    ): String =
        client.buildSignedUrlForFile(
            fileName = fileName,
            width = width,
            height = height,
            fit = fit,
            format = format,
            quality = quality,
        )

    override fun buildSignedUrlForFileWithResult(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int,
    ): SignedImageUrl =
        client.buildSignedUrlForFileWithResult(
            fileName = fileName,
            width = width,
            height = height,
            fit = fit,
            format = format,
            quality = quality,
        )

    private fun uploadToS3(result: ProcessedImageResult): ImageProcessingFileDto {
        val fileName = "${UUID.randomUUID()}.jpeg"
        try {
            result.file.inputStream().use {
                s3Adapter.putS3Object(it, fileName)
            }
            return ImageProcessingFileDto(fileName, result.width, result.height)
        } finally {
            runCatching { result.file.delete() }
                .onFailure {
                    logger.warn(
                        "Failed to delete temporary file: ${result.file.absolutePath}",
                        it
                    )
                }
        }
    }
}