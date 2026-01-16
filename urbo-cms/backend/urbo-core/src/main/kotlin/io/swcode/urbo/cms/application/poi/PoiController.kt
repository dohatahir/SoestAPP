package io.swcode.urbo.cms.application.poi

import io.swcode.urbo.cms.application.poi.dto.PoiResponseDto
import io.swcode.urbo.cms.domain.model.poi.PoiService
import io.swcode.urbo.cms.domain.model.poi.PoiType
import java.time.Instant
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@Validated
open class PoiController {
    @Autowired
    private var _poiService: PoiService? = null
    
    protected open fun getPoiService(): PoiService = _poiService ?: throw IllegalStateException("poiService not initialized")

    @GetMapping("/v1/pois/{id}")
    open fun getPoi(@PathVariable id: UUID): ResponseEntity<PoiResponseDto> {
        return getPoiService().findById(id)?.let {
            ResponseEntity.ok(PoiResponseDto.fromDomain(it))
        } ?: ResponseEntity.notFound().build()
    }

    @GetMapping("/v1/pois")
    open fun findPois(
        @RequestParam(required = false, defaultValue = "") categoryIds: List<UUID>,
        @RequestParam(required = false) type: PoiType?,
        @RequestParam(required = false) validFrom: Instant?,
        @RequestParam(required = false) validTo: Instant?,
        @PageableDefault(
            size = 10,
            sort = ["dateModified"],
            direction = Sort.Direction.DESC
        ) pageable: Pageable
    ): ResponseEntity<Page<PoiResponseDto>> {
        return ResponseEntity.ok(
            getPoiService()
                .findAll(categoryIds, type, validFrom, validTo, pageable)
                .map { PoiResponseDto.fromDomain(it) }
        )
    }

    @DeleteMapping("/v1/pois/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).POI_DELETE)")
    open fun deletePoi(@PathVariable id: UUID): ResponseEntity<Unit> {
        return if (getPoiService().deleteById(id)) {
            ResponseEntity.noContent().build()
        } else {
            ResponseEntity.notFound().build()
        }
    }

    @DeleteMapping("/v1/pois")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).POI_DELETE)")
    open fun deleteAllPois(): ResponseEntity<Unit> {
        getPoiService().deleteAll()
        return ResponseEntity.noContent().build()
    }
}