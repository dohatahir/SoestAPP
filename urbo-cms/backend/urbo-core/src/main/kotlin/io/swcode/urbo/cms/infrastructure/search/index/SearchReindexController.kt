package io.swcode.urbo.cms.infrastructure.search.index

import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController

@RestController
open class SearchReindexController {
    @Autowired
    private var _searchReindexService: SearchReindexService? = null

    protected open fun getSearchReindexService(): SearchReindexService =
        _searchReindexService ?: throw IllegalStateException("searchReindexService not initialized")

    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).SEARCH_REINDEX)")
    @GetMapping("/v1/search-index")
    open fun getSearchIndexNames(): ResponseEntity<SearchReindexNamesResponseDto> {
        val names = getSearchReindexService().getSearchIndexEntityNames()
        return ResponseEntity.ok(SearchReindexNamesResponseDto(names))
    }

    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).SEARCH_REINDEX)")
    @PutMapping("/v1/search-index")
    open fun updateSearchIndex(@RequestBody searchReindexRequestDto: SearchReindexRequestDto): ResponseEntity<Unit> {
        if (searchReindexRequestDto.entityNames.isEmpty()) {
            getSearchReindexService().reindexAll()
        } else {
            searchReindexRequestDto.entityNames.forEach { getSearchReindexService().reindex(it) }
        }
        return ResponseEntity.accepted().build()
    }
}