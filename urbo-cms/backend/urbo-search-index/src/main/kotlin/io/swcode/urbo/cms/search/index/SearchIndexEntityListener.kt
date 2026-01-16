package io.swcode.urbo.cms.search.index

import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import jakarta.persistence.PostPersist
import jakarta.persistence.PostRemove
import jakarta.persistence.PostUpdate
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.context.ApplicationContext

class SearchIndexEntityListener {
    @Autowired
    private lateinit var applicationContext: ApplicationContext

    private val searchIndexService: SearchIndexService by lazy {
        applicationContext.getBean(SearchIndexService::class.java)
    }

    @PostPersist
    fun onPersist(entity: SearchIndexedEntity) = searchIndexService.updateSearchIndex(entity)

    @PostUpdate
    fun onUpdate(entity: SearchIndexedEntity) = searchIndexService.updateSearchIndex(entity)

    @PostRemove
    fun onRemove(entity: SearchIndexedEntity) = searchIndexService.removeFromSearchIndex(entity)
}