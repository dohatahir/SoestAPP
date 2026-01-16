package de.hypertegrity.orion.serialization.deserializer

import de.hypertegrity.orion.serialization.utility.DecodingUtility
import io.swcode.urbo.common.error.UrboException
import tools.jackson.core.JsonParser
import tools.jackson.core.JsonToken
import tools.jackson.databind.DeserializationContext
import tools.jackson.databind.ValueDeserializer
import tools.jackson.databind.module.SimpleModule

class DecodingStringDeserializer : ValueDeserializer<String>() {

    override fun deserialize(p: JsonParser, ctxt: DeserializationContext): String {
        if (p.currentToken() == JsonToken.VALUE_STRING) {
            return DecodingUtility.decodeEscapedCharacters(p.text)
        }
        throw UrboException("Unsupported token for string deserialization: ${p.currentToken()}")
    }

    companion object {
        fun createModule(): SimpleModule {
            val module = SimpleModule()
            module.addDeserializer(String::class.java, DecodingStringDeserializer())
            return module
        }
    }
}
