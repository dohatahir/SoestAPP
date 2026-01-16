package io.swcode.urbo.legal.domain

import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.shared.Language
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional
open class LegalPageService {
    @Autowired
    private var _legalPageRepository: LegalPageRepository? = null

    protected open fun getLegalPageRepository(): LegalPageRepository = _legalPageRepository ?: throw IllegalStateException("legalPageRepository not initialized")

    open fun createLegalPage(legalPage: LegalPage): LegalPage {
        if (getLegalPageRepository().existsByType(legalPage.type)) {
            throw UrboException(
                "Legal page with type ${legalPage.type} already exists",
                ErrorType.RESOURCE_ALREADY_EXISTS
            )
        }
        return getLegalPageRepository().save(legalPage)
    }

    open fun updateLegalPage(id: UUID, updatedLegalPage: LegalPage): LegalPage {
        val existingLegalPage = getLegalPageById(id)

        existingLegalPage.type = updatedLegalPage.type

        existingLegalPage.translations.clear()
        existingLegalPage.translations.addAll(updatedLegalPage.translations)
        
        return existingLegalPage
    }

    open fun getLegalPageById(id: UUID): LegalPage {
        return getLegalPageRepository().findByIdOrNull(id)
            ?: throw UrboException("Legal page not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
    }

    open fun getLegalPageByType(type: LegalPageType): LegalPage {
        return getLegalPageRepository().findByType(type)
            ?: throw UrboException("Legal page not found with type: $type", ErrorType.RESOURCE_NOT_FOUND)
    }

    open fun getAllLegalPages(): List<LegalPage> {
        return getLegalPageRepository().findAll()
    }

    open fun deleteLegalPage(id: UUID) {
        val legalPage = getLegalPageById(id)
        getLegalPageRepository().delete(legalPage)
    }

    open fun getLegalPageContent(type: LegalPageType, language: Language): LocalizedLegalContent {
        val legalPage = getLegalPageByType(type)
        
        return legalPage.translations.find { it.language == language }
            ?: throw UrboException(
                "Content not available in language $language for legal page type $type",
                ErrorType.RESOURCE_NOT_FOUND
            )
    }
}