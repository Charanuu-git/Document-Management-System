
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from './api.service';
import { saveAs } from 'file-saver';

@Component({
  standalone: true,
  selector: 'app-detail',
  template: `
  <div class="card" *ngIf="doc">
    <h3>{{doc.title}}</h3>
    <p>{{doc.description}}</p>
    <p><small>By {{doc.uploadedBy}} — {{doc.fileName}} ({{doc.fileSize}} bytes)</small></p>
    <button (click)="download()">Download (chunked)</button>
  </div>
  `,
  imports: [CommonModule]
})
export class DetailComponent implements OnInit {
  doc:any;
  constructor(private route: ActivatedRoute, private api: ApiService) {}
  ngOnInit(){ const id = Number(this.route.snapshot.paramMap.get('id')); this.api.getDocument(id).subscribe(d=> this.doc=d); }

  async download(){
    if(!this.doc?.fileName) return;
    const fileId = this.doc.fileName; // we stored fileId in fileName for demo
    const chunkSize = 1024*1024;
    const chunks: Blob[] = [];
    let i=0;
    while(true){
      const blob = await this.api.downloadChunk(fileId, i).toPromise().catch(()=>null as any);
      if(!blob || (blob as Blob).size === 0) break;
      chunks.push(blob as Blob);
      if((blob as Blob).size < chunkSize) break;
      i++;
      if(i>10000) break;
    }
    const file = new Blob(chunks, { type: 'application/octet-stream' });
    saveAs(file, this.doc.fileName || 'download.bin');
  }
}
