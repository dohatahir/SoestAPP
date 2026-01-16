package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.*
import io.swcode.urbo.stele.domain.slidefolder.SlideFolderService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1/slide-folders")
open class SlideFolderController {
    @Autowired
    private var _folderService: SlideFolderService? = null

    protected open fun getFolderService(): SlideFolderService = _folderService ?: throw IllegalStateException("folderService not initialized")

    @PostMapping
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun create(@RequestBody @Valid dto: CreateSlideFolderDto): ResponseEntity<SlideFolderResponseDto> {
        val saved = getFolderService().createFolder(dto.name, dto.description)
        return ResponseEntity.ok(SlideFolderResponseDto.fromEntity(saved))
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun update(
        @PathVariable id: UUID,
        @RequestBody @Valid dto: UpdateSlideFolderDto
    ): ResponseEntity<SlideFolderResponseDto> {
        val updated = getFolderService().updateFolder(id, dto.name, dto.description)
        return ResponseEntity.ok(SlideFolderResponseDto.fromEntity(updated))
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun delete(@PathVariable id: UUID): ResponseEntity<Unit> {
        getFolderService().deleteFolder(id)
        return ResponseEntity.noContent().build()
    }

    @GetMapping
    open fun list(
        @RequestParam(required = false) search: String?,
        pageable: Pageable
    ): ResponseEntity<Page<SlideFolderResponseDto>> {
        val page = getFolderService().listFolders(search, pageable).map(SlideFolderResponseDto::fromEntity)
        return ResponseEntity.ok(page)
    }

    @GetMapping("/{id}")
    open fun get(@PathVariable id: UUID): ResponseEntity<SlideFolderResponseDto> {
        val folder = getFolderService().getFolder(id)
        return ResponseEntity.ok(SlideFolderResponseDto.fromEntity(folder))
    }

    @PostMapping("/{id}/slides")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun createSlides(
        @PathVariable id: UUID,
        @RequestBody @Valid body: SlidesRequest
    ): ResponseEntity<List<SlideResponseDto>> {
        val saved = getFolderService().addSlidesBatch(id, body.slides)
        return ResponseEntity.ok(saved.map(SlideResponseDto::fromEntity))
    }

    @PutMapping("/{id}/slides")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun putSlidesOrder(
        @PathVariable id: UUID,
        @RequestBody @Valid body: ReorderSlidesRequest
    ): ResponseEntity<Unit> {
        getFolderService().reorderSlides(id, body.slideIds)
        return ResponseEntity.noContent().build()
    }

    @GetMapping("/{id}/slides")
    open fun listSlides(@PathVariable id: UUID, pageable: Pageable): ResponseEntity<Page<SlideResponseDto>> {
        val page = getFolderService().listSlides(id, pageable).map(SlideResponseDto::fromEntity)
        return ResponseEntity.ok(page)
    }

    @DeleteMapping("/{id}/slides/{slideId}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun deleteSlide(@PathVariable id: UUID, @PathVariable slideId: UUID): ResponseEntity<Unit> {
        getFolderService().deleteSlide(id, slideId)
        return ResponseEntity.noContent().build()
    }
}
