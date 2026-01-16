package io.swcode.urbo.cms.domain.model.poi

import io.swcode.urbo.cms.domain.model.category.Category
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import org.springframework.data.jpa.domain.Specification
import java.util.*

object PoiSpecifications {
    fun withCategories(categoryIds: List<UUID>): Specification<Poi> {
        return Specification { root, query, criteriaBuilder ->
            query.distinct(true)

            if (categoryIds.isEmpty()) {
                criteriaBuilder.conjunction()
            } else {
                val sourceCategoryJoin = root.join<Poi, SourceCategory>("sourceCategories")
                val categoryJoin = sourceCategoryJoin.join<SourceCategory, Category>("category")
                categoryJoin.get<UUID>("id").`in`(categoryIds)
            }
        }
    }

    fun withType(type: PoiType?): Specification<Poi> {
        return Specification { root, _, criteriaBuilder ->
            if (type == null) {
                criteriaBuilder.conjunction()
            } else {
                criteriaBuilder.equal(root.get<PoiType>("type"), type)
            }
        }
    }

    fun withValidityOverlapping(
        windowStart: java.time.Instant?,
        windowEnd: java.time.Instant?
    ): Specification<Poi> {
        return Specification { root, _, cb ->
            if (windowStart == null && windowEnd == null) {
                cb.conjunction()
            } else {
                val validityPath = root.get<io.swcode.urbo.cms.domain.model.shared.ValidityPeriod>("validityPeriod")
                val fromPath = validityPath.get<java.time.Instant>("from")
                val toPath = validityPath.get<java.time.Instant>("to")

                val endPredicate = if (windowEnd != null) cb.lessThanOrEqualTo(fromPath, windowEnd) else cb.conjunction()
                val startPredicate = if (windowStart != null) cb.or(cb.isNull(toPath), cb.greaterThanOrEqualTo(toPath, windowStart)) else cb.conjunction()

                cb.and(endPredicate, startPredicate)
            }
        }
    }
}