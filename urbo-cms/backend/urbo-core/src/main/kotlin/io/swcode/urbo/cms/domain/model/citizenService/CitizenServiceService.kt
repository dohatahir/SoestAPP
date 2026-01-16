package io.swcode.urbo.cms.domain.model.citizenService

import io.swcode.urbo.cms.application.citizenService.SourceType
import io.swcode.urbo.cms.application.citizenService.dto.CitizenServiceResponseDto
import io.swcode.urbo.cms.application.citizenService.dto.CreateCitizenServiceDto
import io.swcode.urbo.cms.domain.model.citizenService.CitizenServiceSpecification.searchByKeyword
import io.swcode.urbo.cms.domain.model.citizenService.tag.TagService
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
@Transactional
open class CitizenServiceService {
    @Autowired
    private var _citizenServiceRepository: CitizenServiceRepository? = null
    
    @Autowired
    private var _tagService: TagService? = null
    
    protected open fun getCitizenServiceRepository(): CitizenServiceRepository = _citizenServiceRepository ?: throw IllegalStateException("citizenServiceRepository not initialized")
    
    protected open fun getTagService(): TagService = _tagService ?: throw IllegalStateException("tagService not initialized")

    open fun createCitizenService(createCitizenServiceDto: CreateCitizenServiceDto): CitizenService =
        getCitizenServiceRepository().save(createCitizenServiceDto.toEntity())

    open fun delete(id: UUID) {
        val citizenService = getCitizenServiceRepository().findByIdOrNull(id)
            ?: throw UrboException("CitizenService not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        getCitizenServiceRepository().delete(citizenService)
    }

    open fun save(citizenServiceRequest: CitizenService, preserveVisibilityAndFavorite: Boolean = false): CitizenService {
        val existingCitizenService =
            citizenServiceRequest.externalId?.let { getCitizenServiceRepository().findByExternalId(it) }

        return if (existingCitizenService != null) {
            update(citizenServiceRequest, preserveVisibilityAndFavorite)
        } else {
            getCitizenServiceRepository().save(citizenServiceRequest)
        }
    }

    open fun update(citizenServiceRequest: CitizenService, preserveVisibilityAndFavorite: Boolean = false): CitizenService {
        val citizenService = findCitizenService(citizenServiceRequest)
            ?: throw UrboException(
                "CitizenService not found with externalId: ${citizenServiceRequest.externalId} or id: ${citizenServiceRequest.id}",
                ErrorType.RESOURCE_NOT_FOUND
            )

        return saveUpdatedCitizenService(citizenService, citizenServiceRequest, preserveVisibilityAndFavorite)
    }

    open fun getCitizenServices(
        pageable: Pageable,
        tagId: UUID? = null,
        visible: Boolean?,
        favorite: Boolean?,
        withoutTag: Boolean = false,
        sourceType: SourceType? = null
    ): Page<CitizenServiceResponseDto> {
        return getCitizenServiceRepository().findAll(
            CitizenServiceSpecification.withFilters(tagId, visible, favorite, withoutTag, sourceType), pageable
        ).map(CitizenServiceResponseDto::fromDomain)
    }

    open fun searchCitizenServices(
        keyword: String?,
        pageable: Pageable
    ): Page<CitizenServiceResponseDto> {
        return getCitizenServiceRepository().findAll(searchByKeyword(keyword), pageable)
            .map(CitizenServiceResponseDto::fromDomain)
    }

    open fun getCitizenService(id: UUID): CitizenServiceResponseDto {
        val citizenService = getCitizenServiceRepository().findByIdOrNull(id)
            ?: throw UrboException("citizenService not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        return CitizenServiceResponseDto.fromDomain(citizenService)
    }

    open fun getCitizenServicesByTag(tagId: UUID, pageable: Pageable): Page<CitizenServiceResponseDto> {
        return getCitizenServiceRepository().findByTagId(tagId, pageable).map {
            CitizenServiceResponseDto.fromDomain(it)
        }
    }

    open fun updateVisibility(id: UUID, visible: Boolean) {
        val citizenService = getCitizenServiceRepository().findByIdOrNull(id)
            ?: throw UrboException("citizenService not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        citizenService.visible = visible
        getCitizenServiceRepository().save(citizenService)
    }

    open fun updateFavorite(id: UUID, favorite: Boolean) {
        val citizenService = getCitizenServiceRepository().findByIdOrNull(id)
            ?: throw UrboException("citizenService not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        citizenService.favorite = favorite
        getCitizenServiceRepository().save(citizenService)
    }

    open fun updateTagAssignments(tagId: UUID, citizenServiceIds: List<UUID>) {
        val tag = getTagService().getTagById(tagId)

        getCitizenServiceRepository().findAll()
            .filter { it.tags.contains(tag) }
            .onEach { it.removeTag(tag) }
            .also { getCitizenServiceRepository().saveAll(it) }

        getCitizenServiceRepository().findAllById(citizenServiceIds)
            .takeIf { it.size == citizenServiceIds.size }
            ?.onEach { it.addTag(tag) }
            ?.also { getCitizenServiceRepository().saveAll(it) }
            ?: throw UrboException("One or more Citizen Services not found", ErrorType.RESOURCE_NOT_FOUND)
    }

    private fun findCitizenService(citizenServiceRequest: CitizenService): CitizenService? {
        return citizenServiceRequest.externalId?.let { findByExternalId(it) } ?: findById(citizenServiceRequest.id)
    }

    private fun findByExternalId(externalId: String): CitizenService? {
        return getCitizenServiceRepository().findByExternalId(externalId)
    }

    private fun findById(id: UUID): CitizenService? {
        return getCitizenServiceRepository().findById(id).orElse(null)
    }

    private fun saveUpdatedCitizenService(
        existingService: CitizenService,
        updatedService: CitizenService,
        preserveVisibilityAndFavorite: Boolean = false,
    ): CitizenService {
        return getCitizenServiceRepository().save(existingService.updateFrom(updatedService, preserveVisibilityAndFavorite))
    }
}
