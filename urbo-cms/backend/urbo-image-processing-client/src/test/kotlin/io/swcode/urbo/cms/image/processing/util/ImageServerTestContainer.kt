package io.swcode.urbo.cms.image.processing.util

import org.testcontainers.containers.GenericContainer
import org.testcontainers.containers.BindMode
import org.testcontainers.containers.wait.strategy.Wait
import org.testcontainers.utility.DockerImageName
import kotlin.annotation.AnnotationRetention.RUNTIME
import kotlin.annotation.AnnotationTarget.CLASS

object ImageServerTestContainer {
    private const val HTTP_PORT = 80
    private val IMAGE = DockerImageName.parse("nginx:alpine")

    val container = GenericContainer(IMAGE).apply {
        addExposedPort(HTTP_PORT)
        withClasspathResourceMapping(
            "images",
            "/usr/share/nginx/html",
            BindMode.READ_ONLY
        )
        withCommand(
            "/bin/sh", "-c",
            """
            echo 'server {
                listen 80;
                server_name localhost;
                location / {
                    root /usr/share/nginx/html;
                    default_type image/jpeg;
                }
            }' > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'
            """
        )
        waitingFor(Wait.forHttp("/200x300.jpg").forStatusCode(200))
        start()
    }

    private fun getHostUrl() = "http://172.17.0.1:${container.getMappedPort(HTTP_PORT)}"

    fun getImageUrl(imageName: String) = "${getHostUrl()}/$imageName"

    fun get200x300ImageUrl() = getImageUrl("200x300.jpg")
}

@Retention(RUNTIME)
@Target(CLASS)
annotation class WithImageServerContainer
