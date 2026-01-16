package io.swcode.urbo.notification.subscription.application

import io.swcode.urbo.notification.subscription.domain.NotificationOptOutService
import io.swcode.urbo.notification.subscription.domain.NotificationOptOutSpecification
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping
open class NotificationOptOutController(
    private val notificationOptOutService: NotificationOptOutService
) {
    @PostMapping("/v1/notification-opt-outs")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.notification.subscription.application.NotificationSubscriptionPermission).NOTIFICATION_SUBSCRIBER_WRITE)")
    open fun createOptOut(
        @RequestBody @Valid request: NotificationOptOutRequestDto
    ): ResponseEntity<NotificationOptOutResponseDto> {
        val optOut = notificationOptOutService.createOptOut(request.userId, request.notificationType)
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(NotificationOptOutResponseDto.fromEntity(optOut))
    }

    @DeleteMapping("/v1/notification-opt-outs/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.notification.subscription.application.NotificationSubscriptionPermission).NOTIFICATION_SUBSCRIBER_WRITE)")
    open fun deleteOptOut(@PathVariable id: UUID): ResponseEntity<Unit> {
        notificationOptOutService.delete(id)
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build()
    }

    @GetMapping("/v1/notification-opt-outs")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.notification.subscription.application.NotificationSubscriptionPermission).NOTIFICATION_SUBSCRIBER_READ)")
    open fun getUserOptOuts(
        @RequestParam(
            "filterUserIds",
            required = false,
            defaultValue = ""
        ) filterUserIds: List<UUID>
    ): ResponseEntity<List<NotificationOptOutResponseDto>> {
        val specification = NotificationOptOutSpecification.findByUserIds(filterUserIds)
        val response = notificationOptOutService.findAll(specification).map {
            NotificationOptOutResponseDto.fromEntity(it)
        }
        return ResponseEntity.ok(response)
    }
}
