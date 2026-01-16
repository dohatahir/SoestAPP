package io.swcode.urbo.cms.domain.model.feedback

import io.swcode.urbo.cms.application.feedback.assembler.FeedbackAssembler
import io.swcode.urbo.cms.application.feedback.assembler.assembleFeedbackForm
import io.swcode.urbo.cms.application.feedback.dto.FeedbackFormCreateDto
import io.swcode.urbo.cms.application.feedback.dto.FeedbackSubmissionRequestDto
import io.swcode.urbo.cms.domain.model.feedback.response.FeedbackResponseRepository
import io.swcode.urbo.cms.domain.model.feedback.response.FeedbackSubmission
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.validation.annotation.Validated
import java.util.*

@Service
@Validated
open class FeedbackService {
    @Autowired
    private var _feedbackFormRepository: FeedbackFormRepository? = null

    @Autowired
    private var _feedbackResponseRepository: FeedbackResponseRepository? = null

    protected open fun getFeedbackFormRepository(): FeedbackFormRepository = _feedbackFormRepository ?: throw IllegalStateException("feedbackFormRepository not initialized")

    protected open fun getFeedbackResponseRepository(): FeedbackResponseRepository = _feedbackResponseRepository ?: throw IllegalStateException("feedbackResponseRepository not initialized")

    open fun getFeedbackForm(version: Int?): FeedbackForm {
        return version?.let {
            getFeedbackFormByVersion(it)
        } ?: getLatestFeedbackForm()
    }

    open fun createFeedbackForm(feedbackFormCreateDto: FeedbackFormCreateDto): FeedbackForm {
        val newVersion = getFeedbackFormRepository().findMaxVersion() + 1

        val feedbackForm = feedbackFormCreateDto.assembleFeedbackForm(newVersion)
        return getFeedbackFormRepository().save(feedbackForm)
    }

    @Transactional
    open fun submitFeedback(@Valid feedbackSubmissionRequestDto: FeedbackSubmissionRequestDto): FeedbackSubmission {
        val feedbackForm = getFeedbackForm(feedbackSubmissionRequestDto.version)

        val feedbackResponse = FeedbackAssembler.mapToEntity(feedbackSubmissionRequestDto, feedbackForm)

        return getFeedbackResponseRepository().save(feedbackResponse)
    }

    open fun getById(id: UUID): FeedbackSubmission {
        return getFeedbackResponseRepository().getReferenceById(id)
    }

    open fun findAllFeedbacks(pageable: Pageable): Page<FeedbackSubmission> {
        return getFeedbackResponseRepository().findAll(pageable)
    }

    private fun getFeedbackFormByVersion(version: Int): FeedbackForm {
        return getFeedbackFormRepository().findByVersion(version)
            ?: throw UrboException("Feedback form with version $version not found", ErrorType.RESOURCE_NOT_FOUND)
    }

    private fun getLatestFeedbackForm(): FeedbackForm {
        return getFeedbackFormRepository().findTopByOrderByVersionDesc()
            ?: throw UrboException("No feedback forms are available", ErrorType.RESOURCE_NOT_FOUND)
    }
}

