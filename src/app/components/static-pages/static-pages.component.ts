import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="static-page py-5">
      <div class="container">
        <h1 class="display-4 fw-bold mb-4 text-primary" *ngIf="!isSection">About Realtors Portal</h1>
        <div class="row g-5">
          <div class="col-lg-6">
            <p class="lead">We are a premier real estate platform dedicated to connecting buyers, sellers, and agents across the nation.</p>
            <p>Our mission is to simplify the property search and listing process through innovative technology and exceptional user experience. Whether you're looking for your first home or a commercial investment, we provide the tools you need.</p>
            <div class="mt-4">
              <h4 class="fw-bold">Our Core Values</h4>
              <ul class="list-unstyled mt-3">
                <li class="mb-2"><i class="bi bi-check-circle-fill text-primary me-2"></i> Transparency in Transactions</li>
                <li class="mb-2"><i class="bi bi-check-circle-fill text-primary me-2"></i> Accessibility for Everyone</li>
                <li class="mb-2"><i class="bi bi-check-circle-fill text-primary me-2"></i> Integrity & Trust</li>
              </ul>
            </div>
          </div>
          <div class="col-lg-6">
            <img src="https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800" class="img-fluid rounded-4 shadow-lg" alt="About Us">
          </div>
        </div>
      </div>
    </div>
  `
})
export class AboutUsComponent {
  @Input() isSection: boolean = false;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="static-page py-5" [ngClass]="{'bg-light': !isSection}">
      <div class="container">
        <h1 class="text-center fw-bold mb-5" *ngIf="!isSection">Frequently Asked Questions</h1>
        <h2 class="section-title text-center mb-5" *ngIf="isSection">Common Questions</h2>
        <div class="accordion row justify-content-center">
          <div class="col-md-8">
            <div class="accordion-item mb-3 border-0 shadow-sm rounded-4 overflow-hidden" *ngFor="let faq of faqs; let i = index">
              <h2 class="accordion-header">
                <button class="accordion-button fw-bold" type="button" [ngClass]="{'collapsed': openIndex !== i}" (click)="toggle(i)">
                  {{ faq.q }}
                </button>
              </h2>
              <div class="accordion-collapse collapse" [ngClass]="{'show': openIndex === i}">
                <div class="accordion-body">
                  {{ faq.a }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FaqComponent {
  @Input() isSection: boolean = false;
  openIndex: number = 0;

  faqs = [
    {
      q: 'How do I list my property?',
      a: 'Simple! Register as a Seller or Agent, go to your dashboard, and click "Create Listing". It takes just a few minutes.'
    },
    {
      q: 'Is it free to use?',
      a: 'Browsing property is 100% free. For listing, we offer both free and premium subscription plans tailored to your needs.'
    },
    {
      q: 'How can I contact an agent?',
      a: 'On every property detail page, you\'ll find a "Contact Agent" button and form that sends your message directly to them.'
    }
  ];

  toggle(index: number) {
    this.openIndex = this.openIndex === index ? -1 : index;
  }
}

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="static-page py-5">
      <div class="container">
        <h1 class="fw-bold mb-5">Latest Real Estate News</h1>
        <div class="row g-4">
          <div class="col-md-4" *ngFor="let i of [1,2,3]">
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
              <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80" class="card-img-top" alt="News">
              <div class="card-body p-4">
                <span class="badge bg-primary mb-2">Market Trends</span>
                <h5 class="fw-bold">Real Estate Market Update Q1 2026</h5>
                <p class="text-muted small">Stay informed with the latest trends in the housing market and how interest rates affect your purchase.</p>
                <button class="btn btn-link link-primary p-0 fw-bold text-decoration-none">Read More <i class="bi bi-arrow-right"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NewsComponent { }

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="services-section py-5 bg-light">
      <div class="container text-center mb-5">
        <h2 class="section-title">Our Premium Services</h2>
        <p class="text-muted mx-auto" style="max-width: 600px;">We Provide everything you need to buy, sell or rent property with complete peace of mind.</p>
      </div>
      <div class="container">
        <div class="row g-4">
          <div class="col-md-4" *ngFor="let s of services">
            <div class="service-card p-5 bg-white rounded-4 shadow-sm h-100 text-center border-0">
              <div class="service-icon mb-4 mx-auto">
                <i [class]="'bi ' + s.icon"></i>
              </div>
              <h4 class="fw-bold mb-3">{{ s.title }}</h4>
              <p class="text-muted mb-0">{{ s.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    `,
  styles: [`
        .service-icon {
            width: 70px;
            height: 70px;
            background: rgba(102, 126, 234, 0.1);
            color: #667eea;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 20px;
            font-size: 2rem;
            transition: all 0.3s ease;
        }
        .service-card {
            transition: all 0.3s ease;
        }
        .service-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0,0,0,0.1) !important;
        }
        .service-card:hover .service-icon {
            background: #667eea;
            color: white;
            transform: rotateY(180deg);
        }
    `]
})
export class ServicesComponent {
  services = [
    { icon: 'bi-house-check', title: 'Property Selling', desc: 'Get the best market value for your property with our expert marketing tools.' },
    { icon: 'bi-search-heart', title: 'Property Buying', desc: 'Find your dream home from our curated list of exclusive premium properties.' },
    { icon: 'bi-shield-check', title: 'Legal Assistance', desc: 'Complete documentation and legal support to ensure safe and secure transactions.' }
  ];
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="testimonials-section py-5">
      <div class="container text-center mb-5">
        <h2 class="section-title">What Our Clients Say</h2>
        <p class="text-muted">Real stories from people who found their perfect sanctuary with us.</p>
      </div>
      <div class="container">
        <div class="row g-4">
          <div class="col-md-4" *ngFor="let t of testimonials">
            <div class="testimonial-card p-4 bg-white rounded-4 shadow-sm h-100 border">
              <div class="mb-3 text-warning">
                <i class="bi bi-star-fill me-1" *ngFor="let s of [1,2,3,4,5]"></i>
              </div>
              <p class="fst-italic text-muted mb-4">"{{ t.text }}"</p>
              <div class="d-flex align-items-center">
                <div class="avatar me-3">
                  <img [src]="t.avatar" class="rounded-circle" [alt]="t.name" width="50" height="50">
                </div>
                <div class="text-start">
                  <h6 class="fw-bold mb-0">{{ t.name }}</h6>
                  <small class="text-primary">{{ t.role }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    `,
  styles: [`
        .testimonial-card {
            transition: all 0.3s ease;
        }
        .testimonial-card:hover {
            border-color: #667eea !important;
            box-shadow: 0 10px 30px rgba(102, 126, 234, 0.1) !important;
        }
    `]
})
export class TestimonialsComponent {
  testimonials = [
    {
      name: 'Ahmed Khan',
      role: 'Property Buyer',
      text: 'My experience has been absolutely fantastic. The system is so easy to use that I found my dream property within days.',
      avatar: 'https://i.pravatar.cc/150?u=ahmed'
    },
    {
      name: 'Sara Williams',
      role: 'Real Estate Agent',
      text: 'Being an agent, this portal has given me incredible leads. The inbox system is synchronized and very efficient.',
      avatar: 'https://i.pravatar.cc/150?u=sara'
    },
    {
      name: 'Bilal Malik',
      role: 'Private Seller',
      text: 'I listed my shops here and finalized deals within a week. Highly recommended platform!',
      avatar: 'https://i.pravatar.cc/150?u=bilal'
    }
  ];
}
