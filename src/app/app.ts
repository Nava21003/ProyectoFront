import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { Navbar } from './components/navbar/navbar';
import { Home } from "./pages/home/home";
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Footer } from './components/footer/footer';
import { Auth } from './services/auth';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatButtonModule, Navbar, Home, Footer, FontAwesomeModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'client';
}
