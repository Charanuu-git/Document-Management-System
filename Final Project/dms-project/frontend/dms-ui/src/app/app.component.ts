
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <h2>DMS</h2>
    <nav style="margin-bottom: 12px;">
      <a href="/">List</a> |
      <a href="/upload">Upload</a>
    </nav>
    <router-outlet></router-outlet>
  `,
  imports: [RouterOutlet]
})
export class AppComponent {}
