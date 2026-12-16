package com.shopmini.modules.catalog.repository;

import com.shopmini.modules.catalog.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BrandRepository extends JpaRepository<Brand, Long> {

    List<Brand> findByIsActiveTrueOrderByIdAsc();

    List<Brand> findAllByOrderByIdAsc();

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);
}
