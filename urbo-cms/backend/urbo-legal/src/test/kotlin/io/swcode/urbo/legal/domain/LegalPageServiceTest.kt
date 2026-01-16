package io.swcode.urbo.legal.domain

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.testsupport.BaseTest
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.repository.findByIdOrNull
import java.util.UUID

class LegalPageServiceTest : BaseTest() {

    @Autowired
    private lateinit var legalPageService: LegalPageService

    @Autowired
    private lateinit var legalPageRepository: LegalPageRepository

    @BeforeEach
    fun setup() {
        legalPageRepository.deleteAll()
    }

    @Test
    fun `should create legal page`() {
        val legalPage = createLegalPage(type = LegalPageType.IMPRINT)

        val saved = legalPageService.createLegalPage(legalPage)

        saved.id.shouldNotBeNull()
        saved.type shouldBe LegalPageType.IMPRINT
        saved.translations.shouldHaveSize(2)

        val fromDb = legalPageRepository.findByIdOrNull(saved.id!!)
        fromDb.shouldNotBeNull()
        fromDb.type shouldBe saved.type
        fromDb.translations.shouldHaveSize(2)
    }

    @Test
    fun `should not create legal page if type already exists`() {
        val legalPage = createLegalPage(type = LegalPageType.IMPRINT)

        legalPageService.createLegalPage(legalPage)

        val exception = shouldThrow<UrboException> {
            legalPageService.createLegalPage(createLegalPage(type = LegalPageType.IMPRINT))
        }

        exception.errorType shouldBe ErrorType.RESOURCE_ALREADY_EXISTS
    }

    @Test
    fun `should update legal page type and translations`() {
        val original = legalPageService.createLegalPage(
            createLegalPage(
                type = LegalPageType.IMPRINT,
                translations = mutableListOf(
                    LocalizedLegalContent(
                        language = Language.EN,
                        title = "Imprint EN",
                        contentHtml = "<p>Imprint EN</p>"
                    )
                )
            )
        )

        val updatedEntity = LegalPage(
            id = UUID.randomUUID(), // will be ignored, service uses ID from method parameter
            type = LegalPageType.PRIVACY_POLICY,
            translations = mutableListOf(
                LocalizedLegalContent(
                    language = Language.DE,
                    title = "Datenschutz DE",
                    contentHtml = "<p>Datenschutz DE</p>"
                )
            )
        )

        val updated = legalPageService.updateLegalPage(original.id, updatedEntity)

        updated.id shouldBe original.id
        updated.type shouldBe LegalPageType.PRIVACY_POLICY
        updated.translations.shouldHaveSize(1)
        updated.translations.first().language shouldBe Language.DE
        updated.translations.first().title shouldBe "Datenschutz DE"

        val fromDb = legalPageRepository.findByIdOrNull(original.id)
        fromDb.shouldNotBeNull()
        fromDb.type shouldBe LegalPageType.PRIVACY_POLICY
        fromDb.translations.shouldHaveSize(1)
        fromDb.translations.first().language shouldBe Language.DE
    }

    @Test
    fun `should get legal page by id`() {
        val saved = legalPageService.createLegalPage(createLegalPage(type = LegalPageType.IMPRINT))

        val found = legalPageService.getLegalPageById(saved.id)

        found.id shouldBe saved.id
        found.type shouldBe saved.type
        found.translations.shouldHaveSize(saved.translations.size)
    }

    @Test
    fun `should throw when legal page not found by id`() {
        val randomId = UUID.randomUUID()

        val exception = shouldThrow<UrboException> {
            legalPageService.getLegalPageById(randomId)
        }

        exception.errorType shouldBe ErrorType.RESOURCE_NOT_FOUND
    }

    @Test
    fun `should get legal page by type`() {
        val saved = legalPageService.createLegalPage(createLegalPage(type = LegalPageType.PRIVACY_POLICY))

        val found = legalPageService.getLegalPageByType(LegalPageType.PRIVACY_POLICY)

        found.id shouldBe saved.id
        found.type shouldBe LegalPageType.PRIVACY_POLICY
    }

    @Test
    fun `should throw when legal page not found by type`() {
        val exception = shouldThrow<UrboException> {
            legalPageService.getLegalPageByType(LegalPageType.IMPRINT)
        }

        exception.errorType shouldBe ErrorType.RESOURCE_NOT_FOUND
    }

    @Test
    fun `should get all legal pages`() {
        legalPageService.createLegalPage(createLegalPage(type = LegalPageType.IMPRINT))
        legalPageService.createLegalPage(createLegalPage(type = LegalPageType.PRIVACY_POLICY))

        val all = legalPageService.getAllLegalPages()

        all.shouldHaveSize(2)
        all.map { it.type }.toSet() shouldBe setOf(LegalPageType.IMPRINT, LegalPageType.PRIVACY_POLICY)
    }

    @Test
    fun `should delete legal page`() {
        val saved = legalPageService.createLegalPage(createLegalPage(type = LegalPageType.IMPRINT))

        legalPageService.deleteLegalPage(saved.id)

        val fromDb = legalPageRepository.findByIdOrNull(saved.id)
        fromDb shouldBe null
    }

    @Test
    fun `should get legal page content for given language`() {
        val page = legalPageService.createLegalPage(
            createLegalPage(
                type = LegalPageType.IMPRINT,
                translations = mutableListOf(
                    LocalizedLegalContent(
                        language = Language.EN,
                        title = "Imprint EN",
                        contentHtml = "<p>Imprint EN</p>"
                    ),
                    LocalizedLegalContent(
                        language = Language.DE,
                        title = "Impressum DE",
                        contentHtml = "<p>Impressum DE</p>"
                    )
                )
            )
        )

        val contentEn = legalPageService.getLegalPageContent(LegalPageType.IMPRINT, Language.EN)
        val contentDe = legalPageService.getLegalPageContent(LegalPageType.IMPRINT, Language.DE)

        contentEn.language shouldBe Language.EN
        contentEn.title shouldBe "Imprint EN"
        contentEn.contentHtml shouldBe "<p>Imprint EN</p>"

        contentDe.language shouldBe Language.DE
        contentDe.title shouldBe "Impressum DE"
        contentDe.contentHtml shouldBe "<p>Impressum DE</p>"

        // Ensure it is actually coming from the same page
        contentEn shouldNotBe contentDe
        page.translations.map { it.language }.toSet() shouldBe setOf(Language.EN, Language.DE)
    }

    @Test
    fun `should throw when legal page content is not available in requested language`() {
        legalPageService.createLegalPage(
            createLegalPage(
                type = LegalPageType.IMPRINT,
                translations = mutableListOf(
                    LocalizedLegalContent(
                        language = Language.EN,
                        title = "Imprint EN",
                        contentHtml = "<p>Imprint EN</p>"
                    )
                )
            )
        )

        val exception = shouldThrow<UrboException> {
            legalPageService.getLegalPageContent(LegalPageType.IMPRINT, Language.DE)
        }

        exception.errorType shouldBe ErrorType.RESOURCE_NOT_FOUND
    }

    private fun createLegalPage(
        type: LegalPageType = LegalPageType.IMPRINT,
        translations: MutableList<LocalizedLegalContent> = mutableListOf(
            LocalizedLegalContent(
                language = Language.EN,
                title = "Default EN",
                contentHtml = "<p>Default EN</p>"
            ),
            LocalizedLegalContent(
                language = Language.DE,
                title = "Default DE",
                contentHtml = "<p>Default DE</p>"
            )
        )
    ): LegalPage {
        return LegalPage(
            type = type,
            translations = translations
        )
    }
}
