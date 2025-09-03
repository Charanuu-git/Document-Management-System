
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Routes } from '@angular/router';
import { AppComponent } from './app/app.component';
import { ListComponent } from './app/list.component';
import { UploadComponent } from './app/upload.component';
import { DetailComponent } from './app/detail.component';
import { EditComponent } from './app/edit.component';

const routes: Routes = [
  { path: '', component: ListComponent },
  { path: 'upload', component: UploadComponent },
  { path: 'detail/:id', component: DetailComponent },
  { path: 'edit/:id', component: EditComponent },
];

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    provideRouter(routes)
  ]
}).catch(err => console.error(err));
