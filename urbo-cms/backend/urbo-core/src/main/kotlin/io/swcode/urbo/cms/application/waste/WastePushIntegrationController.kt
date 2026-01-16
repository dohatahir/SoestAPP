package io.swcode.urbo.cms.application.waste

import io.swcode.urbo.cms.application.waste.assembler.WasteAssembler
import io.swcode.urbo.cms.application.waste.dto.WastePushIntegrationRequest
import io.swcode.urbo.cms.application.waste.response.WasteResponseDto
import io.swcode.urbo.cms.domain.model.waste.service.WasteIntegrationService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/wastes")
open class WastePushIntegrationController(
    private val wasteIntegrationService: WasteIntegrationService,
    private val wasteAssembler: WasteAssembler
) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody @Valid dto: WastePushIntegrationRequest): ResponseEntity<WasteResponseDto> {
        wasteIntegrationService.save(dto.toDomain()).let { waste -> return ResponseEntity.ok(wasteAssembler.toResponseDto(waste)) }
    }
}
