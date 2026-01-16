package io.swcode.urbo.cms.application.poi

import io.swcode.urbo.cms.application.poi.dto.PoiPushIntegrationRequest
import io.swcode.urbo.cms.application.poi.dto.PoiResponseDto
import io.swcode.urbo.cms.domain.model.poi.PoiIntegrationService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/pois")
open class PoiPushIntegrationController(private val poiService: PoiIntegrationService) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody @Valid dto: PoiPushIntegrationRequest): ResponseEntity<PoiResponseDto> {
        poiService.save(dto.toDomain()).let { poi -> return ResponseEntity.ok(PoiResponseDto.fromDomain(poi)) }
    }
}
