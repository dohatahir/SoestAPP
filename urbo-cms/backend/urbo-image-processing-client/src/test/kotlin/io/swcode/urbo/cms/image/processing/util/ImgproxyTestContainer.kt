package io.swcode.urbo.cms.image.processing.util

import org.junit.jupiter.api.extension.BeforeAllCallback
import org.junit.jupiter.api.extension.ExtendWith
import org.junit.jupiter.api.extension.ExtensionContext
import org.testcontainers.containers.GenericContainer
import org.testcontainers.utility.DockerImageName
import kotlin.annotation.AnnotationRetention.RUNTIME
import kotlin.annotation.AnnotationTarget.CLASS

private const val KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
private const val SALT = "abcdef0123456789abcdef0123456789"

object ImgproxyTestContainer {
    private const val HTTP_PORT = 8080
    private val IMAGE = DockerImageName.parse("darthsim/imgproxy:v3.20.0")

    val container = GenericContainer(IMAGE).apply {
        addExposedPort(HTTP_PORT)
        withEnv("IMGPROXY_LOCAL_FILESYSTEM_ROOT", "/")
        withEnv("IMGPROXY_INSECURE", "false")
        withEnv("IMGPROXY_KEY", KEY)
        withEnv("IMGPROXY_SALT", SALT)
        withEnv("IMGPROXY_ENABLE_DEBUG_HEADERS", "true")
        withExtraHost("host.docker.internal", "host-gateway")
        start()
    }

    fun getUrl() = "http://${container.host}:${container.getMappedPort(HTTP_PORT)}"
}

@Retention(RUNTIME)
@Target(CLASS)
@ExtendWith(ImgproxyExtension::class)
annotation class WithImgProxyContainer

class ImgproxyExtension : BeforeAllCallback {
    override fun beforeAll(context: ExtensionContext) {
        System.setProperty("imgproxy.url", ImgproxyTestContainer.getUrl())
        System.setProperty("imgproxy.key", KEY)
        System.setProperty("imgproxy.salt", SALT)
    }
}