
package com.example.file.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Component
public class LocalStorageProvider implements StorageProvider {

    private final Path basePath;

    public LocalStorageProvider(@Value("${app.storage.local-base-path}") String basePath) {
        this.basePath = Paths.get(basePath).toAbsolutePath().normalize();
    }

    @Override
    public void init() throws Exception {
        Files.createDirectories(basePath);
    }

    private Path filePath(String fileId) { return basePath.resolve(fileId + ".bin"); }

    @Override
    public void appendChunk(String fileId, int chunkNumber, byte[] bytes) throws Exception {
        init();
        try (FileOutputStream fos = new FileOutputStream(filePath(fileId).toFile(), true)) {
            fos.write(bytes);
        }
    }

    @Override
    public InputStream readChunk(String fileId, long start, long length) throws Exception {
        RandomAccessFile raf = new RandomAccessFile(filePath(fileId).toFile(), "r");
        raf.seek(start);
        byte[] buffer = new byte[(int) length];
        int read = raf.read(buffer);
        if (read < length) {
            byte[] exact = new byte[read];
            System.arraycopy(buffer, 0, exact, 0, read);
            buffer = exact;
        }
        return new ByteArrayInputStream(buffer);
    }

    @Override
    public long getFileSize(String fileId) throws Exception {
        return Files.size(filePath(fileId));
    }

    @Override
    public void finalizeUpload(String fileId) throws Exception {
        // no-op for local
    }
}
