package de.hypertegrity.orion.serialization

import de.hypertegrity.orion.serialization.deserializer.DecodingStringDeserializer
import tools.jackson.databind.DeserializationFeature
import tools.jackson.databind.json.JsonMapper
import tools.jackson.module.kotlin.jsonMapper

object CustomObjectMapper {
    fun create(): JsonMapper {
        return jsonMapper {
            disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
            addModule(DecodingStringDeserializer.createModule())
        }
    }
}
