package io.swcode.urbo.cms.application.news.dto

import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.cms.domain.model.news.News
import io.swcode.urbo.cms.domain.model.shared.Image
import java.time.Instant
import java.util.UUID


data class NewsPushIntegrationRequest(
    val visible: Boolean = true,
    val externalId: String,
    val title: String,
    val subtitle: String? = null,
    val date: Instant,
    val modified: Instant? = null,
    val source: String,
    val content: String,
    val link: String? = null,
    val image: ImagePushRequest? = null,
    val sourceCategories: List<String> = emptyList(),
    val authors: List<String> = emptyList()
) {
    fun toDomain(): News = News(
        id = UUID.randomUUID(),
        visible = visible,
        externalId = externalId,
        title = title,
        subtitle = subtitle,
        date = date,
        modified = modified,
        source = source,
        content = content,
        link = link,
        highlight = false,
        image = image?.toDomain(),
        sourceCategories = sourceCategories
            .map { name -> SourceCategory(name = name, type = CategoryType.NEWS, apiSource = source) }
            .toMutableList(),
        authors = authors.toMutableList()
    )
}

data class ImagePushRequest(val url: String, val copyrightHolder: String? = null) {
    fun toDomain(): Image = Image(
        source = url,
        copyrightHolder = copyrightHolder
    )
}