import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { filter } from 'rxjs';
import { ChatbotComponent } from './components/shared/chatbot/chatbot.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule, ChatbotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Realtors Portal';
  showNavbar = true;
  showFooter = true;

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.url;
      // Hide navbar/footer on dashboard routes
      const isDashboardRoute = url.includes('/admin/') || url.includes('/agent/') || url.includes('/seller/');
      const isAuthRoute = url.includes('/login') || url.includes('/register');

      this.showNavbar = !isDashboardRoute;
      this.showFooter = !isDashboardRoute && !isAuthRoute;
    });
  }
}

