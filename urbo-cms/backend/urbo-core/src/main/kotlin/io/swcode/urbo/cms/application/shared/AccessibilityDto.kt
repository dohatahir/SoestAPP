package io.swcode.urbo.cms.application.shared

import io.swcode.urbo.cms.domain.model.shared.Accessibility
import io.swcode.urbo.cms.domain.model.shared.AccessibilityLevel

data class AccessibilityDto(val level: AccessibilityLevel, val info: String?) {
    companion object {
        fun from(accessibility: Accessibility) = AccessibilityDto(
            accessibility.level,
            accessibility.info,
        )
    }
}