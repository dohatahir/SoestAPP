package de.hypertegrity.orion.serialization.deserializer

import de.hypertegrity.orion.BaseTest
import de.hypertegrity.orion.serialization.CustomObjectMapper
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.shouldBe
import io.swcode.urbo.common.error.UrboException
import org.junit.jupiter.api.Test
import tools.jackson.databind.json.JsonMapper

class DecodingStringDeserializerTest : BaseTest() {

    private val jsonMapper = CustomObjectMapper.create()

    @Test
    fun `should decode escaped characters for string values`() {
        val json = "\"\\u003CHello\\u003E\""
        val result = jsonMapper.readValue(json, String::class.java)

        result shouldBe "<Hello>"
    }

    @Test
    fun `should decode escaped characters for string arrays`() {
        val json = "[\"\\u003CHello\\u003E\", \"\\u0022World\\u0022\"]"
        val result = jsonMapper.readValue(json, List::class.java)

        result shouldBe listOf("<Hello>", "\"World\"")
    }

    @Test
    fun `should throw exception for unsupported tokens`() {
        val json = "1234"
        val testMapper = JsonMapper.builder().addModule(DecodingStringDeserializer.createModule()).build()

        shouldThrow<UrboException> {
            testMapper.readValue(json, String::class.java)
        }
    }
}