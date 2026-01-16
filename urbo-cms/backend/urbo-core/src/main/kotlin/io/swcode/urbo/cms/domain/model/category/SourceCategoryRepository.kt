package io.swcode.urbo.cms.domain.model.category

import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface SourceCategoryRepository : JpaRepository<SourceCategory, UUID> {
    fun findAllByIdIn(ids: Collection<UUID>): MutableList<SourceCategory>
    fun findByTypeAndNameAndApiSource(
        type: CategoryType,
        name: String,
        apiSource: String
    ): SourceCategory?
    fun findAllByType(type: CategoryType): List<SourceCategory>
    fun findAllByTypeAndCategoryIsNotNull(type: CategoryType): List<SourceCategory>
    fun findAllByTypeAndCategoryIsNull(type: CategoryType): List<SourceCategory>
}
