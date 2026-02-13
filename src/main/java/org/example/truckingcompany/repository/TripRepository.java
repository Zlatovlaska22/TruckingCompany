package org.example.truckingcompany.repository;

import org.example.truckingcompany.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByStatus(String status);

    List<Trip> findByTransportId(Long transportId);

    List<Trip> findByRequestId(Long requestId);

    @Query("SELECT t FROM Trip t WHERE t.transportId IN " +
            "(SELECT tr.id FROM Transport tr WHERE tr.driverId = :driverId)")
    List<Trip> findByDriverId(@Param("driverId") Integer driverId);

    // Или получить рейсы по статусу и водителю
    @Query("SELECT t FROM Trip t WHERE t.status = :status AND t.transportId IN " +
            "(SELECT tr.id FROM Transport tr WHERE tr.driverId = :driverId)")
    List<Trip> findByDriverIdAndStatus(@Param("driverId") Integer driverId,
                                       @Param("status") String status);
}
