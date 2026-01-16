package io.swcode.urbo.cms.application.parking

import io.swcode.urbo.cms.application.parking.dto.ParkingPushIntegrationRequest
import io.swcode.urbo.cms.application.parking.response.ParkingAreaResponseDto
import io.swcode.urbo.cms.domain.model.parking.ParkingService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/parking-areas")
open class ParkingPushIntegrationController(private val parkingService: ParkingService) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody @Valid dto: ParkingPushIntegrationRequest): ResponseEntity<ParkingAreaResponseDto> {
        val saved = parkingService.save(dto.toDomain())
        return ResponseEntity.ok(ParkingAreaResponseDto.fromDomain(saved))
    }
}
