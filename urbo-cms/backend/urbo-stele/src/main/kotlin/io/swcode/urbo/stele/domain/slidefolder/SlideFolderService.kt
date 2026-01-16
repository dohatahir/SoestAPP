package io.swcode.urbo.stele.domain.slidefolder

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.application.dto.CreateSlideDto
import io.swcode.urbo.stele.domain.steleconfiguration.Media
import io.swcode.urbo.stele.domain.steleconfiguration.ScreenSaverSlide
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional
open class SlideFolderService {
    @Autowired
    private var _folderRepo: SlideFolderRepository? = null

    @Autowired
    private var _slideRepo: ScreenSaverSlideRepository? = null

    protected open fun getFolderRepo(): SlideFolderRepository = _folderRepo ?: throw IllegalStateException("folderRepo not initialized")

    protected open fun getSlideRepo(): ScreenSaverSlideRepository = _slideRepo ?: throw IllegalStateException("slideRepo not initialized")

    open fun createFolder(name: String, description: String?): SlideFolder {
        return getFolderRepo().save(SlideFolder(name = name, description = description))
    }

    open fun updateFolder(id: UUID, name: String, description: String?): SlideFolder {
        val folder = getFolderRepo().findById(id).orElseThrow()
        folder.name = name
        folder.description = description
        return folder
    }

    open fun deleteFolder(id: UUID) {
        getFolderRepo().deleteById(id)
    }

    open fun getFolder(id: UUID): SlideFolder =
        getFolderRepo().findById(id).orElseThrow()

    open fun listFolders(search: String?, pageable: Pageable): Page<SlideFolder> =
        if (search.isNullOrBlank()) getFolderRepo().findAll(pageable)
        else getFolderRepo().findByNameContainingIgnoreCase(search, pageable)

    open fun addSlidesBatch(folderId: UUID, dtos: List<CreateSlideDto>): List<ScreenSaverSlide> {
        val folder = getFolderRepo().findById(folderId).orElseThrow()
        val startIndex = getSlideRepo().countByFolderId(folderId).toInt()

        val slides = dtos.mapIndexed { idx, dto ->
            ScreenSaverSlide(
                id = UUID.randomUUID(),
                mediaFile = Media(dto.url, dto.mediaType, dto.mediaFilename),
                folder = folder,
                sortIndex = startIndex + idx
            ).also { folder.addSlide(it) }
        }

        getFolderRepo().save(folder)
        return slides
    }

    open fun listSlides(folderId: UUID, pageable: Pageable): Page<ScreenSaverSlide> =
        getSlideRepo().findAllByFolderIdOrderBySortIndexAsc(folderId, pageable)

    open fun deleteSlide(folderId: UUID, slideId: UUID) {
        val folder = getFolderRepo().findById(folderId)
            .orElseThrow { UrboException("Folder not found", ErrorType.RESOURCE_NOT_FOUND) }
        val slide =
            getSlideRepo().findById(slideId).orElseThrow { UrboException("Slide not found", ErrorType.RESOURCE_NOT_FOUND) }

        folder.slides.removeIf { it.id == slideId }
        getFolderRepo().save(folder)
        getSlideRepo().delete(slide)
        normalizeSortIndices(folderId)
    }

    open fun reorderSlides(folderId: UUID, slideIds: List<UUID>) {
        val current = getSlideRepo().findByFolderIdOrderBySortIndexAsc(folderId)

        val currentIds = current.map { it.id }.toSet()
        val incomingIds = slideIds.toSet()

        if (currentIds != incomingIds) {
            throw UrboException("Slide set mismatch for folder $folderId", ErrorType.INVALID_REQUEST)
        }

        val indexById = slideIds.withIndex().associate { it.value to it.index }

        current.forEach { slide ->
            slide.sortIndex = indexById.getValue(slide.id)
        }

        getSlideRepo().saveAll(current)
    }

    private fun normalizeSortIndices(folderId: UUID) {
        val ordered = getSlideRepo().findByFolderIdOrderBySortIndexAsc(folderId)
        ordered.forEachIndexed { idx, s -> s.sortIndex = idx }
        getSlideRepo().saveAll(ordered)
    }
}