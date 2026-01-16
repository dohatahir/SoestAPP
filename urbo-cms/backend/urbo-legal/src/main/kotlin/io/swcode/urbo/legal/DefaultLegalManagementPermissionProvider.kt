package io.swcode.urbo.legal

import io.swcode.urbo.legal.application.LegalPermission
import io.swcode.urbo.permission.adapter.UserManagementPermissionProvider
import org.springframework.stereotype.Service

@Service
class DefaultLegalManagementPermissionProvider : UserManagementPermissionProvider {
    override val permissions = LegalPermission.entries
}