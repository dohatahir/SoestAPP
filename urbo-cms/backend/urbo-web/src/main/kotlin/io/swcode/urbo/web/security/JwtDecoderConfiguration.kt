package io.swcode.urbo.web.security

import com.nimbusds.jose.jwk.JWKSet
import com.nimbusds.jose.jwk.source.ImmutableJWKSet
import com.nimbusds.jose.jwk.source.JWKSource
import com.nimbusds.jose.proc.SecurityContext
import io.swcode.urbo.common.logging.createLogger
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Primary
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtException
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder
import java.net.URL
import java.net.ConnectException
import java.net.SocketTimeoutException
import java.net.UnknownHostException

@Configuration
open class JwtDecoderConfiguration {

    @Value("\${app.keycloak.issuer-uri:http://localhost:8090/realms/swcode}")
    private lateinit var expectedIssuer: String

    @Value("\${app.keycloak.jwks-uri:http://keycloak:8080/realms/swcode/.well-known/jwks.json}")
    private lateinit var jwkSetUri: String

    @Bean
    @Primary
    open fun jwtDecoder(): JwtDecoder {
        // Lazy initialization - only load JWKS when first JWT is decoded
        // This allows the application to start even if Keycloak isn't ready yet
        var decoder: NimbusJwtDecoder? = null
        val lock = Any()
        
        fun getDecoder(): NimbusJwtDecoder {
            if (decoder == null) {
                synchronized(lock) {
                    if (decoder == null) {
                        log.info("Loading JWKS from $jwkSetUri")
                        val jwkSet = try {
                            JWKSet.load(URL(jwkSetUri))
                        } catch (e: ConnectException) {
                            log.error("Failed to connect to Keycloak JWKS endpoint at $jwkSetUri. " +
                                    "Make sure Keycloak is running and accessible.", e)
                            throw JwtException("Keycloak JWKS endpoint not accessible: ${e.message}", e)
                        } catch (e: SocketTimeoutException) {
                            log.error("Timeout connecting to Keycloak JWKS endpoint at $jwkSetUri", e)
                            throw JwtException("Keycloak JWKS endpoint timeout: ${e.message}", e)
                        } catch (e: UnknownHostException) {
                            log.error("Unknown host for Keycloak JWKS endpoint: $jwkSetUri", e)
                            throw JwtException("Keycloak host not found: ${e.message}", e)
                        } catch (e: Exception) {
                            log.error("Unexpected error loading JWKS from $jwkSetUri", e)
                            throw JwtException("Failed to load JWKS: ${e.message}", e)
                        }
                        
                        val jwkSource: JWKSource<SecurityContext> = ImmutableJWKSet(jwkSet)
                        decoder = NimbusJwtDecoder.withJwkSource(jwkSource).build()
                        log.info("JWKS loaded successfully")
                    }
                }
            }
            return decoder!!
        }
        
        // Wrap decoder to validate issuer from token (not from JWKS discovery)
        // and handle decoding errors gracefully
        return object : JwtDecoder {
            override fun decode(token: String): org.springframework.security.oauth2.jwt.Jwt {
                return try {
                    val jwt = getDecoder().decode(token)
                    // Validate issuer matches expected (from token)
                    val tokenIssuer = jwt.issuer.toString()
                    if (!tokenIssuer.equals(expectedIssuer, ignoreCase = true)) {
                        throw JwtException(
                            "Invalid issuer: expected $expectedIssuer but got $tokenIssuer"
                        )
                    }
                    jwt
                } catch (e: JwtException) {
                    log.debug("JWT decoding failed: ${e.message}")
                    throw e
                } catch (e: Exception) {
                    log.error("Unexpected error during JWT decoding", e)
                    throw JwtException("JWT decoding failed: ${e.message}", e)
                }
            }
        }
    }

    companion object {
        private val log = createLogger()
    }
}

