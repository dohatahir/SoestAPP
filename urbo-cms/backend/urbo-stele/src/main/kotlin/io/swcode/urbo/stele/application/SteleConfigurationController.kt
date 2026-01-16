package io.swcode.urbo.stele.application

import io.swcode.urbo.stele.application.dto.ContentPageResponseDto
import io.swcode.urbo.stele.application.dto.CreateSteleConfigurationDto
import io.swcode.urbo.stele.application.dto.ScreensaverPlaylistResponseDto
import io.swcode.urbo.stele.application.dto.SteleConfigurationResponseDto
import io.swcode.urbo.stele.application.dto.UpdateSteleConfigurationDto
import io.swcode.urbo.stele.domain.steleconfiguration.ContentPageType
import io.swcode.urbo.stele.domain.steleconfiguration.SteleConfigurationService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1/stele-configurations")
open class SteleConfigurationController {
    @Autowired
    private var _steleConfigurationService: SteleConfigurationService? = null

    protected open fun getSteleConfigurationService(): SteleConfigurationService = _steleConfigurationService ?: throw IllegalStateException("steleConfigurationService not initialized")

    @PostMapping
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun createSteleConfiguration(@RequestBody @Valid createDto: CreateSteleConfigurationDto): ResponseEntity<SteleConfigurationResponseDto> {
        getSteleConfigurationService().createSteleConfiguration(createDto.toEntity()).let {
            return ResponseEntity.ok(SteleConfigurationResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun updateSteleConfiguration(
        @PathVariable id: UUID,
        @RequestBody @Valid updateDto: UpdateSteleConfigurationDto
    ): ResponseEntity<SteleConfigurationResponseDto> {
        getSteleConfigurationService().updateSteleConfiguration(id, updateDto.toEntity(id)).let {
            return ResponseEntity.ok(SteleConfigurationResponseDto.fromEntity(it))
        }
    }

    @GetMapping("/{id}/screensaver")
    open fun getScreensaver(@PathVariable id: UUID): ResponseEntity<ScreensaverPlaylistResponseDto> {
        val playlist = getSteleConfigurationService().buildScreensaverPlaylist(id)
        val config = getSteleConfigurationService().getSteleConfigurationById(id)
        return ResponseEntity.ok(ScreensaverPlaylistResponseDto.fromDomain(config, playlist))
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.stele.application.StelePermission).STELE_CONFIGURATION_WRITE)")
    open fun deleteSteleConfiguration(@PathVariable id: UUID): ResponseEntity<Unit> {
        getSteleConfigurationService().deleteSteleConfiguration(id).let {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping
    open fun getAllSteleConfigurations(pageable: Pageable): ResponseEntity<Page<SteleConfigurationResponseDto>> {
        getSteleConfigurationService().getAllSteleConfigurations(pageable).let {
            return ResponseEntity.ok(it.map(SteleConfigurationResponseDto::fromEntity))
        }
    }

    @GetMapping("/{id}")
    open fun getSteleConfiguration(@PathVariable id: UUID): ResponseEntity<SteleConfigurationResponseDto> {
        getSteleConfigurationService().getSteleConfigurationById(id).let {
            return ResponseEntity.ok(SteleConfigurationResponseDto.fromEntity(it))
        }
    }

    @GetMapping("/{id}/content-pages")
    open fun getContentPages(
        @PathVariable id: UUID,
        @RequestParam(required = false) type: ContentPageType?,
    ): ResponseEntity<List<ContentPageResponseDto>> {
        val pages = getSteleConfigurationService().getContentPages(id, type)

        val dtos = pages.mapIndexed { index, page ->
            ContentPageResponseDto.fromEntity(page, index)
        }

        return ResponseEntity.ok(dtos)
    }
}
