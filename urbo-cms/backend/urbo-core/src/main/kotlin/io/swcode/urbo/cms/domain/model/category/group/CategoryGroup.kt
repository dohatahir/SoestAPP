package io.swcode.urbo.cms.domain.model.category.group

import io.swcode.urbo.cms.domain.model.category.Category
import io.swcode.urbo.cms.domain.model.category.CategoryColors
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.Icon
import io.swcode.urbo.common.shared.Localization
import jakarta.persistence.*
import java.util.*

@Entity
data class CategoryGroup(
    @Id
    val id: UUID,

    @Enumerated(EnumType.STRING)
    val type: CategoryType,

    @ElementCollection
    @CollectionTable(name = "category_group_name", joinColumns = [JoinColumn(name = "category_group_id")])
    @AttributeOverrides(
        AttributeOverride(name = "language", column = Column(name = "language")),
        AttributeOverride(name = "value", column = Column(name = "value"))
    )
    var localizedNames: List<Localization>,

    @OneToMany(mappedBy = "categoryGroup")
    @OrderColumn(name = "sort_order")
    val categories: MutableList<Category> = mutableListOf(),

    @Column(name = "sort_order")
    var sortOrder: Int,

    @Embedded
    @AttributeOverrides(AttributeOverride(name = "filename", column = Column(name = "icon_filename")))
    var icon: Icon?,

    @Embedded
    @AttributeOverrides(
        AttributeOverride(name = "lightThemeHex", column = Column(name = "colors_light_theme_hex")),
        AttributeOverride(name = "darkThemeHex", column = Column(name = "colors_dark_theme_hex"))
    )
    var colors: CategoryColors? = null
) {
    fun update(localizedNames: List<Localization>, icon: Icon?, colors: CategoryColors? = null): CategoryGroup {
        this.localizedNames = localizedNames
        this.icon = icon
        this.colors = colors
        return this
    }
}
