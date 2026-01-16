package io.swcode.urbo.cms.image.processing

import java.io.File

data class ProcessedImageResult(
    val file: File,
    val width: Int,
    val height: Int
)

data class ProbedImageInfo(
    val width: Int,
    val height: Int,
    val sizeBytes: Long
)