package io.swcode.urbo.cms.domain.model.citizenService.tag

import io.swcode.urbo.cms.domain.model.citizenService.CitizenServiceRepository
import io.swcode.urbo.cms.domain.model.citizenService.Tag
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.*

@Service
@Transactional
open class TagService {
    @Autowired
    private var _tagRepository: TagRepository? = null

    @Autowired
    private var _citizenServiceRepository: CitizenServiceRepository? = null

    protected open fun getTagRepository(): TagRepository = _tagRepository ?: throw IllegalStateException("tagRepository not initialized")

    protected open fun getCitizenServiceRepository(): CitizenServiceRepository = _citizenServiceRepository ?: throw IllegalStateException("citizenServiceRepository not initialized")

    open fun getAllTags(): List<Tag> = getTagRepository().findAll()
    open fun getTagById(id: UUID): Tag =
        getTagRepository().findById(id).orElseThrow { UrboException("Tag not found with id: $id", ErrorType.RESOURCE_NOT_FOUND) }

    open fun createTag(tag: Tag): Tag = getTagRepository().save(tag)
    open fun createOrUpdateTag(tag: Tag): Tag = getTagRepository().save(tag)

    open fun deleteTag(id: UUID) {
        val tag = getTagRepository().findById(id)
            .orElseThrow { UrboException("Tag not found with id: $id", ErrorType.RESOURCE_NOT_FOUND) }

        getCitizenServiceRepository().bulkRemoveTagAssociations(id)

        getTagRepository().delete(tag)
    }
}
