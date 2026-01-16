package io.swcode.urbo.cms.application.citizenService

import io.swcode.urbo.cms.application.citizenService.dto.*
import io.swcode.urbo.cms.domain.model.citizenService.CitizenServiceService
import io.swcode.urbo.cms.domain.model.citizenService.tag.TagService
import jakarta.validation.Valid
import jakarta.validation.constraints.Size
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.SortDefault
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1")
@Validated
open class CitizenController {
    @Autowired
    private var _citizenServiceService: CitizenServiceService? = null
    
    @Autowired
    private var _tagService: TagService? = null
    
    protected open fun getCitizenServiceService(): CitizenServiceService = _citizenServiceService ?: throw IllegalStateException("citizenServiceService not initialized")
    
    protected open fun getTagService(): TagService = _tagService ?: throw IllegalStateException("tagService not initialized")

    @PostMapping("/citizenServices")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun createCitizenService(@RequestBody @Valid createCitizenServiceDto: CreateCitizenServiceDto): ResponseEntity<CitizenServiceResponseDto> {
        getCitizenServiceService().createCitizenService(createCitizenServiceDto).also {
            return ResponseEntity.ok(CitizenServiceResponseDto.fromDomain(it))
        }
    }

    @PutMapping("/citizenServices/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun updateCitizenService(
        @PathVariable id: UUID,
        @RequestBody @Valid updateCitizenServiceDto: UpdateCitizenServiceDto
    ): ResponseEntity<CitizenServiceResponseDto> {
        updateCitizenServiceDto.toEntity(id).also {
            getCitizenServiceService().update(it)
            return ResponseEntity.ok(CitizenServiceResponseDto.fromDomain(it))
        }
    }

    @DeleteMapping("/citizenServices/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_DELETE)")
    open fun deleteCitizenService(@PathVariable id: UUID): ResponseEntity<Unit> {
        getCitizenServiceService().delete(id).also {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/citizenServices")
    open fun getCitizenServices(
        @RequestParam(required = false) tagId: @org.hibernate.validator.constraints.UUID UUID?,
        @RequestParam(required = false) visible: Boolean?,
        @RequestParam(required = false) favorite: Boolean?,
        @RequestParam(required = false, defaultValue = "false") withoutTag: Boolean = false,
        @RequestParam(required = false) sourceType: SourceType?,
        pageable: Pageable
    ): Page<CitizenServiceResponseDto> {
        return getCitizenServiceService().getCitizenServices(pageable, tagId, visible, favorite, withoutTag, sourceType)
    }

    @PatchMapping("/citizenServices/{id}/visibility")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun updateCitizenServiceVisibility(@PathVariable id: UUID, @RequestParam visible: Boolean): ResponseEntity<Unit> {
        getCitizenServiceService().updateVisibility(id, visible)
        return ResponseEntity.noContent().build()
    }

    @PatchMapping("/citizenServices/{id}/favorite")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun updateCitizenServiceFavorite(@PathVariable id: UUID, @RequestParam favorite: Boolean): ResponseEntity<Unit> {
        getCitizenServiceService().updateFavorite(id, favorite).also {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/citizenServices/{id}")
    open fun getCitizenService(@PathVariable id: UUID): ResponseEntity<CitizenServiceResponseDto> {
        val citizenServiceResponse = getCitizenServiceService().getCitizenService(id)
        return ResponseEntity.ok(citizenServiceResponse)
    }

    @GetMapping("/citizenServices/search")
    open fun searchCitizenServices(
        @SortDefault(sort = ["dateCreated"], direction = Sort.Direction.DESC)
        @RequestParam(required = false) @Size(max = 200) keyword: String?,
        pageable: Pageable
    ): Page<CitizenServiceResponseDto> {
        return getCitizenServiceService().searchCitizenServices(keyword, pageable)
    }

    @GetMapping("/citizenServices/tags")
    open fun getAllTags(): List<TagDto> {
        return getTagService().getAllTags().map { TagDto.fromEntity(it) }
    }

    @GetMapping("/citizenServices/tags/{id}")
    open fun getTagById(@PathVariable id: UUID): ResponseEntity<TagDto> {
        val tag = getTagService().getTagById(id)
        return ResponseEntity.ok(TagDto.fromEntity(tag))
    }

    @PostMapping("/citizen-service-tags")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun createTag(@RequestBody tagDto: CreateTagDto): ResponseEntity<TagDto> {
        getTagService().createTag(CreateTagDto.toEntity(tagDto)).also { tag ->
            return ResponseEntity.ok(TagDto.fromEntity(tag))
        }
    }

    @PatchMapping("/tags/{tagId}/citizen-services")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun assignCitizenServicesToTag(
        @PathVariable tagId: UUID,
        @RequestBody citizenServiceIds: List<UUID>
    ): ResponseEntity<Unit> {
        getCitizenServiceService().updateTagAssignments(tagId, citizenServiceIds).also {
            return ResponseEntity.noContent().build()
        }
    }

    @DeleteMapping("/citizen-service-tags/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_DELETE)")
    open fun deleteTag(@PathVariable id: UUID): ResponseEntity<Unit> {
        getTagService().deleteTag(id).also {
            return ResponseEntity.noContent().build()
        }
    }

    @PutMapping("/citizen-service-tags")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CITIZEN_SERVICE_WRITE)")
    open fun createOrUpdateTag(@RequestBody tagDto: CreateTagDto): ResponseEntity<TagDto> {
        getTagService().createOrUpdateTag(CreateTagDto.toEntity(tagDto)).also {
            return ResponseEntity.ok(TagDto.fromEntity(it))
        }
    }
}
