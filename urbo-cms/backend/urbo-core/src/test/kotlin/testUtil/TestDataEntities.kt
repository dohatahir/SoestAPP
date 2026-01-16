package testUtil

import io.swcode.urbo.cms.domain.model.category.Category
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.news.News
import io.swcode.urbo.cms.domain.model.poi.GeoJsonGeometry
import io.swcode.urbo.cms.domain.model.poi.Poi
import io.swcode.urbo.cms.domain.model.shared.*
import io.swcode.urbo.common.date.toBerlinInstant
import io.swcode.urbo.common.shared.GeoCoordinates
import io.swcode.urbo.common.shared.Language
import io.swcode.urbo.common.shared.Localization
import java.time.Instant
import java.time.LocalDateTime
import java.util.*

fun createNewsEntity(externalId: String = UUID.randomUUID().toString(), customizer: News.() -> Unit = {}) =
    News(
        id = UUID.randomUUID(),
        visible = true,
        externalId = externalId,
        title = "title",
        subtitle = "subTitle",
        date = LocalDateTime.of(2000, 12, 8, 10, 10, 10).toBerlinInstant(),
        modified = LocalDateTime.of(2000, 12, 8, 10, 10, 10).toBerlinInstant(),
        content = "content",
        link = "link",
        authors = mutableListOf("author"),
        image = Image("source"),
        source = "soester-anzeiger",
        sourceCategories = mutableListOf(),
        highlight = false
    ).apply(customizer)

fun createNewsCategory(
    name: String = "Technology",
    language: Language = Language.EN,
    customizer: Category.() -> Unit = {}
) =
    Category.of(listOf(Localization(name, language)), CategoryType.NEWS, null).apply(customizer)

fun createEventCategory(
    name: String = "Music",
    language: Language = Language.EN,
    customizer: Category.() -> Unit = {}
) =
    Category.of(listOf(Localization(name, language)), CategoryType.EVENTS, null).apply(customizer)


fun createNewPoi(customizer: Poi.() -> Unit = {}): Poi {
    val defaultGeoJsonGeometry = GeoJsonGeometry(
        coordinates = listOf(
            listOf(
                GeoCoordinates(8.1279604048, 51.5610912389),
                GeoCoordinates(8.1260268498, 51.5600436539),
                GeoCoordinates(8.1261552004, 51.5599456506),
                GeoCoordinates(8.1280963449, 51.561018449),
                GeoCoordinates(8.1279604048, 51.5610912389)
            )
        )
    )

    return Poi.create(
        visible = true,
        externalId = UUID.randomUUID().toString(),
        name = "Amtsgericht",
        contactPoint = ContactPoint("123456", "email", "Herr Müller"),
        address = Address("Nöttenstraße", "59494", "Soest"),
        coordinates = GeoCoordinates(50.0, 8.0),
        geoJsonGeometry = defaultGeoJsonGeometry,
        sourceCategories = listOf(),
        dateModified = Instant.parse("2017-07-21T17:32:28Z"),
        url = "https:/gericht.com"
    ).apply(customizer)
}