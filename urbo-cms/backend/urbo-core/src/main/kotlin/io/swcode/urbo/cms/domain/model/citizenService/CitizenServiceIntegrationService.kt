package io.swcode.urbo.cms.domain.model.citizenService

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
open class CitizenServiceIntegrationService(
    private val citizenServiceRepository: CitizenServiceRepository
) {

    @Transactional
    open fun save(citizenService: CitizenService): CitizenService {
        val existing = citizenService.externalId?.let { citizenServiceRepository.findByExternalId(it) }

        return if (existing != null) {
            citizenServiceRepository.save(existing.updateFrom(citizenService, false))
        } else {
            citizenServiceRepository.save(citizenService)
        }
    }
}