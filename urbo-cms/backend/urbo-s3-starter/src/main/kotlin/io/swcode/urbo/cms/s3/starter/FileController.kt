package io.swcode.urbo.cms.s3.starter

import io.swcode.urbo.cms.s3.api.S3Adapter
import io.swcode.urbo.common.utils.generateUUIDFilename
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import java.time.Duration

@RestController
@RequestMapping("/files")
open class FileController(private val s3Adapter: S3Adapter) {

    @GetMapping("/{fileName}")
    fun downloadVisualFile(@PathVariable fileName: String): ResponseEntity<Unit> {
        s3Adapter.requestSignedDownloadUrl(fileName, Duration.ofDays(1)).let {
            return ResponseEntity.status(302).location(it.toURI()).build()
        }
    }

    @GetMapping("/{fileName}/url")
    fun getFile(@PathVariable fileName: String): ResponseEntity<FileResponse> {
        s3Adapter.requestSignedDownloadUrl(fileName, Duration.ofDays(1)).let {
            return ResponseEntity.ok(FileResponse(it))
        }
    }

    @PostMapping
    fun uploadFile(@RequestParam("file") file: MultipartFile): ResponseEntity<String> {
        file.originalFilename.generateUUIDFilename().let {
            s3Adapter.putS3Object(file.inputStream, it)
            return ResponseEntity.ok(it)
        }
    }
}