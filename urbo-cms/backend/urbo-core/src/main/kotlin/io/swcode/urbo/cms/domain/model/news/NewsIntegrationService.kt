package io.swcode.urbo.cms.domain.model.news

import io.swcode.urbo.cms.domain.command.DownloadNewsImageCommand
import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.command.api.CommandBus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
open class NewsIntegrationService(
    private val newsRepository: NewsRepository,
    private val categoryService: CategoryService,
    private val commandBus: CommandBus
) {

    @Transactional
    open fun save(news: News): News {
        val cats = categoryService.findOrCreateSourceCategories(news.sourceCategories, CategoryType.NEWS)
        news.sourceCategories = cats.toMutableList()

        val existing = news.externalId?.let { newsRepository.findNewsByExternalId(it) }

        return if (existing != null) {
            newsRepository.save(existing.updateFrom(news))
        } else {
            val saved = newsRepository.save(news)
            saved.image?.let { img ->
                commandBus.submitAsyncCommand(
                    DownloadNewsImageCommand(
                        newsId = saved.id,
                        image = img
                    )
                )
            }
            saved
        }
    }

}