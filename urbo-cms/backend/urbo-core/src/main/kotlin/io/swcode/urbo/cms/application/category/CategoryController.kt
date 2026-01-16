package io.swcode.urbo.cms.application.category

import io.swcode.urbo.cms.domain.model.category.CategoryColors
import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import jakarta.validation.Valid
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@Validated
open class CategoryController {
    @Autowired
    private var _categoryService: CategoryService? = null

    protected open fun getCategoryService(): CategoryService = _categoryService ?: throw IllegalStateException("categoryService not initialized")

    @GetMapping("/v1/categories")
    open fun getAllCategories(@RequestParam type: CategoryType): ResponseEntity<List<CategoryResponseDto>> {
        val categories = getCategoryService().findCategories(type).map {
            CategoryResponseDto.fromEntity(it)
        }
        return ResponseEntity.ok(categories)
    }

    @PostMapping("/v1/categories")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun createCategory(@RequestBody @Valid request: CategoryCreateDto): ResponseEntity<CategoryResponseDto> {
        return getCategoryService().createCategory(
            request.localizedNames.map { it.toLocalization() },
            request.type,
            request.categoryGroupId,
        ).let {
            ResponseEntity.ok(CategoryResponseDto.fromEntity(it))
        }
    }

    @GetMapping("/v1/categories/{id}")
    open fun getCategory(@PathVariable id: UUID): ResponseEntity<CategoryResponseDto> {
        return getCategoryService().getCategory(id).let {
            ResponseEntity.ok(CategoryResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/v1/categories/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun updateCategory(
        @PathVariable id: UUID, @RequestBody @Valid request: CategoryUpdateDto
    ): ResponseEntity<CategoryResponseDto> {
        val updated = getCategoryService().updateCategory(
            categoryId = id,
            localizedNames = request.localizedNames.map { it.toLocalization() },
            sourceCategoryIds = request.sourceCategories,
            categoryGroupId = request.categoryGroupId,
            iconFilename = request.filename,
            hexColor = request.colors?.let { CategoryColors(it.lightThemeHexColor, it.darkThemeHexColor) },
        )
        return ResponseEntity.ok(CategoryResponseDto.fromEntity(updated))
    }

    @DeleteMapping("/v1/categories/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_DELETE)")
    open fun deleteCategory(@PathVariable id: UUID): ResponseEntity<Unit> {
        getCategoryService().deleteCategory(id)
        return ResponseEntity.noContent().build()
    }

    @GetMapping("/v1/source-categories")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_READ)")
    open fun getSourceCategories(
        @RequestParam type: CategoryType, @RequestParam(required = false) mapped: Boolean?
    ): ResponseEntity<List<SourceCategoryResponse>> {
        return ResponseEntity.ok(getCategoryService().getSourceCategories(type, mapped))
    }

    @PatchMapping("/v1/categories/order")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).CATEGORY_WRITE)")
    open fun updateCategoryOrder(@RequestBody @Valid categories: List<CategoryUpdateOrderDto>): ResponseEntity<Unit> {
        getCategoryService().updateCategoryOrder(categories.associate { it.id to it.order })
        return ResponseEntity.noContent().build()
    }
}