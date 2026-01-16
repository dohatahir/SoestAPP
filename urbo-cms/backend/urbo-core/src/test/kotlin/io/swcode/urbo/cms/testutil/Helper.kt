package io.swcode.urbo.cms.testutil

import org.springframework.data.domain.AbstractAggregateRoot
import java.lang.reflect.Method

fun AbstractAggregateRoot<*>.getDomainEvents(): Collection<Any> {
    val method: Method = AbstractAggregateRoot::class.java.getDeclaredMethod("domainEvents")
    method.isAccessible = true
    return method.invoke(this) as Collection<Any>
}