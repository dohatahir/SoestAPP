package de.hypertegrity.orion.client

import de.hypertegrity.orion.dto.OffStreetParkingOrionDto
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
    name = "parking",
    url = "\${orion.api.url}",
    configuration = [OrionFeignConfig::class]
)
fun interface OffStreetParkingApi {
    @GetMapping
    fun getParkingAreas(
        @RequestHeader("Fiware-Service") fiwareService: String,
        @RequestHeader("Fiware-ServicePath") fiwareServicePath: String,
        @RequestParam("limit") limit: Int,
        @RequestParam("offset") offset: Int,
        @RequestParam("options") options: String,
    ): ResponseEntity<List<OffStreetParkingOrionDto>>
}

@Component
class OffStreetParkingClient(
    private val parkingApi: OffStreetParkingApi,
    @param:Value("\${orion.fiware.service.path.parking}") private val fiwareServicePath: String,
    @param:Value("\${orion.fiware.service}") private val fiwareService: String,
    @param:Value("\${orion.fetch.limit}") private val fetchLimit: Int
) {
    fun getAllParkingAreas(): List<OffStreetParkingOrionDto> {
        return fetchAllPaginatedData(
            fetchData = { offset ->
                parkingApi.getParkingAreas(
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
