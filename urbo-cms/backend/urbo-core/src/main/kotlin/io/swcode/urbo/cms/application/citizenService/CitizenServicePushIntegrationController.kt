package io.swcode.urbo.cms.application.citizenService

import io.swcode.urbo.cms.application.citizenService.dto.CitizenServicePushIntegrationRequest
import io.swcode.urbo.cms.application.citizenService.dto.CitizenServiceResponseDto
import io.swcode.urbo.cms.domain.model.citizenService.CitizenServiceIntegrationService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/citizen-services")
open class CitizenServicePushIntegrationController(private val citizenServiceIntegrationService: CitizenServiceIntegrationService) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody @Valid dto: CitizenServicePushIntegrationRequest): ResponseEntity<CitizenServiceResponseDto> {
        citizenServiceIntegrationService.save(dto.toDomain()).let { citizenService -> return ResponseEntity.ok(CitizenServiceResponseDto.fromDomain(citizenService)) }
    }
}
