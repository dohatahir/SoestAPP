package io.swcode.urbo.cms.domain.model.news

import io.swcode.urbo.cms.application.citizenService.SourceType
import io.swcode.urbo.cms.application.news.VisibilityFilter
import io.swcode.urbo.cms.application.news.dto.CreateNewsDto
import io.swcode.urbo.cms.application.news.dto.NewsResponseDto
import io.swcode.urbo.cms.application.news.dto.UpdateNewsDto
import io.swcode.urbo.cms.domain.command.DownloadNewsImageCommand
import io.swcode.urbo.cms.domain.model.category.Category
import io.swcode.urbo.cms.domain.model.category.CategoryRepository
import io.swcode.urbo.cms.domain.model.category.CategoryService
import io.swcode.urbo.cms.domain.model.category.CategoryType
import io.swcode.urbo.cms.domain.model.category.SourceCategory
import io.swcode.urbo.command.api.CommandBus
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
open class NewsService {
    @Autowired
    private var _newsRepository: NewsRepository? = null

    @Autowired
    private var _categoryRepository: CategoryRepository? = null

    @Autowired
    private var _categoryService: CategoryService? = null

    @Autowired
    private var _commandBus: CommandBus? = null

    protected open fun getNewsRepository(): NewsRepository = _newsRepository ?: throw IllegalStateException("newsRepository not initialized")

    protected open fun getCategoryRepository(): CategoryRepository = _categoryRepository ?: throw IllegalStateException("categoryRepository not initialized")

    protected open fun getCategoryService(): CategoryService = _categoryService ?: throw IllegalStateException("categoryService not initialized")

    protected open fun getCommandBus(): CommandBus = _commandBus ?: throw IllegalStateException("commandBus not initialized")

    @Transactional
    open fun save(news: News): News {
        val existingNews = news.externalId?.let {
            getNewsRepository().findNewsByExternalId(news.externalId)
        }

        return if (existingNews != null) {
            getNewsRepository().save(existingNews.updateFrom(news))
        } else {
            val savedNews = getNewsRepository().save(news)
            savedNews.image?.let { image ->
                getCommandBus().submitAsyncCommand(
                    DownloadNewsImageCommand(
                        newsId = savedNews.id,
                        image = image
                    )
                )
            }
            savedNews
        }
    }

    @Transactional
    open fun createNews(createNewsDto: CreateNewsDto): News {
        val categories = getCategories(createNewsDto.categoryIds)
        val persistedSourceCategories =
            resolveSourceCategories(categories, createNewsDto.title, createNewsDto.source)

        return save(createNewsDto.toEntity(persistedSourceCategories))
    }


    @Transactional
    open fun updateNews(id: UUID, updateNewsDto: UpdateNewsDto): News {
        val news = getNewsRepository().getNewsById(id)
        val categories = getCategories(updateNewsDto.categoryIds)
        val persistedSourceCategories =
            resolveSourceCategories(categories, updateNewsDto.title, updateNewsDto.source)

        save(updateNewsDto.updateEntity(news, persistedSourceCategories))
        // Reload with categories to ensure category relationships are eagerly fetched
        return getNewsRepository().findByIdWithCategories(id)
            ?: throw UrboException("News not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
    }

    @Transactional
    open fun deleteNews(id: UUID) {
        getNewsRepository().getNewsById(id).let {
            getNewsRepository().delete(it)
        }
    }

    @Transactional(readOnly = true)
    open fun getAllNews(
        pageable: Pageable,
        categoryIds: List<UUID>? = emptyList(),
        sources: List<String>? = emptyList(),
        exclude: List<UUID>? = emptyList(),
        sourceType: SourceType? = null,
        highlight: Boolean? = null,
        visibility: VisibilityFilter = VisibilityFilter.TRUE,
    ): Page<NewsResponseDto> {
        val spec = NewsSpecification.byCategoryIds(categoryIds)
            .and(NewsSpecification.bySources(sources))
            .and(NewsSpecification.excludeIds(exclude))
            .and(NewsSpecification.bySourceType(sourceType))
            .and(NewsSpecification.byHighlight(highlight))
            .and(NewsSpecification.byVisible(visibility))

        return getNewsRepository().findAll(spec, pageable).map(NewsResponseDto::fromEntity)
    }


    @Transactional(readOnly = true)
    open fun getNews(id: UUID): NewsResponseDto {
        val news = getNewsRepository().findByIdWithCategories(id)
            ?: throw UrboException("News not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        return NewsResponseDto.fromEntity(news)
    }

    @Transactional(readOnly = true)
    open fun searchNews(keyword: String?, pageable: Pageable): Page<NewsResponseDto> {
        val spec = NewsSpecification.searchByKeyword(keyword)
        return getNewsRepository().findAll(spec, pageable).map(NewsResponseDto::fromEntity)
    }

    open fun getAllSources(): List<String> = getNewsRepository().findDistinctSources()

    private fun getCategories(categoryIds: List<UUID>): List<Category> = getCategoryRepository().findAllById(categoryIds)

    private fun resolveSourceCategories(
        categories: List<Category>,
        title: String,
        source: String
    ): List<SourceCategory> {
        val desired = categories.map { category ->
            SourceCategory(
                name = title,
                type = CategoryType.NEWS,
                category = category,
                apiSource = source
            )
        }
        return getCategoryService().findOrCreateSourceCategories(desired, CategoryType.NEWS)
    }


    open fun highlightNews(id: UUID, highlight: Boolean): News {
        return getNewsRepository().getNewsById(id).let { news ->
            news.highlight = highlight
            getNewsRepository().save(news)
        }
    }

    open fun updateVisibility(id: UUID, visible: Boolean) {
        val news = getNewsRepository().findByIdOrNull(id)
            ?: throw UrboException("news not found with id: $id", ErrorType.RESOURCE_NOT_FOUND)
        news.visible = visible
        getNewsRepository().save(news)
    }
}

