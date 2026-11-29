package com.example.portofolio.model;

import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String namaProject;
    @Column(columnDefinition = "TEXT")
    private String deskripsi;
    @Column(columnDefinition = "TEXT")
    private String teknologi;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL)
    private List<Gambar> gambar;

    public List<Gambar> getPreviewImages() {
        if (gambar == null || gambar.isEmpty()) {
            return List.of();
        }
        return gambar.stream()
                .filter(g -> g != null && g.getGambar() != null && !g.isVideo())
                .toList();
    }

    public String getGambarUrl() {
        List<Gambar> previews = getPreviewImages();
        if (!previews.isEmpty()) {
            return "/uploads/" + previews.get(0).getGambar();
        }
        return "/images/brow.png";
    }
}
