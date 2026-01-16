package io.swcode.urbo.notification.subscription.domain

import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.user.management.domain.user.UserRepository
import org.springframework.data.jpa.domain.Specification
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional
open class NotificationOptOutService(
    private val notificationOptOutRepository: NotificationOptOutRepository,
    private val userRepository: UserRepository
) {

    open fun createOptOut(userId: UUID, notificationType: NotificationType): NotificationOptOut {
        userRepository.findByIdOrNull(userId)
            ?: throw UrboException("User with id=$userId not found", ErrorType.RESOURCE_NOT_FOUND)

        if(notificationOptOutRepository.findByUserIdAndNotificationType(userId, notificationType) != null) {
            throw UrboException("User with id=$userId and notificationType=$notificationType already exists", ErrorType.RESOURCE_ALREADY_EXISTS)
        }

        return notificationOptOutRepository.save(NotificationOptOut.create(userId, notificationType))
    }

    open fun delete(id: UUID) {
        notificationOptOutRepository.deleteById(id)
    }

    open fun findAll(specification: Specification<NotificationOptOut>): List<NotificationOptOut> {
        return notificationOptOutRepository.findAll(specification)
    }

    open fun findByNotificationType(notificationType: NotificationType): List<NotificationOptOut> {
        return notificationOptOutRepository.findByNotificationType(notificationType)
    }
}