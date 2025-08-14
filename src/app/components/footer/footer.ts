import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  Auth = inject(Auth);

  isAdmin(): boolean {
    return this.Auth.isLoggedIn() && this.Auth.getUserDetail()?.roles.includes('admin');
  }
}