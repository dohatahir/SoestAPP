package io.swcode.urbo.cms.application

import io.swcode.urbo.core.api.image.ImageFit
import io.swcode.urbo.core.api.image.ImageFormat
import io.swcode.urbo.core.api.image.ImageProcessingAdapter
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import java.net.URI

data class ImgproxyUrlResponse(
    val url: String,
    val width: Int,
    val height: Int,
    val fit: ImageFit,
    val format: ImageFormat
)

@RestController
@RequestMapping("/images")
open class ImageController(
    private val adapter: ImageProcessingAdapter
) {

    @GetMapping("/{fileName}")
    fun getImage(
        @PathVariable fileName: String,
        @RequestParam(defaultValue = "FILL") fit: ImageFit,
        @RequestParam(defaultValue = "800") w: Int,
        @RequestParam(defaultValue = "600") h: Int,
        @RequestParam(defaultValue = "JPEG") format: ImageFormat,
        @RequestParam(defaultValue = "100") quality: Int,
    ): ResponseEntity<Unit> {

        val url = adapter.buildSignedUrlForFile(
            fileName = fileName,
            width = w,
            height = h,
            fit = fit,
            format = format,
            quality = quality,
        )

        return ResponseEntity
            .status(302)
            .location(URI.create(url))
            .build()
    }


    @GetMapping("/{fileName}/metadata")
    fun getImageMetadata(
        @PathVariable fileName: String,
        @RequestParam(defaultValue = "FILL") fit: ImageFit,
        @RequestParam(defaultValue = "800") w: Int,
        @RequestParam(defaultValue = "600") h: Int,
        @RequestParam(defaultValue = "JPEG") format: ImageFormat,
        @RequestParam(defaultValue = "100") quality: Int,
    ): ResponseEntity<ImgproxyUrlResponse> {

        val result = adapter.buildSignedUrlForFileWithResult(
            fileName = fileName,
            width = w,
            height = h,
            fit = fit,
            format = format,
            quality = quality,
        )

        return ResponseEntity.ok(
            ImgproxyUrlResponse(
                url = result.url,
                width = result.width,
                height = result.height,
                fit = result.fit,
                format = result.format
            )
        )
    }
}
