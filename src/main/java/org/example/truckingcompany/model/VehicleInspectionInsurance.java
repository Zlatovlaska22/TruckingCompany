package org.example.truckingcompany.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "vehicle_inspection_insurance")
public class VehicleInspectionInsurance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transport_id", nullable = false)
    private Long transportId;

    @Column(name = "inspection_start_date", nullable = false)
    private LocalDate inspectionStartDate;

    @Column(name = "inspection_end_date", nullable = false)
    private LocalDate inspectionEndDate;

    @Column(name = "insurance_start_date", nullable = false)
    private LocalDate insuranceStartDate;

    @Column(name = "insurance_end_date", nullable = false)
    private LocalDate insuranceEndDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
