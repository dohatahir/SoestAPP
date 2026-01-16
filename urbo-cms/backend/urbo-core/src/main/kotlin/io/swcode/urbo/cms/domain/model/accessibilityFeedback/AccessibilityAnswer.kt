package io.swcode.urbo.cms.domain.model.accessibilityFeedback

import io.swcode.urbo.cms.domain.model.accessibilityFeedback.event.AccessibilityFeedbackSubmittedEvent
import io.swcode.urbo.cms.domain.model.feedback.response.Environment
import jakarta.persistence.*
import org.springframework.data.domain.AbstractAggregateRoot
import java.time.Instant
import java.util.UUID

@Entity
class AccessibilityFeedback private constructor(
    @Id
    val id: UUID,

    val answer: String,

    val createdAt: Instant,

    @ElementCollection(fetch = FetchType.LAZY)
    @Column(name = "image_filename")
    var imageFilenames: MutableList<String> = mutableListOf(),

    @Embedded
    val environment: Environment,

    val email: String? = null,

    val metadata: String? = null,
) : AbstractAggregateRoot<AccessibilityFeedback>() {

    companion object {
        fun create(
            answer: String,
            environment: Environment,
            email: String? = null,
            metadata: String? = null,
            imageFilenames: MutableList<String> = mutableListOf()
        ): AccessibilityFeedback {
            val feedback = AccessibilityFeedback(
                id = UUID.randomUUID(),
                answer = answer,
                createdAt = Instant.now(),
                imageFilenames = imageFilenames,
                environment = environment,
                email = email,
                metadata = metadata
            )

            feedback.registerEvent(
                AccessibilityFeedbackSubmittedEvent(
                    feedbackId = feedback.id,
                    answer = feedback.answer,
                    date = feedback.createdAt,
                )
            )

            return feedback
        }
    }
}