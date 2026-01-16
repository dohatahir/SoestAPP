package de.hypertegrity.orion.client

import de.hypertegrity.orion.dto.NewsOrionDto
import de.hypertegrity.orion.feign.config.OrionFeignConfig
import de.hypertegrity.orion.util.fetchAllPaginatedData
import org.springframework.beans.factory.annotation.Value
import org.springframework.cloud.openfeign.FeignClient
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestParam

@FeignClient(
    name = "news",
    url = "\${orion.api.news.url}",
    configuration = [OrionFeignConfig::class]
)
fun interface NewsApi {
    @GetMapping
    fun getNews(
        @RequestHeader("Fiware-Service") fiwareService: String,
        @RequestHeader("Fiware-ServicePath") fiwareServicePath: String,
        @RequestParam("limit") limit: Int,
        @RequestParam("offset") offset: Int,
        @RequestParam("options") options: String,
    ): ResponseEntity<List<NewsOrionDto>>
}

@Component
class NewsClient(
    private val newsApi: NewsApi,
    @param:Value("\${orion.fiware.service.path.news}") private val fiwareServicePath: String,
    @param:Value("\${orion.fiware.service}") private val fiwareService: String,
    @param:Value("\${orion.fetch.limit}") private val fetchLimit: Int
) {
    fun getAllNews(): List<NewsOrionDto> {
        return fetchAllPaginatedData(
            fetchData = { offset ->
                newsApi.getNews(
                    fiwareService,
                    fiwareServicePath,
                    fetchLimit,
                    offset = offset,
                    options = "count"
                )
            },
            fetchLimit = fetchLimit
        )
    }
}
