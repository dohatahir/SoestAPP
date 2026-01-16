package io.swcode.urbo.cms.application.news

import io.swcode.urbo.cms.application.news.dto.NewsPushIntegrationRequest
import io.swcode.urbo.cms.application.news.dto.NewsResponseDto
import io.swcode.urbo.cms.domain.model.news.NewsIntegrationService
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/integrations/news")
open class NewsPushIntegrationController(private val newsService: NewsIntegrationService) {

    @PostMapping
    @PreAuthorize("hasRole(T(io.swcode.urbo.cms.application.IntegrationRole).PUSH_INTEGRATION)")
    open fun save(@RequestBody dto: NewsPushIntegrationRequest): ResponseEntity<NewsResponseDto> {
        newsService.save(dto.toDomain()).let { news -> return ResponseEntity.ok(NewsResponseDto.fromEntity(news)) }
    }
}
