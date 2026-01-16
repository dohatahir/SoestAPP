package io.swcode.urbo.stele.domain.slidefolder

import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.ints.shouldBeExactly
import io.kotest.matchers.longs.shouldBeExactly
import io.kotest.matchers.shouldBe
import io.swcode.urbo.common.error.UrboException
import io.swcode.urbo.stele.application.dto.CreateSlideDto
import io.swcode.urbo.testsupport.BaseTest
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.domain.PageRequest
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Transactional
class SlideFolderServiceTest : BaseTest() {

    @Autowired
    private lateinit var folderRepo: SlideFolderRepository

    @Autowired
    private lateinit var slideRepo: ScreenSaverSlideRepository

    @Autowired
    private lateinit var service: SlideFolderService

    private lateinit var folderId: UUID

    @BeforeEach
    fun setup() {
        val folder = service.createFolder("Service News", "slides for service tests")
        folderId = folder.id
    }

    @Test
    fun `addSlidesBatch - assigns sequential sortIndex and appends after existing`() {
        service.addSlidesBatch(
            folderId,
            listOf(
                CreateSlideDto("https://example.com/a1.jpg", "image/jpeg", "a1.jpg"),
                CreateSlideDto("https://example.com/a2.jpg", "image/jpeg", "a2.jpg"),
            )
        )

        service.addSlidesBatch(
            folderId,
            listOf(
                CreateSlideDto("https://example.com/b1.jpg", "image/jpeg", "b1.jpg"),
                CreateSlideDto("https://example.com/b2.jpg", "image/jpeg", "b2.jpg"),
                CreateSlideDto("https://example.com/b3.jpg", "image/jpeg", "b3.jpg"),
            )
        )

        val all = slideRepo.findByFolderIdOrderBySortIndexAsc(folderId)
        all.size.shouldBeExactly(5)
        all.map { it.sortIndex } shouldContainExactly listOf(0, 1, 2, 3, 4)
        all.map { it.mediaFile.filename } shouldContainExactly listOf("a1.jpg", "a2.jpg", "b1.jpg", "b2.jpg", "b3.jpg")
    }

    @Test
    fun `listSlides - returns slides ordered by sortIndex (paged)`() {
        service.addSlidesBatch(
            folderId,
            (1..4).map { i ->
                CreateSlideDto("https://example.com/p$i.jpg", "image/jpeg", "p$i.jpg")
            }
        )

        val page0 = service.listSlides(folderId, PageRequest.of(0, 2))
        page0.totalElements.shouldBeExactly(4)
        page0.content.map { it.mediaFile.filename } shouldContainExactly listOf("p1.jpg", "p2.jpg")

        val page1 = service.listSlides(folderId, PageRequest.of(1, 2))
        page1.content.map { it.mediaFile.filename } shouldContainExactly listOf("p3.jpg", "p4.jpg")
    }

    @Test
    fun `reorderSlides - reorders and normalizes indices to 0-based increasing`() {
        val created = service.addSlidesBatch(
            folderId,
            listOf(
                CreateSlideDto("https://example.com/r1.jpg", "image/jpeg", "r1.jpg"),
                CreateSlideDto("https://example.com/r2.jpg", "image/jpeg", "r2.jpg"),
                CreateSlideDto("https://example.com/r3.jpg", "image/jpeg", "r3.jpg"),
            )
        )
        val s1 = created[0].id
        val s2 = created[1].id
        val s3 = created[2].id

        service.reorderSlides(folderId, listOf(s3, s1, s2))

        val after = slideRepo.findByFolderIdOrderBySortIndexAsc(folderId)
        after.map { it.id } shouldContainExactly listOf(s3, s1, s2)
        after.map { it.sortIndex } shouldContainExactly listOf(0, 1, 2)
    }

    @Test
    fun `reorderSlides - throws when slide set mismatches`() {
        service.addSlidesBatch(
            folderId,
            listOf(
                CreateSlideDto("https://example.com/x1.jpg", "image/jpeg", "x1.jpg"),
                CreateSlideDto("https://example.com/x2.jpg", "image/jpeg", "x2.jpg"),
            )
        )
        val bogusIds = listOf(UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID())

        shouldThrow<UrboException> {
            service.reorderSlides(folderId, bogusIds)
        }.message shouldBe "Slide set mismatch for folder $folderId"
    }

    @Test
    fun `deleteSlide - removes slide and compacts sortIndex`() {
        val created = service.addSlidesBatch(
            folderId,
            listOf(
                CreateSlideDto("https://example.com/d1.jpg", "image/jpeg", "d1.jpg"),
                CreateSlideDto("https://example.com/d2.jpg", "image/jpeg", "d2.jpg"),
                CreateSlideDto("https://example.com/d3.jpg", "image/jpeg", "d3.jpg"),
            )
        )

        val victim = created[1].id
        service.deleteSlide(folderId, victim)

        val remaining = slideRepo.findByFolderIdOrderBySortIndexAsc(folderId)
        remaining.size.shouldBeExactly(2)
        remaining.map { it.mediaFile.filename } shouldContainExactly listOf("d1.jpg", "d3.jpg")
        remaining.map { it.sortIndex } shouldContainExactly listOf(0, 1)
    }

    @Test
    fun `deleteSlide - throws when slide not found`() {
        shouldThrow<UrboException> {
            service.deleteSlide(folderId, UUID.randomUUID())
        }.message shouldBe "Slide not found"
    }

    @Test
    fun `getFolder and updateFolder - roundtrip`() {
        val f = service.getFolder(folderId)
        f.name shouldBe "Service News"

        val updated = service.updateFolder(folderId, "Service News Updated", "changed")
        updated.name shouldBe "Service News Updated"
        updated.description shouldBe "changed"
    }

    @Test
    fun `listFolders - search filters by name ignoring case`() {
        service.createFolder("Events Europe", null)
        service.createFolder("events Global", null)

        val pageAll = service.listFolders(search = null, pageable = PageRequest.of(0, 10))
        pageAll.totalElements.shouldBeExactly(3)

        val pageFilter = service.listFolders(search = "events", pageable = PageRequest.of(0, 10))
        pageFilter.totalElements.shouldBeExactly(2)
        pageFilter.content.map { it.name }.sorted() shouldContainExactly listOf(
            "Events Europe",
            "events Global"
        ).sorted()
    }
}
