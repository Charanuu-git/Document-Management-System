
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from './api.service';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-upload',
  template: `
  <div class="card">
    <h3>Upload Document (chunked)</h3>
    <form (ngSubmit)="submit()">
      <input [(ngModel)]="title" name="title" placeholder="Title" required/><br>
      <input [(ngModel)]="uploadedBy" name="uploadedBy" placeholder="Uploaded By"/><br>
      <textarea [(ngModel)]="description" name="description" placeholder="Description"></textarea><br>
      <input type="file" (change)="onFile($event)"/>
      <div *ngIf="file">
        <p>File: {{file.name}} ({{file.size}} bytes)</p>
        <progress [value]="progress" max="100" style="width:100%"></progress>
      </div>
      <button type="submit">Upload</button>
    </form>
  </div>
  `,
  imports: [CommonModule, FormsModule]
})
export class UploadComponent {
  title=''; description=''; uploadedBy='';
  file?: File; progress=0;

  constructor(private api: ApiService) {}

  onFile(e:any){ this.file = e.target.files?.[0]; }

  async submit(){
    if(!this.file) return;
    const chunkSize = 1024*1024; // 1MB
    const totalChunks = Math.ceil(this.file.size / chunkSize);
    const fileId = (Date.now() + '-' + this.file.name).replace(/[^a-zA-Z0-9._-]/g,'_');

    for(let i=0;i<totalChunks;i++){
      const start = i*chunkSize;
      const end = Math.min(this.file.size, start+chunkSize);
      const chunk = this.file.slice(start,end);
      await new Promise<void>((resolve,reject)=>{
        this.api.uploadChunk(fileId, i, chunk).subscribe({
          next: _ => {},
          error: err => reject(err),
          complete: () => { this.progress = Math.round(((i+1)/totalChunks)*100); resolve(); }
        });
      });
    }
    await new Promise<void>((resolve,reject)=>{
      this.api.finalizeUpload(fileId).subscribe({ next: _ => resolve(), error: reject });
    });

    const meta = { title: this.title, description: this.description, uploadedBy: this.uploadedBy, fileName: fileId, fileSize: this.file.size };
    this.api.createDocument(meta).subscribe(()=> alert('Uploaded!'));
  }
}
