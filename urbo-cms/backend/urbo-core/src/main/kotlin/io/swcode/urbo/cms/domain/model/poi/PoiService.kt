package io.swcode.urbo.cms.domain.model.poi

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Component
import java.time.Instant
import java.util.*
import kotlin.jvm.optionals.getOrNull

@Component
open class PoiService(private val poiRepository: PoiRepository) {

    fun save(poi: Poi): Poi {
        return poiRepository.save(poiRepository.findByExternalId(poi.externalId)?.updateFrom(poi) ?: poi)
    }

    fun findById(id: UUID): Poi? {
        return poiRepository.findById(id).getOrNull()
    }

    fun findAll(
        categoryIds: List<UUID>,
        type: PoiType?,
        validFrom: Instant?,
        validTo: Instant?,
        pageable: Pageable
    ): Page<Poi> {
        val spec = PoiSpecifications
            .withCategories(categoryIds)
            .and(PoiSpecifications.withType(type))
            .and(PoiSpecifications.withValidityOverlapping(validFrom, validTo))

        return poiRepository.findAll(spec, pageable)
    }

    fun deleteById(id: UUID): Boolean {
        return if (poiRepository.existsById(id)) {
            poiRepository.deleteById(id)
            true
        } else {
            false
        }
    }

    fun deleteAll() {
        poiRepository.deleteAll()
    }
}