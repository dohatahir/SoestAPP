package io.swcode.urbo.cms.domain.command.handler

import io.swcode.urbo.cms.domain.command.DownloadPoiImageCommand
import io.swcode.urbo.cms.domain.model.poi.PoiRepository
import io.swcode.urbo.command.api.CommandHandler
import io.swcode.urbo.common.logging.createLogger
import io.swcode.urbo.core.api.image.ImageProcessingAdapter
import org.springframework.stereotype.Component

@Component
open class DownloadPoiImageCommandHandler(
    private val poiRepository: PoiRepository,
    private val imageProcessingAdapter: ImageProcessingAdapter
): CommandHandler<DownloadPoiImageCommand> {

    companion object {
        private val logger = createLogger()
    }
    override fun handle(command: DownloadPoiImageCommand) {
        poiRepository.findById(command.poiId).orElse(null)?.also { poi ->
            val imageProcessingResult = imageProcessingAdapter.downloadAndProcessImage(command.image.source)
            poi.image = command.image.from(imageProcessingResult)
            poiRepository.save(poi)
        } ?: logger.info("Poi entity not found ${command.poiId}, no image download required")
    }
}