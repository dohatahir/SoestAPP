package io.swcode.urbo.cms.domain.model.poi

import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
open class PoiIntegrationService(
    private val poiRepository: PoiRepository,
    private val categoryService: CategoryService
) {

    @Transactional
    open fun save(poi: Poi): Poi {
        val categories = categoryService.findOrCreateSourceCategories(
            poi.sourceCategories,
            CategoryType.POIS,
        )
        poi.sourceCategories = categories.toMutableList()

        val existing = poi.externalId.let { poiRepository.findByExternalId(it) }

        return if (existing != null) {
            poiRepository.save(existing.updateFrom(poi))
        } else {
            poiRepository.save(poi)
        }
    }
}