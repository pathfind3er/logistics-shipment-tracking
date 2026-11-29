package com.logistics.tracking.repository;

import com.logistics.tracking.entity.Hub;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HubRepository extends JpaRepository<Hub, Long> {
    boolean existsByHubCodeIgnoreCase(String hubCode);
    boolean existsByHubCodeIgnoreCaseAndHubIdNot(String hubCode, Long hubId);

    @Query("""
        SELECT h FROM Hub h
        WHERE (:search IS NULL OR :search = ''
            OR LOWER(h.hubCode) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(h.hubName) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(h.city) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY h.hubId DESC
        """)
    List<Hub> searchHubs(@Param("search") String search);
}
