package de.hypertegrity.orion.client

import de.hypertegrity.orion.dto.CitizenServiceOrionDto
import de.hypertegrity.orion.feign.config.OrionFeignConfig
import de.hypertegrity.orion.util.fetchAllPaginatedData
import org.springframework.beans.factory.annotation.Value
import org.springframework.cloud.openfeign.FeignClient
import org.springframework.http.ResponseEntity
import org.springframework.stereotype.Component
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestParam

@FeignClient(
    name = "citizenServices",
    url = "\${orion.api.citizen-service.url}",
    configuration = [OrionFeignConfig::class]
)
fun interface CitizenServiceApi {
    @GetMapping
    fun getCitizenServices(
        @RequestHeader("Fiware-Service") fiwareService: String,
        @RequestHeader("Fiware-ServicePath") fiwareServicePath: String,
        @RequestParam("limit") limit: Int,
        @RequestParam("offset") offset: Int,
        @RequestParam("options") options: String,
    ): ResponseEntity<List<CitizenServiceOrionDto>>
}

@Component
class CitizenServiceClient(
    private val citizenServiceApi: CitizenServiceApi,
    @param:Value("\${orion.fiware.service.path.citizenServices}") private val fiwareServicePath: String,
    @param:Value("\${orion.fiware.service}") private val fiwareService: String,
    @param:Value("\${orion.fetch.limit}") private val fetchLimit: Int
) {
    fun getAllCitizenServices(): List<CitizenServiceOrionDto> {
        return fetchAllPaginatedData(
            fetchData = { offset ->
                citizenServiceApi.getCitizenServices(
                    fiwareService,
                    fiwareServicePath,
                    fetchLimit,
                    offset = offset,
                    options = "count"
                )
            },
            fetchLimit = fetchLimit
        )
    }
}
