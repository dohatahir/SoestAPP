package io.swcode.urbo.cms.domain.model.category

import io.swcode.urbo.cms.application.category.SourceCategoryResponse
import io.swcode.urbo.cms.domain.model.category.group.CategoryGroup
import io.swcode.urbo.cms.domain.model.category.group.CategoryGroupRepository
import io.swcode.urbo.common.shared.Localization
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.transaction.annotation.Transactional
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import java.util.*

@Service
@Transactional
open class CategoryService {
    @Autowired
    private var _categoryRepository: CategoryRepository? = null

    @Autowired
    private var _sourceCategoryRepository: SourceCategoryRepository? = null

    @Autowired
    private var _categoryGroupRepository: CategoryGroupRepository? = null

    protected open fun getCategoryRepository(): CategoryRepository = _categoryRepository ?: throw IllegalStateException("categoryRepository not initialized")

    protected open fun getSourceCategoryRepository(): SourceCategoryRepository = _sourceCategoryRepository ?: throw IllegalStateException("sourceCategoryRepository not initialized")

    protected open fun getCategoryGroupRepository(): CategoryGroupRepository = _categoryGroupRepository ?: throw IllegalStateException("categoryGroupRepository not initialized")

    open fun createCategory(
        localizedNames: List<Localization>,
        categoryType: CategoryType,
        categoryGroupId: UUID?,
    ): Category {
        return getCategoryRepository().save(
            Category.of(
                localizedNames,
                categoryType,
                findCategoryGroupOrNull(categoryGroupId),
            )
        )
    }

    open fun updateCategory(
        categoryId: UUID,
        localizedNames: List<Localization>,
        sourceCategoryIds: List<UUID>,
        categoryGroupId: UUID?,
        iconFilename: String?,
        hexColor: CategoryColors?,
    ): Category {
        val category = getCategory(categoryId)
        val categoryGroup = categoryGroupId?.let { getCategoryGroupRepository().findByIdOrNull(it) }

        val sourceCategories = if (sourceCategoryIds.isNotEmpty())
            getSourceCategoryRepository().findAllByIdIn(sourceCategoryIds)
        else mutableListOf()

        return category.update(
            localizedNames = localizedNames,
            sourceCategories = sourceCategories,
            categoryGroup = categoryGroup,
            icon = iconFilename?.let { Icon(it) },
            colors = hexColor,
        ).also { getCategoryRepository().save(it) }
    }

    open fun getCategory(categoryId: UUID): Category {
        return getCategoryRepository().findByIdOrNull(categoryId)
            ?: throw UrboException("category.id=$categoryId not found", ErrorType.RESOURCE_NOT_FOUND)
    }

    open fun findCategories(categoryType: CategoryType): List<Category> {
        return getCategoryRepository().findAllByTypeOrderByCategoryGroupSortOrderAscSortOrderAsc(categoryType)
    }

    open fun findOrCreateSourceCategories(
        sourceCategories: List<SourceCategory>,
        type: CategoryType,
    ): List<SourceCategory> {
        val desired = sourceCategories.asSequence()
            .map { it.copy(name = it.name.trim()) }
            .filter { it.name.isNotEmpty() }
            .distinct()
            .toList()

        if(desired.isEmpty()) return listOf()

        val result = mutableListOf<SourceCategory>()
        desired.forEach { sourceCategory ->
            val existing = getSourceCategoryRepository().findByTypeAndNameAndApiSource(type, sourceCategory.name, sourceCategory.apiSource)
            if (existing != null) {
                // If existing doesn't have a category but desired one does, update it
                if (existing.category == null && sourceCategory.category != null) {
                    val updated = existing.copy(id = existing.id, category = sourceCategory.category)
                    result.add(getSourceCategoryRepository().save(updated))
                } else {
                    result.add(existing)
                }
            } else {
                result.add(
                    getSourceCategoryRepository().save(
                        SourceCategory(
                            name = sourceCategory.name,
                            type = type,
                            apiSource = sourceCategory.apiSource,
                            category = sourceCategory.category
                        )
                    )
                )
            }
        }
        return result
    }

    @Deprecated(
        message = "Use new findOrCreateSourceCategories",
        replaceWith = ReplaceWith("fun findOrCreateSourceCategories(sourceCategories: List<SourceCategory>, type: CategoryType)")
    )
    open fun findOrCreateSourceCategories(
        sourceCategoryNames: List<String>,
        type: CategoryType,
        apiSource: String
    ): List<SourceCategory> {
        val desired = sourceCategoryNames.asSequence()
            .map(String::trim)
            .filter { it.isNotEmpty() }
            .distinct()
            .toList()

        val result = mutableListOf<SourceCategory>()
        desired.forEach { name ->
            val existing = getSourceCategoryRepository().findByTypeAndNameAndApiSource(type, name, apiSource)
            if (existing != null) {
                result.add(existing)
            } else {
                result.add(
                    getSourceCategoryRepository().save(
                        SourceCategory(
                            name = name,
                            type = type,
                            apiSource = apiSource
                        )
                    )
                )
            }
        }
        return result
    }

    open fun deleteCategory(id: UUID) {
        getCategoryRepository().deleteById(id)
    }

    open fun getSourceCategories(type: CategoryType, mapped: Boolean?): List<SourceCategoryResponse> {
        val rows = when (mapped) {
            true -> getSourceCategoryRepository().findAllByTypeAndCategoryIsNotNull(type)
            false -> getSourceCategoryRepository().findAllByTypeAndCategoryIsNull(type)
            else -> getSourceCategoryRepository().findAllByType(type)
        }
        return rows.map { sourceCategory ->
            SourceCategoryResponse(
                id = sourceCategory.id,
                name = sourceCategory.name,
                apiSource = sourceCategory.apiSource
            )
        }
    }

    open fun findCategoryGroupOrNull(groupId: UUID?): CategoryGroup? {
        return groupId?.let { getCategoryGroupRepository().findByIdOrNull(it) }
    }

    open fun updateCategoryOrder(categoryOrderById: Map<UUID, Int>) {
        categoryOrderById.forEach {
            val existingCategory = getCategory(it.key)
            existingCategory.sortOrder = it.value
            getCategoryRepository().save(existingCategory)
        }
    }
}
