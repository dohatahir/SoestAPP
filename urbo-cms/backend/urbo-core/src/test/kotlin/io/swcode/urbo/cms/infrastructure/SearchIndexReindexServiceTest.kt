package io.swcode.urbo.cms.infrastructure

import io.kotest.matchers.collections.shouldContainAll
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeTypeOf
import io.swcode.urbo.cms.domain.model.event.EventRepository
import io.swcode.urbo.cms.domain.model.news.NewsRepository
import io.swcode.urbo.cms.infrastructure.search.index.SearchReindexService
import io.swcode.urbo.cms.search.index.UpdateSearchIndexCommand
import io.swcode.urbo.testsupport.BaseTest
import io.swcode.urbo.testsupport.CommandBusStub
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import testUtil.createEventEntity
import testUtil.createNewsEntity

class SearchIndexReindexServiceTest : BaseTest() {
    @Autowired
    lateinit var newsRepository: NewsRepository

    @Autowired
    lateinit var eventRepository: EventRepository

    @Autowired
    lateinit var sut: SearchReindexService

    @Autowired
    private lateinit var commandBus: CommandBusStub

    @Test
    fun `should get search index names`() {
        val actual = sut.getSearchIndexEntityNames()
        actual.shouldContainAll(
            "News",
            "EventOccurrence",
            "Poi",
        )
    }

    @Test
    fun `should trigger reindex for News`() {
        val news = createNewsEntity()
        newsRepository.saveAndFlush(news)

        commandBus.clearCommands()

        sut.reindex("News")

        val commands = commandBus.getCommands()
        commands.shouldHaveSize(2)
        commands[0].apply {
            shouldBeTypeOf<UpdateSearchIndexCommand>()
            indexId.shouldBe("news")
            this.payload["id"].shouldBe(news.id.toString())
        }

        commands[1].apply {
            shouldBeTypeOf<UpdateSearchIndexCommand>()
            indexId.shouldBe("feed")
            this.payload["id"].shouldBe(news.id.toString())
        }
    }

    @Test
    fun `should trigger reindex for event occurrence`() {
        val event = createEventEntity()
        eventRepository.saveAndFlush(event)

        commandBus.clearCommands()

        sut.reindex("EventOccurrence")

        val commands = commandBus.getCommands()
        commands.shouldHaveSize(2)
        commands[0].apply {
            shouldBeTypeOf<UpdateSearchIndexCommand>()
            indexId.shouldBe("grouped-feed-events")
            payload["id"].shouldBe(event.id.toString())
        }

        commands[1].apply {
            shouldBeTypeOf<UpdateSearchIndexCommand>()
            indexId.shouldBe("feed")
            payload["id"].shouldBe(event.id.toString())
        }
    }

    @Test
    fun `should trigger reindex of all entities`() {
        val event = createEventEntity()
        eventRepository.saveAndFlush(event)
        val news = createNewsEntity()
        newsRepository.saveAndFlush(news)

        commandBus.clearCommands()

        sut.reindexAll()

        val commands = commandBus.getCommands()
        commands.shouldHaveSize(4)
    }
}