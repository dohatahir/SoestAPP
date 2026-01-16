package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.CreateSteleDto
import io.swcode.urbo.stele.application.dto.SteleResponseDto
import io.swcode.urbo.stele.application.dto.UpdateSteleDto
import io.swcode.urbo.stele.domain.SteleService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1/steles")
open class SteleController {
    @Autowired
    private var _steleService: SteleService? = null

    protected open fun getSteleService(): SteleService = _steleService ?: throw IllegalStateException("steleService not initialized")

    @PostMapping
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_WRITE)")
    open fun createStele(@RequestBody @Valid createDto: CreateSteleDto): ResponseEntity<SteleResponseDto> {
        getSteleService().createStele(createDto.toEntity(), createDto.steleConfigurationId).let {
            return ResponseEntity.ok(SteleResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_WRITE)")
    open fun updateStele(
        @PathVariable id: UUID,
        @RequestBody @Valid updateDto: UpdateSteleDto
    ): ResponseEntity<SteleResponseDto> {
        getSteleService().updateStele(id, updateDto.toEntity(id), updateDto.steleConfigurationId).let {
            return ResponseEntity.ok(SteleResponseDto.fromEntity(it))
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_WRITE)")
    open fun deleteStele(@PathVariable id: UUID): ResponseEntity<Unit> {
        getSteleService().deleteStele(id).let {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping
    open fun getAllSteles(pageable: Pageable): ResponseEntity<Page<SteleResponseDto>> {
        getSteleService().getAllSteles(pageable).let {
            return ResponseEntity.ok(it.map(SteleResponseDto::fromEntity))
        }
    }

    @GetMapping("/{id}")
    open fun getStele(@PathVariable id: UUID): ResponseEntity<SteleResponseDto> {
        getSteleService().getSteleById(id).let {
            return ResponseEntity.ok(SteleResponseDto.fromEntity(it))
        }
    }
}