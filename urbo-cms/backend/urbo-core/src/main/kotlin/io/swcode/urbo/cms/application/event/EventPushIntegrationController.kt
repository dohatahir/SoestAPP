package io.swcode.urbo.cms.application.event

import io.swcode.urbo.cms.application.event.dto.EventPushIntegrationRequest
import io.swcode.urbo.cms.application.event.response.EventResponseDto
import io.swcode.urbo.cms.domain.model.event.EventIntegrationService
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/events")
open class EventPushIntegrationController(private val eventService: EventIntegrationService) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody dto: EventPushIntegrationRequest): ResponseEntity<EventResponseDto> {
        eventService.save(dto.toDomain()).let {
            return ResponseEntity.ok(EventResponseDto.fromEntity(it))
        }
    }
}