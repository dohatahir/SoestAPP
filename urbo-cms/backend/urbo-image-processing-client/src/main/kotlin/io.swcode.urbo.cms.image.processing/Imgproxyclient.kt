package io.swcode.urbo.cms.image.processing

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.logging.createLogger
import io.swcode.urbo.core.api.image.ImageFit
import io.swcode.urbo.core.api.image.ImageFormat
import io.swcode.urbo.core.api.image.ImageSpecs
import io.swcode.urbo.core.api.image.ProcessingType
import io.swcode.urbo.core.api.image.SignedImageUrl
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.io.File
import java.io.FileOutputStream
import java.util.*
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec

@Component
class ImgproxyClient(
    @param:Value("\${imgproxy.url}")
    private val baseUrl: String,

    @param:Value("\${imgproxy.key}")
    private val key: String,

    @param:Value("\${imgproxy.salt}")
    private val salt: String,

    @param:Value("\${aws.s3.bucketName}")
    private val bucketName: String,

    private val client: OkHttpClient,
) {

    fun probeImage(imageUrl: String): ProbedImageInfo {
        val sizeBytes = headOriginalForSize(imageUrl)

        val processed = processImageFromUrl(imageUrl, ImageSpecs.DEFAULT)

        if (!processed.file.delete()) {
            log.warn("Unable to delete temporary file: ${processed.file.absolutePath}")
        }

        return ProbedImageInfo(
            width = processed.width,
            height = processed.height,
            sizeBytes = sizeBytes
        )
    }


    private fun headOriginalForSize(imageUrl: String): Long {
        val request = Request.Builder()
            .url(imageUrl)
            .head()
            .build()

        val response = executeRequest(request)
        response.use { resp ->
            if (!resp.isSuccessful) {
                return -1L
            }
            return resp.header("Content-Length")?.toLongOrNull() ?: -1L
        }
    }

    fun buildSignedUrlForFile(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int,
    ): String {
        val sourceUrl = "s3://$bucketName/$fileName"

        val resizingType = when (fit) {
            ImageFit.FILL -> "fill"
            ImageFit.FIT -> "fit"
        }

        val fmt = when (format) {
            ImageFormat.JPEG -> "jpeg"
            ImageFormat.PNG -> "png"
            ImageFormat.WEBP -> "webp"
        }

        val opts = "resize:$resizingType:$width:$height/format:$fmt/quality:$quality"

        val b64 = Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(sourceUrl.toByteArray(Charsets.UTF_8))

        val path = "/$opts/$b64"
        val signedPath = signPath(key, salt, path)
        return "$baseUrl$signedPath"
    }

    fun buildSignedUrlForFileWithResult(
        fileName: String,
        width: Int,
        height: Int,
        fit: ImageFit,
        format: ImageFormat,
        quality: Int,
    ): SignedImageUrl {
        val url = buildSignedUrlForFile(fileName, width, height, fit, format, quality)
        val (resultWidth, resultHeight) = getResultSize(url)

        return SignedImageUrl(
            url = url,
            width = resultWidth,
            height = resultHeight,
            fit = fit,
            format = format
        )
    }

    private fun getResultSize(url: String): Pair<Int, Int> {
        val request = Request.Builder()
            .url(url)
            .get()
            .build()

        val response = executeRequest(request)
        response.use { resp ->
            val resultWidth = resp.header("X-Result-Width")?.toIntOrNull()
            val resultHeight = resp.header("X-Result-Height")?.toIntOrNull()

            if (!resp.isSuccessful || resultWidth == null || resultHeight == null) {
                throw UrboException(
                    "Imgproxy META request failed: $resp",
                    ErrorType.IMAGE_PROXY_API_ERROR
                )
            }

            return resultWidth to resultHeight
        }
    }

    fun processImageFromUrl(
        imageUrl: String,
        specs: ImageSpecs
    ): ProcessedImageResult {
        val path = buildProcessingPath(specs, imageUrl)
        val signedPath = signPath(key, salt, path)
        val url = "$baseUrl$signedPath"

        val response = executeRequest(url)
        response.use { resp ->
            val resultWidth = resp.header("X-Result-Width")?.toIntOrNull()
            val resultHeight = resp.header("X-Result-Height")?.toIntOrNull()

            if (!resp.isSuccessful || resultWidth == null || resultHeight == null) {
                throw UrboException(
                    "Imgproxy request failed or missing result headers: $resp, url: $url",
                    ErrorType.IMAGE_PROXY_API_ERROR,
                )
            }

            val tempFile = createTempFileFromResponse(resp)

            return ProcessedImageResult(
                file = tempFile,
                width = resultWidth,
                height = resultHeight,
            )
        }
    }

    private fun executeRequest(url: String): Response {
        val request = Request.Builder()
            .url(url)
            .get()
            .build()

        return executeRequest(request)
    }

    private fun executeRequest(request: Request): Response {
        try {
            return client.newCall(request).execute()
        } catch (e: Exception) {
            throw UrboException(
                "Unable to execute request: ${request.url}",
                ErrorType.IMAGE_PROXY_API_ERROR,
                e
            )
        }
    }

    private fun createTempFileFromResponse(response: Response): File {
        val body = response.body
        return body.byteStream().use { inputStream ->
            val tempFile = File.createTempFile("processed", ".jpeg")
            FileOutputStream(tempFile).use { outputStream ->
                inputStream.copyTo(outputStream)
            }
            tempFile
        }
    }

    private fun buildProcessingPath(specs: ImageSpecs, imageUrl: String): String {
        val resizePart = when (specs.processingType) {
            ProcessingType.FIT -> "resize:fit:${specs.width}:${specs.height}"
            ProcessingType.RESIZE -> "resize:fill:${specs.width}:${specs.height}"
        }

        val formatPart = "format:jpeg"
        val qualityPart = specs.quality.let { "/quality:$it" }

        val opts = "$resizePart/$formatPart$qualityPart"

        val b64 = Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(imageUrl.toByteArray(Charsets.UTF_8))

        return "/$opts/$b64"
    }

    private fun signPath(keyHex: String, saltHex: String, path: String): String {
        val keyBytes = hexStringToByteArray(keyHex)
        val saltBytes = hexStringToByteArray(saltHex)
        val hmac = Mac.getInstance("HmacSHA256").apply {
            init(SecretKeySpec(keyBytes, "HmacSHA256"))
            update(saltBytes)
        }
        val signature = Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(hmac.doFinal(path.toByteArray()))
        return "/$signature$path"
    }

    private fun hexStringToByteArray(hex: String): ByteArray {
        require(hex.length % 2 == 0) { "Hex string must be even-length" }
        return hex.chunked(2).map { it.toInt(16).toByte() }.toByteArray()
    }

    companion object {
        private val log = createLogger()
    }
}
