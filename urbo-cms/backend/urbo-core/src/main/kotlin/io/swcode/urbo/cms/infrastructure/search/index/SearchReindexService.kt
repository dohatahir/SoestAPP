package io.swcode.urbo.cms.infrastructure.search.index

import io.swcode.urbo.cms.domain.model.event.EventOccurrence
import io.swcode.urbo.cms.domain.model.event.EventRepository
import io.swcode.urbo.cms.domain.model.news.News
import io.swcode.urbo.cms.domain.model.news.NewsRepository
import io.swcode.urbo.cms.search.index.SearchIndexService
import io.swcode.urbo.cms.search.meili.api.SearchIndexedEntity
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.common.logging.createLogger
import jakarta.persistence.EntityManager
import org.springframework.context.ApplicationContext
import org.springframework.context.annotation.Lazy
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Service

@Service
open class SearchReindexService(
    @Lazy private val searchIndexService: SearchIndexService,
    private val applicationContext: ApplicationContext,
    private val entityManager: EntityManager
) {
    private val logger = createLogger()

    private val entityClasses by lazy { discoverSearchIndexedEntityClasses() }

    fun getSearchIndexEntityNames(): List<String> {
        return entityClasses.map { it.simpleName }
    }

    fun reindex(className: String) {
        val entityClass = entityClasses.find { it.simpleName == className }
            ?: throw UrboException("Entity class $className not found", ErrorType.INVALID_REQUEST).also {
                logger.warn(it.message)
            }

        reindexEntityClass(entityClass)
    }

    fun reindexAll() {
        logger.info("Starting full reindex of all SearchIndexedEntity entities")
        entityClasses.forEach { entityClass ->
            reindexEntityClass(entityClass)
        }

        logger.info("Completed full reindex of all SearchIndexedEntity entities")
    }

    private fun reindexEntityClass(entityClass: Class<out SearchIndexedEntity>) {
        val entityName = entityClass.simpleName
        logger.info("Starting reindex of $entityName entities")

        // Special handling for EventOccurrence since it's accessed through Event
        if (entityClass == EventOccurrence::class.java) {
            reindexEventOccurrences()
            return
        }

        // Special handling for News to eagerly load categories
        if (entityClass == News::class.java) {
            reindexNews()
            return
        }

        val repository = findRepositoryForEntity(entityClass)
        if (repository == null) {
            logger.warn("No repository found for entity $entityName, skipping reindex")
            return
        }

        reindexEntity(entityName, repository)
    }

    private fun discoverSearchIndexedEntityClasses(): List<Class<out SearchIndexedEntity>> {
        val metamodel = entityManager.metamodel
        return metamodel.entities
            .mapNotNull { entityType ->
                val javaType = entityType.javaType
                if (SearchIndexedEntity::class.java.isAssignableFrom(javaType)) {
                    @Suppress("UNCHECKED_CAST")
                    javaType as Class<out SearchIndexedEntity>
                } else {
                    null
                }
            }
            .sortedBy { it.simpleName }
    }

    private fun findRepositoryForEntity(entityClass: Class<out SearchIndexedEntity>): JpaRepository<out SearchIndexedEntity, *>? {
        val repositories: List<JpaRepository<*, *>> = applicationContext.getBeansOfType(JpaRepository::class.java).values.toList()

        @Suppress("UNCHECKED_CAST")
        return repositories.firstOrNull { repository ->
            try {
                // Get the generic type of the repository
                val repositoryClass = repository.javaClass
                val interfaces = repositoryClass.genericInterfaces

                interfaces.any { interfaceType ->
                    val typeName = interfaceType.typeName
                    // Check if the repository manages the entity class
                    typeName.contains(entityClass.simpleName)
                }
            } catch (e: Exception) {
                false
            }
        } as? JpaRepository<out SearchIndexedEntity, *>
    }

    private fun reindexEventOccurrences() {
        logger.info("Starting reindex of EventOccurrence entities")
        
        // Write debug log to file
        writeDebugLog("SearchReindexService.kt:111", "reindexEventOccurrences entry", mapOf("timestamp" to System.currentTimeMillis()))

        val eventRepository = applicationContext.getBean(EventRepository::class.java)

        // First fetch events with occurrences (Hibernate doesn't allow multiple bag fetches in one query)
        val events = eventRepository.findAllWithOccurrences()
        logger.info("Found ${events.size} events with occurrences")
        writeDebugLog("SearchReindexService.kt:117", "after findAllWithOccurrences", mapOf("eventsCount" to events.size))
        
        // Then fetch categories for these events in a separate query
        if (events.isNotEmpty()) {
            val eventsWithCategories = eventRepository.findAllWithCategories(events)
            // Merge categories into the events we already have and ensure occurrences reference the correct event
            eventsWithCategories.forEach { eventWithCategories ->
                val event = events.find { it.id == eventWithCategories.id }
                if (event != null) {
                    // Ensure sourceCategories is initialized
                    if (event.sourceCategories == null) {
                        event.sourceCategories = mutableListOf()
                    }
                    event.sourceCategories.clear()
                    event.sourceCategories.addAll(eventWithCategories.sourceCategories)
                    // Ensure all occurrences reference the same event instance (not a proxy)
                    event.occurrences.forEach { occurrence ->
                        occurrence.event = event
                    }
                    writeDebugLog("SearchReindexService.kt:132", "merged categories", mapOf(
                        "eventId" to event.id.toString(),
                        "categoriesCount" to event.sourceCategories.size,
                        "occurrencesCount" to event.occurrences.size
                    ))
                }
            }
            logger.info("Loaded categories for ${eventsWithCategories.size} events")
            writeDebugLog("SearchReindexService.kt:125", "after findAllWithCategories", mapOf("eventsWithCategoriesCount" to eventsWithCategories.size))
        }

        var totalOccurrences = 0
        var successCount = 0
        var errorCount = 0

        events.forEach { event ->
            val occurrencesCount = event.occurrences.size
            logger.info("Processing event ${event.id} with $occurrencesCount occurrences")
            writeDebugLog("SearchReindexService.kt:123", "processing event", mapOf(
                "eventId" to event.id.toString(),
                "occurrencesCount" to occurrencesCount,
                "eventTitle" to event.title
            ))
            
            if (occurrencesCount == 0) {
                logger.warn("Event ${event.id} has no occurrences!")
            }
            
            event.occurrences.forEach { occurrence ->
                totalOccurrences++
                try {
                    // Log before mapping to check if event relationship is loaded
                    val eventId = occurrence.event?.id
                    val eventTitle = occurrence.event?.title
                    val sourceCategoriesSize = occurrence.event?.sourceCategories?.size ?: -1
                    val sourceCategoriesIsNull = occurrence.event?.sourceCategories == null
                    logger.debug("Indexing occurrence ${occurrence.id}, eventId=$eventId, eventTitle=$eventTitle")
                    writeDebugLog("SearchReindexService.kt:135", "before updateSearchIndex", mapOf(
                        "occurrenceId" to occurrence.id.toString(),
                        "eventId" to (eventId?.toString() ?: "null"),
                        "eventTitle" to (eventTitle ?: "null"),
                        "occurrenceStartAt" to occurrence.startAt.toString(),
                        "sourceCategoriesSize" to sourceCategoriesSize.toString(),
                        "sourceCategoriesIsNull" to sourceCategoriesIsNull.toString(),
                        "eventInstanceSame" to (occurrence.event === event).toString()
                    ))
                    
                    searchIndexService.updateSearchIndex(occurrence)
                    successCount++
                    logger.debug("Successfully indexed EventOccurrence ${occurrence.id}")
                    writeDebugLog("SearchReindexService.kt:140", "after updateSearchIndex success", mapOf("occurrenceId" to occurrence.id.toString()))
                } catch (e: Exception) {
                    errorCount++
                    logger.error("Failed to reindex EventOccurrence with id ${occurrence.id}", e)
                    writeDebugLog("SearchReindexService.kt:144", "updateSearchIndex error", mapOf(
                        "occurrenceId" to occurrence.id.toString(),
                        "error" to (e.message ?: "unknown"),
                        "errorClass" to e.javaClass.simpleName
                    ))
                }
            }
        }

        logger.info("Completed reindex of EventOccurrence entities: total=$totalOccurrences, success=$successCount, errors=$errorCount")
        writeDebugLog("SearchReindexService.kt:151", "reindexEventOccurrences completed", mapOf(
            "total" to totalOccurrences,
            "success" to successCount,
            "errors" to errorCount
        ))
    }
    
    private fun writeDebugLog(location: String, message: String, data: Map<String, Any>) {
        try {
            val logFile = java.io.File(".cursor/debug.log")
            logFile.parentFile?.mkdirs()
            // Simple JSON-like format without external dependencies
            val dataStr = data.entries.joinToString(", ") { "\"${it.key}\":\"${it.value}\"" }
            val logLine = """{"location":"$location","message":"$message","data":{$dataStr},"timestamp":${System.currentTimeMillis()},"sessionId":"debug-session","runId":"reindex-run"}""" + "\n"
            logFile.appendText(logLine)
        } catch (e: Exception) {
            // Ignore file write errors
        }
    }

    private fun reindexNews() {
        logger.info("Starting reindex of News entities")

        val newsRepository = applicationContext.getBean(NewsRepository::class.java)

        newsRepository.findAllWithCategories().forEach { news ->
            try {
                searchIndexService.updateSearchIndex(news)
            } catch (e: Exception) {
                logger.error("Failed to reindex News with id ${news.id}", e)
            }
        }

        logger.info("Completed reindex of News entities")
    }

    private fun <T : SearchIndexedEntity> reindexEntity(
        entityName: String,
        repository: JpaRepository<T, *>
    ) {
        repository.findAll().forEach {
            try {
                searchIndexService.updateSearchIndex(it)
            } catch (e: Exception) {
                logger.error("Failed to reindex $entityName with id ${it.id}", e)
            }
        }

        logger.info("Completed reindex of $entityName entities")
    }
}