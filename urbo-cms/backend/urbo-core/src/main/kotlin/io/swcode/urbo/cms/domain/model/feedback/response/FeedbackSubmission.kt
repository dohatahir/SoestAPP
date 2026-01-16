package io.swcode.urbo.cms.domain.model.feedback.response

import io.swcode.urbo.cms.domain.model.feedback.FeedbackForm
import io.swcode.urbo.cms.domain.model.feedback.question.FeedbackQuestion
import io.swcode.urbo.common.shared.Localization
import jakarta.persistence.*
import java.util.*

@Entity
class FeedbackSubmission(
    @Id
    val id: UUID,

    val submissionTime: Date,

    val deduplicationKey: String,

    @Embedded
    val environment: Environment,

    @ManyToOne
    val feedbackForm: FeedbackForm,

    val email: String? = null,

    val metadata: String? = null,

    @OneToMany(mappedBy = "feedbackSubmission", cascade = [CascadeType.ALL])
    val answers: MutableList<FeedbackAnswer> = mutableListOf()
) {
    fun addAnswer(question: FeedbackQuestion, selectedOption: FeedbackOption?, freeText: String) {
        val answer = FeedbackAnswer(
            id = UUID.randomUUID(),
            feedbackSubmission = this,
            question = question,
            selectedOption = selectedOption,
            freeAnswerOrEmpty = freeText
        )
        answers.add(answer)
    }
}

@Entity
class FeedbackOption(
    @Id
    val id: UUID,

    @ManyToOne
    val question: FeedbackQuestion,

    @ElementCollection
    @CollectionTable(
        name = "feedback_option_localized_text",
        joinColumns = [JoinColumn(name = "option_id")]
    )
    @AttributeOverrides(
        AttributeOverride(name = "value", column = Column(name = "localized_texts_value")),
        AttributeOverride(name = "language", column = Column(name = "localized_texts_language"))
    )
    val localizedTexts: List<Localization>
)


@Entity
class FeedbackAnswer(
    @Id
    val id: UUID,

    @ManyToOne
    var feedbackSubmission: FeedbackSubmission? = null,

    @ManyToOne
    val question: FeedbackQuestion,

    @ManyToOne
    val selectedOption: FeedbackOption?,

    val freeAnswerOrEmpty: String
)

@Embeddable
data class Environment(

    @Column(name = "environment_device_model_name")
    val deviceModelName: String,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "name", column = Column(name = "environment_operating_system_name")),
        AttributeOverride(name = "version", column = Column(name = "environment_operating_system_version"))
    )
    val operatingSystem: OperatingSystem,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "version", column = Column(name = "environment_app_version")),
        AttributeOverride(name = "browserName", column = Column(name = "environment_app_browser_name")),
        AttributeOverride(name = "usedAs", column = Column(name = "environment_app_used_as"))
    )
    val app: AppDetails,

    @Column(name = "environment_app_settings")
    val appSettings: String
)

@Embeddable
data class OperatingSystem(
    @Column(name = "environment_operating_system_name")
    val name: String,
    @Column(name = "environment_operating_system_version")
    val version: String
)

@Embeddable
data class AppDetails(
    @Column(name = "environment_app_version")
    val version: String,

    @Column(name = "environment_app_browser_name")
    val browserName: String,

    @Column(name = "environment_app_used_as")
    val usedAs: String
)
