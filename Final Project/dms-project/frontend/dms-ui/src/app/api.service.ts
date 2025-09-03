
import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  base = 'http://localhost:8080'; // Gateway

  constructor(private http: HttpClient) {}

  listDocuments(q: string = '', page=0, size=10) {
    const params = new URLSearchParams({ q, page: String(page), size: String(size) });
    return this.http.get<any>(`${this.base}/api/metadata/documents?${params.toString()}`);
  }

  getDocument(id: number) { return this.http.get<any>(`${this.base}/api/metadata/documents/${id}`); }
  createDocument(doc: any) { return this.http.post<any>(`${this.base}/api/metadata/documents`, doc); }
  updateDocument(id: number, doc: any) { return this.http.put<any>(`${this.base}/api/metadata/documents/${id}`, doc); }
  deleteDocument(id: number) { return this.http.delete<void>(`${this.base}/api/metadata/documents/${id}`); }

  // Chunked upload
  uploadChunk(fileId: string, chunkNumber: number, blob: Blob): Observable<HttpEvent<any>> {
    const form = new FormData();
    form.append('fileId', fileId);
    form.append('chunkNumber', String(chunkNumber));
    form.append('chunk', blob);
    const req = new HttpRequest('POST', `${this.base}/api/file/upload-chunk`, form, { reportProgress: true });
    return this.http.request(req);
  }

  finalizeUpload(fileId: string) { return this.http.post<any>(`${this.base}/api/file/finalize-upload?fileId=${fileId}`, {}); }

  downloadChunk(fileId: string, chunkNumber: number) {
    return this.http.get(`${this.base}/api/file/download-chunk/${fileId}/${chunkNumber}`, { responseType: 'blob' });
  }
}
