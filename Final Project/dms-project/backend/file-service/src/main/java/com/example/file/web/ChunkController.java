
package com.example.file.web;

import com.example.file.storage.StorageProvider;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Map;

@RestController
@RequestMapping("/api/file")
public class ChunkController {

    @Autowired
    private StorageProvider storage;

    @Value("${app.file.chunk-size-bytes:1048576}")
    private long chunkSize;

    @PostConstruct
    public void init() {
        try { storage.init(); } catch (Exception ignored) {}
    }

    @Operation(summary = "Upload a file chunk")
    @PostMapping(value = "/upload-chunk", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String,Object>> uploadChunk(
            @RequestParam("fileId") String fileId,
            @RequestParam("chunkNumber") int chunkNumber,
            @RequestParam("chunk") MultipartFile chunk
    ) throws Exception {
        if (!StringUtils.hasText(fileId)) return ResponseEntity.badRequest().body(Map.of("error","fileId required"));
        storage.appendChunk(fileId, chunkNumber, chunk.getBytes());
        return ResponseEntity.ok(Map.of("status","OK","fileId",fileId,"chunkNumber",chunkNumber));
    }

    @Operation(summary = "Finalize upload")
    @PostMapping("/finalize-upload")
    public ResponseEntity<Map<String,Object>> finalizeUpload(@RequestParam("fileId") String fileId) throws Exception {
        storage.finalizeUpload(fileId);
        long size = storage.getFileSize(fileId);
        return ResponseEntity.ok(Map.of("status","FINALIZED","fileId",fileId,"size",size));
    }

    @Operation(summary = "Download file by chunk number")
    @GetMapping("/download-chunk/{fileId}/{chunkNumber}")
    public ResponseEntity<byte[]> downloadChunk(@PathVariable String fileId, @PathVariable int chunkNumber) throws Exception {
        long start = (long) chunkNumber * chunkSize;
        long fileSize = storage.getFileSize(fileId);
        long remaining = Math.max(0, fileSize - start);
        long len = Math.min(chunkSize, remaining);
        if (len <= 0) return ResponseEntity.noContent().build();

        try (InputStream is = storage.readChunk(fileId, start, len)) {
            byte[] bytes = is.readAllBytes();
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_LENGTH, String.valueOf(bytes.length))
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(bytes);
        }
    }
}
