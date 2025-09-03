
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';

@Component({
  standalone: true,
  selector: 'app-list',
  template: `
  <div class="card">
    <h3>Documents</h3>
    <input placeholder="Search..." [(ngModel)]="q" (input)="load()" />
    <div *ngFor="let d of docs" class="card">
      <b>{{d.title}}</b> — {{d.description || ''}} <br>
      <small>by {{d.uploadedBy || 'unknown'}} • {{d.fileName}} ({{d.fileSize || 0}} bytes)</small><br>
      <a [routerLink]="['/detail', d.id]">View</a> |
      <a [routerLink]="['/edit', d.id]">Edit</a> |
      <a href="#" (click)="remove(d.id)">Delete</a>
    </div>
  </div>
  `,
  imports: [CommonModule, RouterModule, FormsModule]
})
export class ListComponent implements OnInit {
  docs:any[]=[]; q='';
  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }
  load() { this.api.listDocuments(this.q).subscribe(r => this.docs = r.content || r); }
  remove(id:number){ if(confirm('Delete?')) this.api.deleteDocument(id).subscribe(()=>this.load()); }
}
