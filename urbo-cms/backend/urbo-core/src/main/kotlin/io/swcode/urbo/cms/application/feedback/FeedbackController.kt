package io.swcode.urbo.cms.application.feedback

import io.swcode.urbo.cms.application.feedback.assembler.FeedbackAssembler
import io.swcode.urbo.cms.application.feedback.dto.FeedbackFormCreateDto
import io.swcode.urbo.cms.application.feedback.dto.FeedbackFormDto
import io.swcode.urbo.cms.application.feedback.dto.FeedbackSubmissionRequestDto
import io.swcode.urbo.cms.application.feedback.dto.FeedbackSubmissionResponseDto
import io.swcode.urbo.cms.domain.model.feedback.FeedbackService
import jakarta.transaction.Transactional
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@Transactional
open class FeedbackController {
    @Autowired
    private var _feedbackService: FeedbackService? = null

    protected open fun getFeedbackService(): FeedbackService = _feedbackService ?: throw IllegalStateException("feedbackService not initialized")

    @GetMapping("/v1/feedback-form")
    open fun getFeedbackForm(@RequestParam(required = false) version: Int?): ResponseEntity<FeedbackFormDto> {
        val feedbackForm = getFeedbackService().getFeedbackForm(version)
        val feedbackFormDTO = FeedbackAssembler.mapToDto(feedbackForm)
        return ResponseEntity.ok(feedbackFormDTO)
    }

    @PostMapping("/v1/feedback-form")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).FEEDBACK_SUBMISSION_WRITE)")
    open fun createFeedbackForm(
        @RequestBody @Valid feedbackFormDto: FeedbackFormCreateDto,
    ): ResponseEntity<FeedbackFormDto> {
            val feedbackForm = getFeedbackService().createFeedbackForm(feedbackFormDto)
            return ResponseEntity.ok(FeedbackAssembler.mapToDto(feedbackForm))
    }

    @PostMapping("/v1/feedback-submissions")
    open fun submitFeedback(
        @RequestBody @Valid feedbackSubmissionRequestDto: FeedbackSubmissionRequestDto
    ): ResponseEntity<Unit> {
        getFeedbackService().submitFeedback(feedbackSubmissionRequestDto)
        return ResponseEntity.ok().build()
    }

    @GetMapping("/v1/feedback-submissions/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).FEEDBACK_SUBMISSION_READ)")
    open fun getFeedback(@PathVariable id: UUID): ResponseEntity<FeedbackSubmissionResponseDto> {
        return getFeedbackService().getById(id).let {
            ResponseEntity.ok(FeedbackSubmissionResponseDto.fromDomain(it))
        }
    }

    @GetMapping("/v1/feedback-submissions")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).FEEDBACK_SUBMISSION_READ)")
    open fun findAllFeedbacks(pageable: Pageable): ResponseEntity<Page<FeedbackSubmissionResponseDto>> {
        return getFeedbackService().findAllFeedbacks(pageable).let { page ->
            ResponseEntity.ok(page.map { FeedbackSubmissionResponseDto.fromDomain(it) })
        }
    }
}

