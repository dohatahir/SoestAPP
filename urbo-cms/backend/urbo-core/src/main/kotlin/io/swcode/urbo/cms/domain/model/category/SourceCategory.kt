package io.swcode.urbo.cms.domain.model.category

import jakarta.persistence.*
import java.util.UUID

@Entity
data class SourceCategory(
    @Id
    val id: UUID = UUID.randomUUID(),

    val name: String,

    @Enumerated(EnumType.STRING)
    val type: CategoryType,

    val apiSource: String,

    @ManyToOne(cascade = [CascadeType.MERGE, CascadeType.REFRESH])
    @JoinColumn(name = "category_id")
    val category: Category? = null
) {

    override fun hashCode(): Int {
        return name.hashCode()
    }

    override fun equals(other: Any?): Boolean {
        if (other == null || other !is SourceCategory) {
            return false
        }
        return name == other.name
    }
}