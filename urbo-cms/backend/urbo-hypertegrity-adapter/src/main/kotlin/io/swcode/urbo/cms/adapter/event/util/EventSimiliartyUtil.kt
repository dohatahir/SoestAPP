package io.swcode.urbo.cms.adapter.event.util

import de.hypertegrity.orion.dto.EventOrionDto
import org.apache.commons.text.similarity.JaroWinklerSimilarity

object EventSimilarityUtil {
    private const val TITLE_THRESHOLD = 0.95
    private const val DESC_THRESHOLD = 0.75

    private val jw = JaroWinklerSimilarity()

    fun areSimilar(a: EventOrionDto, b: EventOrionDto): Boolean {
        val hasSameOrganizer = sameOrganizer(a, b)
        val titleIsSimilar = jw.apply(a.name, b.name) >= TITLE_THRESHOLD
        val descriptionIsSimilar = similarity(a.description, b.description) >= DESC_THRESHOLD
        val locationIsCompatible =
            a.location?.coordinates == b.location?.coordinates ||
                    a.location?.coordinates == null ||
                    b.location?.coordinates == null

        return hasSameOrganizer &&
                titleIsSimilar &&
                descriptionIsSimilar &&
                locationIsCompatible
    }


    private fun sameOrganizer(a: EventOrionDto, b: EventOrionDto): Boolean {
        val aName = a.contactPoint.name?.trim()?.lowercase()
        val bName = b.contactPoint.name?.trim()?.lowercase()
        return !(!aName.isNullOrBlank() && !bName.isNullOrBlank() && aName != bName)
    }

    private fun similarity(x: String?, y: String?): Double =
        if (x.isNullOrBlank() || y.isNullOrBlank()) 0.0 else jw.apply(x, y)
}