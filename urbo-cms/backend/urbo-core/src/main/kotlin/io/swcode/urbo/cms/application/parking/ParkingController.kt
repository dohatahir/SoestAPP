package io.swcode.urbo.cms.application.parking

import io.swcode.urbo.cms.application.parking.request.UpdateParkingAreaOpeningTimesRequest
import io.swcode.urbo.cms.application.parking.request.UpdateParkingAreaSpecialOpeningTimesRequest
import io.swcode.urbo.cms.application.parking.response.ParkingAreaResponseDto
import io.swcode.urbo.cms.domain.model.parking.ParkingOpeningHours
import io.swcode.urbo.cms.domain.model.parking.ParkingService
import jakarta.validation.Valid
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.http.ResponseEntity
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.web.bind.annotation.*
import java.time.LocalDate
import java.util.*

@RestController
@RequestMapping("/v1/parkingAreas")
open class ParkingController {
    @Autowired
    private var _parkingService: ParkingService? = null
    
    protected open fun getParkingService(): ParkingService = _parkingService ?: throw IllegalStateException("parkingService not initialized")
    @GetMapping
    open fun getAllParkingAreas(pageable: Pageable): Page<ParkingAreaResponseDto> {
        return getParkingService().getAllParkingAreas(pageable)
    }

    @GetMapping("/{id}")
    open fun getParkingArea(
        @PathVariable id: UUID,
        @RequestParam(required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        fromDateSpecialOpeningTimes: LocalDate?
    ): ResponseEntity<ParkingAreaResponseDto> {
        val parkingArea = getParkingService().getParkingArea(id, fromDateSpecialOpeningTimes)
        return ResponseEntity.ok(parkingArea)
    }

    @PutMapping("/{id}/opening-times")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).PARKING_AREA_WRITE)")
    open fun updateOpeningTimes(
        @PathVariable id: UUID,
        @RequestBody @Valid request: UpdateParkingAreaOpeningTimesRequest
    ): ResponseEntity<ParkingAreaResponseDto> {
        val openingTimes = request.openingTimes.mapValues { (_, dto) ->
            ParkingOpeningHours(from = dto.from, to = dto.to)
        }
        return ResponseEntity.ok(getParkingService().updateOpeningTimes(id, openingTimes))
    }

    @PutMapping("/{id}/special-opening-times")
    @PreAuthorize("hasAuthority(T(io.swcode.urbo.cms.application.CorePermission).PARKING_AREA_WRITE)")
    open fun updateSpecialOpeningTimes(
        @PathVariable id: UUID,
        @RequestBody @Valid request: UpdateParkingAreaSpecialOpeningTimesRequest
    ): ResponseEntity<ParkingAreaResponseDto> {
        val updated = getParkingService().updateSpecialOpeningTimes(id, request.specialOpeningTimes)
        return ResponseEntity.ok(updated)
    }
}
