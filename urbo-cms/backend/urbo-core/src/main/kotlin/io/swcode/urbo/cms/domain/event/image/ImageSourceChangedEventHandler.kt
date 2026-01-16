package io.swcode.urbo.cms.domain.event.image

import io.swcode.urbo.cms.domain.command.DeleteImageCommand
import io.swcode.urbo.cms.domain.command.DownloadEventImageCommand
import io.swcode.urbo.cms.domain.command.DownloadNewsImageCommand
import io.swcode.urbo.cms.domain.command.DownloadPoiImageCommand
import io.swcode.urbo.command.api.CommandBus
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component

@Component
open class ImageSourceChangedEventHandler(private val commandBus: CommandBus) {

    @EventListener
    fun handleImageChanged(imageChangedEvent: ImageSourceChangedEvent) {
        imageChangedEvent.image?.let {
            commandBus.submitAsyncCommand(DeleteImageCommand(image = it))
        }

        when (imageChangedEvent.entityType) {
            EntityType.NEWS -> handleNewsImageChange(imageChangedEvent)
            EntityType.EVENT -> handleEventImageChange(imageChangedEvent)
            EntityType.POI -> handlePoiImageChange(imageChangedEvent)
        }
    }

    private fun handleNewsImageChange(event: ImageSourceChangedEvent) {
        event.imageRequest?.also { requestImage ->
            commandBus.submitAsyncCommand(
                DownloadNewsImageCommand(
                    newsId = event.id,
                    image = requestImage
                )
            )
        }
    }

    private fun handleEventImageChange(event: ImageSourceChangedEvent) {
        event.imageRequest?.also { requestImage ->
            commandBus.submitAsyncCommand(
                DownloadEventImageCommand(
                    eventId = event.id,
                    image = requestImage
                )
            )
        }
    }

    private fun handlePoiImageChange(event: ImageSourceChangedEvent) {
        event.imageRequest?.also { requestImage ->
            commandBus.submitAsyncCommand(
                DownloadPoiImageCommand(
                    poiId = event.id,
                    image = requestImage
                )
            )
        }
    }
}
