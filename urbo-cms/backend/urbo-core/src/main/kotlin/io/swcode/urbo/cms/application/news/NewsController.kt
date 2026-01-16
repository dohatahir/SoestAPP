package io.swcode.urbo.cms.application.news

import io.swcode.urbo.cms.application.citizenService.SourceType
import io.swcode.urbo.cms.application.news.dto.CreateNewsDto
import io.swcode.urbo.cms.application.news.dto.NewsHighlightRequestDto
import io.swcode.urbo.cms.application.news.dto.NewsResponseDto
import io.swcode.urbo.cms.application.news.dto.UpdateNewsDto
import io.swcode.urbo.cms.domain.model.news.NewsService
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.SortDefault
import org.springframework.http.ResponseEntity
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1")
open class NewsController {
    @Autowired
    private var _newsService: NewsService? = null
    
    protected open fun getNewsService(): NewsService = _newsService ?: throw IllegalStateException("newsService not initialized")

    @PostMapping("/news")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).NEWS_WRITE)")
    open fun createNews(@RequestBody @Valid createNewsDto: CreateNewsDto): ResponseEntity<NewsResponseDto> {
        getNewsService().createNews(createNewsDto).also {
            return ResponseEntity.ok(NewsResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/news/{id}/highlight")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).NEWS_HIGHLIGHT)")
    open fun highlightNews(
        @PathVariable id: UUID,
        @RequestBody @Valid updateNewsDto: NewsHighlightRequestDto
    ): ResponseEntity<NewsResponseDto> {
        getNewsService().highlightNews(id, updateNewsDto.highlight).also {
            return ResponseEntity.ok(NewsResponseDto.fromEntity(it))
        }
    }

    @PutMapping("/news/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).NEWS_WRITE)")
    open fun updateNews(
        @PathVariable id: UUID,
        @RequestBody @Valid updateNewsDto: UpdateNewsDto
    ): ResponseEntity<NewsResponseDto> {
        getNewsService().updateNews(id, updateNewsDto).also {
            return ResponseEntity.ok(NewsResponseDto.fromEntity(it))
        }
    }

    @PatchMapping("/news/{id}/visibility")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).NEWS_WRITE)")
    open fun updateNewsVisiblity(@PathVariable id: UUID, @RequestParam visible: Boolean): ResponseEntity<Unit> {
        getNewsService().updateVisibility(id, visible)
        return ResponseEntity.noContent().build()
    }


    @DeleteMapping("/news/{id}")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).NEWS_DELETE)")
    open fun deleteNews(@PathVariable id: UUID): ResponseEntity<Unit> {
        getNewsService().deleteNews(id).also {
            return ResponseEntity.noContent().build()
        }
    }

    @GetMapping("/news")
    open fun getAllNews(
        pageable: Pageable,
        @SortDefault(sort = ["date"], direction = Sort.Direction.DESC)
        @RequestParam(value = "categoryIds", required = false) categoryIds: List<UUID>?,
        @RequestParam(value = "sources", required = false) sources: List<@Size(min = 1, max = 50) @NotBlank String>?,
        @RequestParam(value = "exclude", required = false) exclude: List<UUID>?,
        @RequestParam(value = "highlight", required = false) highlight: Boolean?,
        @RequestParam(value = "visible", required = false, defaultValue = "TRUE") visibility: VisibilityFilter,
        @RequestParam(required = false) sourceType: SourceType?,
    ): ResponseEntity<Page<NewsResponseDto>> {
        return ResponseEntity.ok(getNewsService().getAllNews(pageable, categoryIds, sources, exclude, sourceType, highlight, visibility))
    }

    @GetMapping("/news/{id}")
    open fun getNews(@PathVariable id: UUID): ResponseEntity<NewsResponseDto> {
        getNewsService().getNews(id).also {
            return ResponseEntity.ok(it)
        }
    }

    @GetMapping("/news/search")
    open fun searchNews(
        @RequestParam(value = "keyword", required = false) @Size(max = 100) keyword: String?,
        @SortDefault(sort = ["date"], direction = Sort.Direction.DESC)
        pageable: Pageable
    ): ResponseEntity<Page<NewsResponseDto>> {
        getNewsService().searchNews(keyword, pageable).also {
            return ResponseEntity.ok(it)
        }
    }

    @GetMapping("/news-sources")
    open fun getAllNewsSources(): ResponseEntity<List<String>> {
        getNewsService().getAllSources().also {
            return ResponseEntity.ok(it)
        }
    }
}

enum class VisibilityFilter {
    FALSE,
    TRUE,
    ALL
}

