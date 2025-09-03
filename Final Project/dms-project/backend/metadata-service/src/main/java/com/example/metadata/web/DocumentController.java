
package com.example.metadata.web;

import com.example.metadata.model.Document;
import com.example.metadata.repo.DocumentRepository;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Optional;

@RestController
@RequestMapping("/api/metadata/documents")
public class DocumentController {

    @Autowired
    private DocumentRepository repository;

    @Operation(summary = "Create metadata")
    @PostMapping
    public ResponseEntity<Document> create(@Valid @RequestBody Document doc) {
        Document saved = repository.save(doc);
        return ResponseEntity.created(URI.create("/api/metadata/documents/" + saved.getId())).body(saved);
    }

    @Operation(summary = "Get document by ID")
    @GetMapping("/{id}")
    public ResponseEntity<Document> get(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "List/Search documents")
    @GetMapping
    public Page<Document> list(@RequestParam(value = "q", required = false) String q,
                               @RequestParam(defaultValue = "0") int page,
                               @RequestParam(defaultValue = "10") int size) {
        return repository.search(q, PageRequest.of(page, size));
    }

    @Operation(summary = "Update document")
    @PutMapping("/{id}")
    public ResponseEntity<Document> update(@PathVariable Long id, @Valid @RequestBody Document doc) {
        Optional<Document> existing = repository.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();
        Document e = existing.get();
        e.setTitle(doc.getTitle());
        e.setDescription(doc.getDescription());
        e.setFileName(doc.getFileName());
        e.setFileSize(doc.getFileSize());
        e.setUploadedBy(doc.getUploadedBy());
        return ResponseEntity.ok(repository.save(e));
    }

    @Operation(summary = "Delete document")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
