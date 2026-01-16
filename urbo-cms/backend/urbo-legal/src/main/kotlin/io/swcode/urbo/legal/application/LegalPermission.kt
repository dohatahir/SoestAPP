package io.swcode.urbo.legal.application

import io.swcode.urbo.permission.adapter.Permission

enum class LegalPermission : Permission {
    LEGAL_PAGE_WRITE;

    override val value: String
        get() = name
}