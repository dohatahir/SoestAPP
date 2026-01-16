package io.swcode.urbo.stele.application

import io.swcode.urbo.permission.adapter.Permission

enum class StelePermission : Permission {
    STELE_CONFIGURATION_WRITE,
    STELE_WRITE,
    CONTACT_WRITE;

    override val value: String
        get() = name
}
