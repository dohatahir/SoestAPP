package io.swcode.urbo.cms.queue.deadletter

import io.swcode.urbo.cms.queue.deadletter.model.DeadLetterQueueService
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.ResponseEntity
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.util.*

@RestController
@RequestMapping("/v1")
@PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.queue.deadletter.QueuePermission).QUEUE_MANAGE)")
open class DeadLetterQueueController {
    @Autowired
    private var _deadLetterQueueService: DeadLetterQueueService? = null

    protected open fun getDeadLetterQueueService(): DeadLetterQueueService =
        _deadLetterQueueService ?: throw IllegalStateException("deadLetterQueueService not initialized")

    @GetMapping("/dead-letter-tasks")
    open fun getAllDeadLetterTasks(): ResponseEntity<List<DeadLetterTaskDto>> {
        return ResponseEntity.ok(getDeadLetterQueueService().getAllDeadLetterTasks().map {
            DeadLetterTaskDto.fromDomain(it)
        })
    }

    @GetMapping("/dead-letter-tasks/{taskId}")
    open fun getTask(@PathVariable taskId: UUID): ResponseEntity<DeadLetterTaskDto> {
        getDeadLetterQueueService().getDeadLetterTask(taskId).also {
            return ResponseEntity.ok(DeadLetterTaskDto.fromDomain(it))
        }
    }

    @DeleteMapping("/dead-letter-tasks/{taskId}")
    open fun deleteTask(@PathVariable taskId: UUID): ResponseEntity<Unit> {
        getDeadLetterQueueService().deleteDeadLetterTask(taskId).also {
            return ResponseEntity.ok().build()
        }
    }

    @PostMapping("/dead-letter-task-queue/{taskId}")
    open fun requeueTask(@PathVariable taskId: UUID): ResponseEntity<DeadLetterTaskDto> {
        getDeadLetterQueueService().requeueTask(taskId).let {
            return ResponseEntity.ok(DeadLetterTaskDto.fromDomain(it))
        }
    }
}