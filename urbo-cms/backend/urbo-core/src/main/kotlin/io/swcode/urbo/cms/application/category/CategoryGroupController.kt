package io.swcode.urbo.cms.application.category

import io.swcode.urbo.cms.domain.model.category.CategoryColors
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.group.CategoryGroupService
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@Validated
open class CategoryGroupController {
    @Autowired
    private var _categoryGroupService: CategoryGroupService? = null

    protected open fun getCategoryGroupService(): CategoryGroupService = _categoryGroupService ?: throw IllegalStateException("categoryGroupService not initialized")

    @GetMapping("/v1/category-groups")
    open fun getCategoryGroups(@RequestParam type: CategoryType): ResponseEntity<List<CategoryGroupResponseDto>> {
        return ResponseEntity.ok(getCategoryGroupService().getCategoryGroups(type).map {
            CategoryGroupResponseDto.fromEntity(it)
        })
    }

    @PostMapping("/v1/category-groups")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun createCategoryGroup(@RequestBody @Valid requestDto: CategoryGroupCreateDto): ResponseEntity<CategoryGroupResponseDto> {
        getCategoryGroupService().createCategoryGroup(requestDto).also {
            return ResponseEntity.ok(CategoryGroupResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/v1/category-groups/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun updateCategoryGroup(
        @PathVariable id: UUID,
        @RequestBody @Valid request: CategoryGroupUpdateDto
    ): ResponseEntity<CategoryGroupResponseDto> {
        val colors = request.colors?.let { CategoryColors(it.lightThemeHexColor, it.darkThemeHexColor) }
        getCategoryGroupService().updateCategoryGroup(
            id, request.localizedNames.map { it.toLocalization() }, request.icon?.toDomain(), colors
        ).also {
            return ResponseEntity.ok(CategoryGroupResponseDto.fromEntity(it))
        }
    }

    @DeleteMapping("/v1/category-groups/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_DELETE)")
    open fun deleteCategoryGroup(
        @PathVariable id: UUID
    ): ResponseEntity<Unit> {
        getCategoryGroupService().deleteCategoryGroup(id).also {
            return ResponseEntity.noContent().build()
        }
    }

    @PatchMapping("/v1/category-groups/order")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun updateCategoryGroupOrder(@RequestBody @Valid categoryGroups: List<CategoryGroupUpdateOrderDto>): ResponseEntity<Unit> {
        getCategoryGroupService().updateCategoryGroupOrder(categoryGroups.associate { it.id to it.order })
        return ResponseEntity.noContent().build()
    }
}
