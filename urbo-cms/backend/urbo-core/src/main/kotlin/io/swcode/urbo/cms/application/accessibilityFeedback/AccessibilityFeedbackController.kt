package io.swcode.urbo.cms.application.accessibilityFeedback

import io.swcode.urbo.cms.application.accessibilityFeedback.dto.AccessibilityFeedbackDto
import io.swcode.urbo.cms.application.accessibilityFeedback.dto.AccessibilityRequestDto
import io.swcode.urbo.cms.domain.model.accessibilityFeedback.AccessibilityFeedbackService
import jakarta.validation.Valid
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import java.util.UUID

@RestController
@Validated
open class AccessibilityFeedbackController {
    @Autowired
    private var _accessibilityFeedbackService: AccessibilityFeedbackService? = null
    
    protected open fun getAccessibilityFeedbackService(): AccessibilityFeedbackService = _accessibilityFeedbackService ?: throw IllegalStateException("accessibilityFeedbackService not initialized")

    @PostMapping("/v1/accessibility-feedback-submissions")
    open fun submitFeedback(
        @RequestBody @Valid accessibilityRequestDto: AccessibilityRequestDto,
    ): ResponseEntity<Unit> {
        getAccessibilityFeedbackService().submitAccessibilityFeedback(accessibilityRequestDto.toDomain())
        return ResponseEntity.ok().build()
    }

    @GetMapping("/v1/accessibility-feedback-submissions")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).ACCESSIBILITY_SUBMISSION_READ)")
    open fun findAll(pageable: Pageable): ResponseEntity<Page<AccessibilityFeedbackDto>> {
        return getAccessibilityFeedbackService().findAll(pageable).let { page ->
            ResponseEntity.ok(page.map { AccessibilityFeedbackDto.fromDomain(it) })
        }
    }

    @GetMapping("/v1/accessibility-feedback-submissions/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).ACCESSIBILITY_SUBMISSION_READ)")
    open fun getById(@PathVariable id: @org.hibernate.validator.constraints.UUID UUID): ResponseEntity<AccessibilityFeedbackDto> {
        return getAccessibilityFeedbackService().getById(id).let {
            ResponseEntity.ok(AccessibilityFeedbackDto.fromDomain(it))
        }
    }
}