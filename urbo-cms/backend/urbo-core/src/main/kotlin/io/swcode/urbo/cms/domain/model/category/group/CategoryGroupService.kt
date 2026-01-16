package io.swcode.urbo.cms.domain.model.category.group

import io.swcode.urbo.cms.application.category.CategoryGroupCreateDto
import io.swcode.urbo.cms.domain.model.category.CategoryColors
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.Icon
import io.swcode.urbo.common.shared.Localization
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import jakarta.transaction.Transactional
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import java.util.*

@Service
open class CategoryGroupService {
    @Autowired
    private var _categoryGroupRepository: CategoryGroupRepository? = null

    protected open fun getCategoryGroupRepository(): CategoryGroupRepository = _categoryGroupRepository ?: throw IllegalStateException("categoryGroupRepository not initialized")

    open fun getCategoryGroups(type: CategoryType): List<CategoryGroup> {
        return getCategoryGroupRepository().findAllByTypeOrderBySortOrderAsc(type)
    }

    open fun createCategoryGroup(categoryGroupCreateDto: CategoryGroupCreateDto): CategoryGroup {
        return categoryGroupCreateDto.toEntity().also {
            getCategoryGroupRepository().save(it)
        }
    }

    open fun updateCategoryGroup(id: UUID, localizedNames: List<Localization>, icon: Icon?, colors: CategoryColors? = null): CategoryGroup {
        return getCategoryGroupRepository().findByIdOrNull(id)?.update(localizedNames, icon, colors)
            ?.let { getCategoryGroupRepository().save(it) }
            ?: throw UrboException("category group id $id not found.", ErrorType.RESOURCE_NOT_FOUND)
    }

    @Transactional
    open fun updateCategoryGroupOrder(categoryOrderById: Map<UUID, Int>) {
        categoryOrderById.forEach {
            val existingCategoryGroup = getCategoryGroupRepository().findByIdOrNull(it.key)
                ?: throw UrboException("categoryGroup.id=${it.key} not found", ErrorType.RESOURCE_NOT_FOUND)
            existingCategoryGroup.sortOrder = it.value
            getCategoryGroupRepository().save(existingCategoryGroup)
        }
    }

    open fun deleteCategoryGroup(id: UUID) {
        getCategoryGroupRepository().deleteById(id)
    }
}
