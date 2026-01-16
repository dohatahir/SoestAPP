package io.swcode.urbo.cms.domain.model.accessibilityFeedback.event

import java.time.Instant
import java.util.UUID

data class AccessibilityFeedbackSubmittedEvent(
    val feedbackId: UUID,
    val answer: String,
    val date: Instant
)