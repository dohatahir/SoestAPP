package io.swcode.urbo.stele.domain.steleconfiguration

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.domain.slidefolder.ScreenSaverSlideRepository
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional
open class SteleConfigurationService {
    @Autowired
    private var _steleConfigurationRepository: SteleConfigurationRepository? = null

    @Autowired
    private var _screenSaverSlideRepository: ScreenSaverSlideRepository? = null

    protected open fun getSteleConfigurationRepository(): SteleConfigurationRepository = _steleConfigurationRepository ?: throw IllegalStateException("steleConfigurationRepository not initialized")

    protected open fun getScreenSaverSlideRepository(): ScreenSaverSlideRepository = _screenSaverSlideRepository ?: throw IllegalStateException("screenSaverSlideRepository not initialized")

    open fun createSteleConfiguration(steleConfiguration: SteleConfiguration): SteleConfiguration {
        return getSteleConfigurationRepository().save(steleConfiguration)
    }

    open fun updateSteleConfiguration(id: UUID, updatedConfiguration: SteleConfiguration): SteleConfiguration {
        getSteleConfigurationById(id).let {
            it.updateFrom(updatedConfiguration)
            return it
        }
    }

    /**
     * Builds a screensaver playlist by processing folder selections in order.
     *
     * For each folder selection, takes the specified number of slides in circular fashion.
     * When a folder is referenced multiple times, it continues from where it left off,
     * wrapping around to the beginning when reaching the end.
     *
     * Example: Folder A has slides [a1, a2, a3, a4]
     * - Selection 1: Folder A, take 2 → [a1, a2]
     * - Selection 2: Folder A, take 2 → [a3, a4]
     * - Selection 3: Folder A, take 2 → [a1, a2] (wraps around)
     *
     * @param configId The stele configuration ID
     * @return Ordered list of slides for the screensaver playlist
     */
    open fun buildScreensaverPlaylist(configId: UUID): List<ScreenSaverSlide> {
        val configuration = getSteleConfigurationById(configId)

        val folderIterator = mutableMapOf<UUID, Iterator<ScreenSaverSlide>>()

        return configuration.screensaver.folderSelections.flatMap { selection ->
            val iterator = folderIterator.getOrPut(selection.folderId) {
                val slides = getScreenSaverSlideRepository()
                    .findAllByFolderIdOrderBySortIndexAsc(selection.folderId)

                if (slides.isEmpty()) return@flatMap emptyList()

                generateSequence { slides }.flatten().iterator()
            }

            List(selection.takeCount) { iterator.next() }
        }
    }

    open fun getContentPages(
        steleConfigurationId: UUID,
        type: ContentPageType? = null,
    ): List<ContentPage> {
        val config = getSteleConfigurationById(steleConfigurationId)

        return config.contentPages
            .asSequence()
            .let { seq ->
                if (type != null) seq.filter { it.type == type } else seq
            }
            .toList()
    }

    open fun deleteSteleConfiguration(id: UUID) {
        getSteleConfigurationById(id).let {
            getSteleConfigurationRepository().delete(it)
        }
    }

    open fun getAllSteleConfigurations(pageable: Pageable): Page<SteleConfiguration> {
        return getSteleConfigurationRepository().findAll(pageable)
    }

    open fun getSteleConfigurationById(id: UUID): SteleConfiguration {
        return getSteleConfigurationRepository().findByIdOrNull(id)
            ?: throw UrboException("Stele configuration not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
    }
}