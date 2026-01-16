package io.swcode.urbo.cms.domain.model.poi

import io.kotest.matchers.shouldBe
import io.swcode.urbo.testsupport.BaseTest
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import testUtil.createNewPoi


class PoiRepositoryTest : BaseTest() {

    @Autowired
    private lateinit var sut: PoiRepository

    @Test
    fun `should create poi with nullable embedded fields`() {
        val actual = sut.saveAndFlush(createNewPoi().copy(address = null))
        sut.getReferenceById(actual.id).address shouldBe actual.address
    }
}