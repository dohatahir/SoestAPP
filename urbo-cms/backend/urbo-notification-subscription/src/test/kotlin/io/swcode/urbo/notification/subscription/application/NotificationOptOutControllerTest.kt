package io.swcode.urbo.notification.subscription.application

import io.swcode.urbo.cms.notification.api.NotificationType
import io.swcode.urbo.notification.subscription.domain.NotificationOptOutService
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import io.swcode.urbo.user.management.WithUserContext
import io.swcode.urbo.user.management.domain.user.User
import io.swcode.urbo.user.management.domain.user.UserRepository
import jakarta.transaction.Transactional
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.*
import java.util.UUID

@OpenApiValidation
@Transactional
@WithUserContext(permissions = ["NOTIFICATION_SUBSCRIBER_WRITE", "NOTIFICATION_SUBSCRIBER_READ"])
class NotificationOptOutControllerTest : BaseControllerTest() {

    @Autowired
    private lateinit var notificationOptOutService: NotificationOptOutService

    @Autowired
    private lateinit var userRepository: UserRepository

    private lateinit var testUser: User

    @BeforeEach
    fun setupTestUser() {
        testUser = userRepository.save(
            User(
                id = UUID.randomUUID(),
                firstName = "Test",
                lastName = "User",
                email = "test@example.com"
            )
        )
    }

    @Test
    fun `should opt out a user from a notification type`() {
        val requestDto = NotificationOptOutRequestDto(
            userId = testUser.id,
            notificationType = NotificationType.ACCESSIBILITY_FEEDBACK
        )

        mockMvc.perform(
            post("/v1/notification-opt-outs")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto))
        )
            .andExpect(status().isCreated)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.userId").value(testUser.id.toString()))
            .andExpect(jsonPath("$.notificationType").value(NotificationType.ACCESSIBILITY_FEEDBACK.toString()))
    }

    @Test
    fun `should get all opt out user`() {
        notificationOptOutService.createOptOut(testUser.id, NotificationType.ACCESSIBILITY_FEEDBACK)

        mockMvc.perform(get("/v1/notification-opt-outs"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$[0].userId").value(testUser.id.toString()))
            .andExpect(jsonPath("$[0].notificationType").value(NotificationType.ACCESSIBILITY_FEEDBACK.toString()))
    }

    @Test
    fun `should get all opt out by user id`() {
        notificationOptOutService.createOptOut(testUser.id, NotificationType.ACCESSIBILITY_FEEDBACK)

        mockMvc.perform(get("/v1/notification-opt-outs")
            .param("filterUserIds", "${testUser.id}"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$[0].userId").value(testUser.id.toString()))
            .andExpect(jsonPath("$[0].notificationType").value(NotificationType.ACCESSIBILITY_FEEDBACK.toString()))
    }

    @Test
    fun `should get all opt out by unknown user id`() {
        notificationOptOutService.createOptOut(testUser.id, NotificationType.ACCESSIBILITY_FEEDBACK)

        mockMvc.perform(get("/v1/notification-opt-outs")
            .param("filterUserIds", "${UUID.randomUUID()}"))
            .andExpect(status().isOk)
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.length()").value(0))
    }

    @Test
    fun `should remove opt-out`() {
        val optOut = notificationOptOutService.createOptOut(testUser.id, NotificationType.ACCESSIBILITY_FEEDBACK)

        mockMvc.perform(delete("/v1/notification-opt-outs/${optOut.id}"))
            .andExpect(status().isNoContent)
    }

    @Test
    fun `should fail when trying to opt out non-existent user`() {
        val nonExistentUserId = UUID.randomUUID()
        val requestDto = NotificationOptOutRequestDto(
            userId = nonExistentUserId,
            notificationType = NotificationType.ACCESSIBILITY_FEEDBACK
        )

        mockMvc.perform(
            post("/v1/notification-opt-outs")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestDto))
        ).andExpect(status().isNotFound)
    }
}
