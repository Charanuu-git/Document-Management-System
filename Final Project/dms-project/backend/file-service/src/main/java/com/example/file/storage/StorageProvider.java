
package com.example.file.storage;

import java.io.InputStream;

public interface StorageProvider {
    void init() throws Exception;
    void appendChunk(String fileId, int chunkNumber, byte[] bytes) throws Exception;
    InputStream readChunk(String fileId, long start, long length) throws Exception;
    long getFileSize(String fileId) throws Exception;
    void finalizeUpload(String fileId) throws Exception;
}
