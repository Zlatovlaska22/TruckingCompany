package org.example.truckingcompany.repository;

import org.example.truckingcompany.model.VehicleInspectionInsurance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleInspectionInsuranceRepository
        extends JpaRepository<VehicleInspectionInsurance, Long> {

    List<VehicleInspectionInsurance> findByTransportId(Long transportId);

    // НОВЫЙ МЕТОД: Найти последний запись для транспорта
    Optional<VehicleInspectionInsurance> findFirstByTransportIdOrderByCreatedAtDesc(Long transportId);

    // НОВЫЙ МЕТОД: Найти все активные (еще не истекшие) записи
    List<VehicleInspectionInsurance> findByTransportIdAndInspectionEndDateAfterOrInsuranceEndDateAfter(
            Long transportId,
            java.time.LocalDate inspectionDate,
            java.time.LocalDate insuranceDate
    );
}