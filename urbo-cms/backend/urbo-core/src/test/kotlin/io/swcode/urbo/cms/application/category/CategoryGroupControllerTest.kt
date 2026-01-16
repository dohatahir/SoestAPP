package io.swcode.urbo.cms.application.category

import io.swcode.urbo.cms.WithUserContext
import io.swcode.urbo.testsupport.BaseControllerTest
import io.swcode.urbo.testsupport.OpenApiValidation
import io.swcode.urbo.cms.application.CorePermission
import io.swcode.urbo.cms.application.shared.image.localization.LocalizationDto
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.group.CategoryGroupService
import io.swcode.urbo.common.shared.Language
import org.hamcrest.Matchers.*
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.*

@WithUserContext(permissions = [CorePermission.CATEGORY_DELETE, CorePermission.CATEGORY_WRITE, CorePermission.CATEGORY_READ])
@OpenApiValidation
class CategoryGroupControllerTest : BaseControllerTest() {

    @Autowired
    lateinit var categoryGroupService: CategoryGroupService

    val categoryGroupCreateDto = CategoryGroupCreateDto(
        type = CategoryType.POIS,
        localizedNames = listOf(
            LocalizationDto(
                "English", Language.EN
            )
        ),
        sortOrder = 0,
    )

    @Test
    fun getCategoryGroups() {
        categoryGroupService.createCategoryGroup(categoryGroupCreateDto)

        mockMvc
            .get("/v1/category-groups") {
                accept = MediaType.APPLICATION_JSON
                param("type", "POIS")
            }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.size()", `is`(1))
                jsonPath("$[0].id", notNullValue())
                jsonPath("$[0].localizedNames.size()", `is`(1))
                jsonPath(
                    "$[0].localizedNames", containsInAnyOrder(
                        mapOf("language" to "EN", "value" to "English"),
                    )
                )
                jsonPath("$[0].type", `is`(CategoryType.POIS.name))
                jsonPath("$[0].sortOrder", `is`(0))
            }
    }

    @Test
    @WithMockUser
    fun createCategoryGroup() {
        mockMvc
            .post("/v1/category-groups") {
                contentType = MediaType.APPLICATION_JSON
                content = objectMapper.writeValueAsString(categoryGroupCreateDto)
                accept = MediaType.APPLICATION_JSON
            }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.localizedNames.size()", `is`(1))
                jsonPath(
                    "$.localizedNames", containsInAnyOrder(
                        mapOf("language" to "EN", "value" to "English"),
                    )
                )
                jsonPath("$.type", `is`(CategoryType.POIS.name))
                jsonPath("$.sortOrder", `is`(0))
            }
    }

    @Test
    fun deleteCategoryGroup() {
        val categoryGroup = categoryGroupService.createCategoryGroup(categoryGroupCreateDto)

        mockMvc
            .delete("/v1/category-groups/${categoryGroup.id}") {
                accept = MediaType.APPLICATION_JSON
            }
            .andExpect { status { isNoContent() } }
    }

    @Test
    fun updateCategoryGroup() {
        val category = categoryGroupService.createCategoryGroup(categoryGroupCreateDto)

        val updateDto = CategoryGroupUpdateDto(
            localizedNames = listOf(
                LocalizationDto(
                    "German", Language.DE
                )
            ),
            icon = CustomIconDto("icon.png"),
            colors = CategoryColorsDto("#FF0000", "#00FF00")
        )

        mockMvc
            .put("/v1/category-groups/${category.id}") {
                contentType = MediaType.APPLICATION_JSON
                content = objectMapper.writeValueAsString(updateDto)
                accept = MediaType.APPLICATION_JSON
            }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.id", notNullValue())
                jsonPath("$.localizedNames.size()", `is`(1))
                jsonPath(
                    "$.localizedNames", containsInAnyOrder(
                        mapOf("language" to "DE", "value" to "German"),
                    )
                )
                jsonPath("$.type", `is`(CategoryType.POIS.name))
                jsonPath("$.icon.filename", `is`("icon.png"))
                jsonPath("$.sortOrder", `is`(0))
                jsonPath("$.colors.lightThemeHexColor", `is`("#FF0000"))
                jsonPath("$.colors.darkThemeHexColor", `is`("#00FF00"))
            }
    }

    @Test
    fun `should update category group order`() {
        val categoryGroup1 = categoryGroupService.createCategoryGroup(categoryGroupCreateDto)
        val categoryGroup2 = categoryGroupService.createCategoryGroup(
            CategoryGroupCreateDto(
                type = CategoryType.POIS,
                localizedNames = listOf(LocalizationDto("German", Language.DE)),
                sortOrder = 0
            )
        )

        val categoryGroups = listOf(
            CategoryGroupUpdateOrderDto(id = categoryGroup1.id, order = 1),
            CategoryGroupUpdateOrderDto(id = categoryGroup2.id, order = 0)
        )

        mockMvc
            .patch("/v1/category-groups/order") {
                contentType = MediaType.APPLICATION_JSON
                content = objectMapper.writeValueAsString(categoryGroups)
            }
            .andExpect { status { isNoContent() } }
    }

    @Test
    fun `should return category groups with correct sortOrder values`() {
        val categoryGroup1 = categoryGroupService.createCategoryGroup(categoryGroupCreateDto)
        val categoryGroup2 = categoryGroupService.createCategoryGroup(
            CategoryGroupCreateDto(
                type = CategoryType.POIS,
                localizedNames = listOf(LocalizationDto("German", Language.DE)),
                sortOrder = 0
            ),
        )

        // Update order to have group2 first (order 0) and group1 second (order 1)
        val categoryGroups = listOf(
            CategoryGroupUpdateOrderDto(id = categoryGroup1.id, order = 1),
            CategoryGroupUpdateOrderDto(id = categoryGroup2.id, order = 0)
        )

        mockMvc
            .patch("/v1/category-groups/order") {
                contentType = MediaType.APPLICATION_JSON
                content = objectMapper.writeValueAsString(categoryGroups)
                accept = MediaType.APPLICATION_JSON
            }
            .andExpect { status { isNoContent() } }

        // Verify the GET endpoint returns groups in the correct order with sortOrder values
        mockMvc
            .get("/v1/category-groups") {
                accept = MediaType.APPLICATION_JSON
                param("type", "POIS")
            }
            .andExpect { status { isOk() } }
            .andExpect {
                jsonPath("$.size()", `is`(2))
                // First group should be categoryGroup2 with sortOrder 0
                jsonPath("$[0].id", `is`(categoryGroup2.id.toString()))
                jsonPath("$[0].sortOrder", `is`(0))
                // Second group should be categoryGroup1 with sortOrder 1
                jsonPath("$[1].id", `is`(categoryGroup1.id.toString()))
                jsonPath("$[1].sortOrder", `is`(1))
            }
    }
}
