package io.swcode.urbo.cms.queue.deadletter.model

import io.swcode.urbo.cms.queue.command.WrappedAsyncCommandListener
import io.swcode.urbo.cms.queue.transformer.CommandPayloadTransformer
import io.swcode.urbo.command.api.WrappedAsyncCommand
import io.swcode.urbo.common.error.ErrorType
import io.swcode.urbo.common.error.UrboException
import jakarta.transaction.Transactional
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.context.annotation.Lazy
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import java.util.*

@Service
open class DeadLetterQueueService {
    @Autowired
    private var _deadLetterTaskRepository: DeadLetterTaskRepository? = null

    @Autowired
    @Lazy
    private var _wrappedAsyncCommandListener: WrappedAsyncCommandListener? = null

    @Autowired
    private var _commandPayloadTransformer: CommandPayloadTransformer? = null

    protected open fun getDeadLetterTaskRepository(): DeadLetterTaskRepository =
        _deadLetterTaskRepository ?: throw IllegalStateException("deadLetterTaskRepository not initialized")

    protected open fun getWrappedAsyncCommandListener(): WrappedAsyncCommandListener =
        _wrappedAsyncCommandListener ?: throw IllegalStateException("wrappedAsyncCommandListener not initialized")

    protected open fun getCommandPayloadTransformer(): CommandPayloadTransformer =
        _commandPayloadTransformer ?: throw IllegalStateException("commandPayloadTransformer not initialized")

    open fun getDeadLetterTask(taskId: UUID): DeadLetterTask = getDeadLetterTaskRepository().findByIdOrNull(taskId)
        ?: throw UrboException("Task with ID $taskId not found", ErrorType.RESOURCE_NOT_FOUND)

    open fun getAllDeadLetterTasks(): List<DeadLetterTask> = getDeadLetterTaskRepository().findAll()

    open fun deleteDeadLetterTask(taskId: UUID) = getDeadLetterTaskRepository().deleteById(taskId)

    @Transactional
    open fun requeueTask(taskId: UUID): DeadLetterTask = getDeadLetterTaskRepository().findById(taskId)
        .orElseThrow { UrboException("Task not found") }
        .also { deadLetterTask ->
            val command = getCommandPayloadTransformer().toObject(deadLetterTask.payload)
            val wrappedCommand = WrappedAsyncCommand(command!!, commandId = deadLetterTask.commandId)
            getWrappedAsyncCommandListener().submit(wrappedCommand)
            getDeadLetterTaskRepository().delete(deadLetterTask)
        }
}