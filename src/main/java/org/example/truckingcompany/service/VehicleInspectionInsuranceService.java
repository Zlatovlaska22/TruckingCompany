package org.example.truckingcompany.service;

import org.example.truckingcompany.model.VehicleInspectionInsurance;

import java.util.List;

public interface VehicleInspectionInsuranceService {

    List<VehicleInspectionInsurance> getAll();

    // НОВЫЙ МЕТОД: Получить данные по конкретному транспорту
    List<VehicleInspectionInsurance> getByTransportId(Long transportId);

    // НОВЫЙ МЕТОД: Получить последнюю запись по транспорту
    VehicleInspectionInsurance getLatestByTransportId(Long transportId);

    // НОВЫЙ МЕТОД: Получить или создать новую запись
    VehicleInspectionInsurance getOrCreateByTransportId(Long transportId);

    VehicleInspectionInsurance getById(Long id);
    VehicleInspectionInsurance save(VehicleInspectionInsurance entity);
    VehicleInspectionInsurance update(Long id, VehicleInspectionInsurance entity);
    void delete(Long id);
}