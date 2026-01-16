package io.swcode.urbo.stele

import io.swcode.urbo.permission.adapter.UserManagementPermissionProvider
import io.swcode.urbo.stele.application.StelePermission
import org.springframework.stereotype.Service

@Service
open class DefaultStelePermissionProvider : UserManagementPermissionProvider {
    override val permissions = StelePermission.entries
}