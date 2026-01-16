package io.swcode.urbo.cms.domain.model.shared

import jakarta.persistence.Embeddable
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated

@Embeddable
data class Accessibility(
    @Enumerated(EnumType.STRING)
    val level: AccessibilityLevel = AccessibilityLevel.NOT_ACCESSIBLE,
    val info: String? = null
)

enum class AccessibilityLevel {
    FULLY_ACCESSIBLE,
    PARTIALLY_ACCESSIBLE,
    NOT_ACCESSIBLE,
}