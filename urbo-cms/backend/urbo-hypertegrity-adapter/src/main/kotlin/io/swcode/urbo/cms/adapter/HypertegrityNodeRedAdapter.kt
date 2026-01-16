package io.swcode.urbo.cms.adapter

import de.hypertegrity.orion.client.NodeRedClient
import io.swcode.urbo.cms.application.status.NodeRedAdapter
import io.swcode.urbo.cms.application.status.NodeRedStatus
import org.springframework.stereotype.Component

@Component
class HypertegrityNodeRedAdapter(
    private val nodeRedClient: NodeRedClient
) : NodeRedAdapter {
    override fun getNodeRedStatus(): NodeRedStatus {
        val isUp = nodeRedClient.checkStatus()
        return if (isUp) {
            NodeRedStatus.UP
        } else {
            NodeRedStatus.DOWN
        }
    }
}