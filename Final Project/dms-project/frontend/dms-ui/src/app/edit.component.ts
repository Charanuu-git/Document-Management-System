
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';

@Component({
  standalone: true,
  selector: 'app-edit',
  template: `
  <div class="card" *ngIf="doc">
    <h3>Edit Document</h3>
    <form (ngSubmit)="save()">
      <input [(ngModel)]="doc.title" name="title" required/><br>
      <textarea [(ngModel)]="doc.description" name="description"></textarea><br>
      <input [(ngModel)]="doc.uploadedBy" name="uploadedBy"/><br>
      <button type="submit">Save</button>
    </form>
  </div>
  `,
  imports: [CommonModule, FormsModule]
})
export class EditComponent implements OnInit {
  doc:any;
  constructor(private route: ActivatedRoute, private router: Router, private api: ApiService) {}
  ngOnInit(){ const id = Number(this.route.snapshot.paramMap.get('id')); this.api.getDocument(id).subscribe(d=> this.doc=d); }
  save(){ this.api.updateDocument(this.doc.id, this.doc).subscribe(()=> this.router.navigate(['/'])); }
}
