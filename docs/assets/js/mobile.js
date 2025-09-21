// ===== MOBILE JAVASCRIPT FUNCTIONALITY =====

class MobileUI {
  constructor() {
    this.isTouch = 'ontouchstart' in window;
    this.init();
  }

  init() {
    if (window.innerWidth <= 768) {
      this.setupMobileNav();
      this.setupCarousels();
      this.setupTouchHandlers();
    }
    
    // Listen for resize events
    window.addEventListener('resize', this.handleResize.bind(this));
  }

  handleResize() {
    if (window.innerWidth <= 768) {
      if (!this.mobileInitialized) {
        this.setupMobileNav();
        this.setupCarousels();
        this.setupTouchHandlers();
        this.mobileInitialized = true;
      }
    } else {
      if (this.mobileInitialized) {
        this.destroyMobile();
        this.mobileInitialized = false;
      }
    }
  }

  setupMobileNav() {
    const header = document.querySelector('header');
    if (!header || header.classList.contains('mobile-ready')) return;

    // Find the existing nav element
    const existingNav = header.querySelector('.nav, .wrap.nav');
    if (!existingNav) return;

    // Get the current logo
    const existingLogo = existingNav.querySelector('img');
    const logoSrc = existingLogo ? existingLogo.src : 'assets/img/testghost_alt_nav_logo.png';

    // Hide the existing nav content on mobile
    existingNav.style.display = 'none';

    // Create mobile nav structure and append to header
    const mobileNavHTML = `
      <div class="mobile-nav">
        <a href="index.html" aria-label="TestGhost">
          <img src="${logoSrc}" alt="TestGhost" class="mobile-logo">
        </a>
        <button class="hamburger-btn" aria-label="Toggle menu" aria-expanded="false">
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
        </button>
      </div>
      <div class="mobile-drawer-overlay"></div>
      <nav class="mobile-drawer" aria-label="Mobile navigation">
        <ul class="drawer-nav">
          <li><a href="index.html">Home</a></li>
          <li><a href="cypressoffer.html">Cypress Package</a></li>
          <li><a href="pricing.html">Pricing</a></li>
          <li><a href="examples.html">Examples</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="https://calendly.com/buildghost-dev/30min" target="_blank" rel="noopener" class="drawer-cta">Book Intro Call</a></li>
        </ul>
        <div class="drawer-bottom">
          <p class="drawer-copyright">© ${new Date().getFullYear()} TestGhost</p>
        </div>
      </nav>
    `;

    header.insertAdjacentHTML('beforeend', mobileNavHTML);
    header.classList.add('mobile-ready');

    // Setup event listeners
    this.setupNavEventListeners();
    this.setActiveNavLink();
  }

  setupNavEventListeners() {
    const hamburger = document.querySelector('.hamburger-btn');
    const drawer = document.querySelector('.mobile-drawer');
    const overlay = document.querySelector('.mobile-drawer-overlay');
    const drawerLinks = document.querySelectorAll('.drawer-nav a');

    if (!hamburger || !drawer || !overlay) return;

    // Toggle drawer
    const toggleDrawer = () => {
      const isOpen = drawer.classList.contains('active');
      
      if (isOpen) {
        this.closeDrawer();
      } else {
        this.openDrawer();
      }
    };

    hamburger.addEventListener('click', toggleDrawer);
    overlay.addEventListener('click', () => this.closeDrawer());

    // Close drawer when clicking nav links
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (!link.target || link.target === '_self') {
          setTimeout(() => this.closeDrawer(), 200);
        }
      });
    });

    // Close drawer on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        this.closeDrawer();
      }
    });
  }

  openDrawer() {
    const hamburger = document.querySelector('.hamburger-btn');
    const drawer = document.querySelector('.mobile-drawer');
    const overlay = document.querySelector('.mobile-drawer-overlay');
    
    hamburger.classList.add('active');
    drawer.classList.add('active');
    overlay.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Focus first link for accessibility
    setTimeout(() => {
      const firstLink = drawer.querySelector('.drawer-nav a');
      if (firstLink) firstLink.focus();
    }, 300);
  }

  closeDrawer() {
    const hamburger = document.querySelector('.hamburger-btn');
    const drawer = document.querySelector('.mobile-drawer');
    const overlay = document.querySelector('.mobile-drawer-overlay');
    
    hamburger.classList.remove('active');
    drawer.classList.remove('active');
    overlay.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    
    // Restore body scroll
    document.body.style.overflow = '';
  }

  setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const drawerLinks = document.querySelectorAll('.drawer-nav a');
    
    drawerLinks.forEach(link => {
      const linkPage = link.getAttribute('href');
      if (linkPage === currentPage || 
          (currentPage === '' && linkPage === 'index.html') ||
          (currentPage === '/' && linkPage === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  setupCarousels() {
    // Find sections that should become carousels on mobile
    this.createPricingCarousel();
    this.createExamplesCarousel();
    this.createCypressOffersCarousel();
  }

  createPricingCarousel() {
    const pricingSection = document.querySelector('.plans');
    if (!pricingSection || pricingSection.classList.contains('carousel-converted')) return;

    const plans = Array.from(pricingSection.children);
    if (plans.length < 2) return;

    this.convertToCarousel(pricingSection, plans, 'pricing-carousel');
  }

  createExamplesCarousel() {
    const examplesGrid = document.querySelector('.playground-grid');
    if (!examplesGrid || examplesGrid.classList.contains('carousel-converted')) return;

    const examples = Array.from(examplesGrid.children);
    if (examples.length < 2) return;

    this.convertToCarousel(examplesGrid, examples, 'examples-carousel');
  }

  createCypressOffersCarousel() {
    const offersSection = document.querySelector('.grid-3');
    if (!offersSection || offersSection.classList.contains('carousel-converted')) return;

    const offers = Array.from(offersSection.children);
    if (offers.length >= 3) {
      this.convertToCarousel(offersSection, offers, 'offers-carousel');
    }
  }

  convertToCarousel(container, items, carouselId) {
    container.classList.add('mobile-carousel', 'carousel-converted');
    container.innerHTML = '';

    const carouselHTML = `
      <div class="carousel-container" id="${carouselId}">
        ${items.map((item, index) => `
          <div class="carousel-item ${index === 0 ? 'center' : 'side'}" data-index="${index}">
            ${item.outerHTML}
          </div>
        `).join('')}
      </div>
      <div class="carousel-dots">
        ${items.map((_, index) => `
          <div class="carousel-dot ${index === 0 ? 'active' : ''}" data-index="${index}"></div>
        `).join('')}
      </div>
      <p class="swipe-hint">← Swipe to explore →</p>
    `;

    container.innerHTML = carouselHTML;

    // Setup carousel functionality
    this.setupCarouselInteraction(carouselId);
  }

  setupCarouselInteraction(carouselId) {
    const carousel = document.getElementById(carouselId);
    const dots = carousel.parentElement.querySelectorAll('.carousel-dot');
    let currentIndex = 0;
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    // Dot navigation
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        this.goToSlide(carousel, index);
        currentIndex = index;
      });
    });

    // Touch/swipe navigation
    if (this.isTouch) {
      carousel.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        carousel.style.transition = 'none';
      });

      carousel.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        currentX = e.touches[0].clientX;
        const diffX = currentX - startX;
        const translateX = -currentIndex * 100 + (diffX / carousel.offsetWidth) * 100;
        
        carousel.style.transform = `translateX(${translateX}%)`;
      });

      carousel.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        
        const diffX = currentX - startX;
        const threshold = 50; // Minimum swipe distance
        
        carousel.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        
        if (Math.abs(diffX) > threshold) {
          if (diffX > 0 && currentIndex > 0) {
            currentIndex--;
          } else if (diffX < 0 && currentIndex < dots.length - 1) {
            currentIndex++;
          }
        }
        
        this.goToSlide(carousel, currentIndex);
      });
    }

    // Mouse drag for desktop testing
    carousel.addEventListener('mousedown', (e) => {
      startX = e.clientX;
      isDragging = true;
      carousel.style.cursor = 'grabbing';
      carousel.style.transition = 'none';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      currentX = e.clientX;
      const diffX = currentX - startX;
      const translateX = -currentIndex * 100 + (diffX / carousel.offsetWidth) * 100;
      
      carousel.style.transform = `translateX(${translateX}%)`;
    });

    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      
      const diffX = currentX - startX;
      const threshold = 50;
      
      carousel.style.cursor = 'grab';
      carousel.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      
      if (Math.abs(diffX) > threshold) {
        if (diffX > 0 && currentIndex > 0) {
          currentIndex--;
        } else if (diffX < 0 && currentIndex < dots.length - 1) {
          currentIndex++;
        }
      }
      
      this.goToSlide(carousel, currentIndex);
    });

    // Auto-advance carousel (optional)
    // setInterval(() => {
    //   currentIndex = (currentIndex + 1) % dots.length;
    //   this.goToSlide(carousel, currentIndex);
    // }, 5000);
  }

  goToSlide(carousel, index) {
    const items = carousel.querySelectorAll('.carousel-item');
    const dots = carousel.parentElement.querySelectorAll('.carousel-dot');
    
    // Update carousel position
    carousel.style.transform = `translateX(-${index * 100}%)`;
    
    // Update item states
    items.forEach((item, i) => {
      item.classList.remove('center', 'side', 'left', 'right');
      
      if (i === index) {
        item.classList.add('center');
      } else {
        item.classList.add('side');
        if (i < index) {
          item.classList.add('left');
        } else {
          item.classList.add('right');
        }
      }
    });
    
    // Update dots
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  setupTouchHandlers() {
    // Add touch-friendly interactions
    document.addEventListener('touchstart', function() {}, { passive: true });
    
    // Improve button touch targets
    const buttons = document.querySelectorAll('button, .btn, .cta, .ghost-btn');
    buttons.forEach(button => {
      if (button.offsetHeight < 44) {
        button.style.minHeight = '44px';
      }
    });
  }

  destroyMobile() {
    // Clean up mobile-specific elements and event listeners
    const mobileElements = document.querySelectorAll('.mobile-drawer, .mobile-drawer-overlay');
    mobileElements.forEach(el => el.remove());
    
    // Restore original nav structure if needed
    // This would require storing the original structure
  }
}

// Initialize mobile UI when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new MobileUI();
});

// Utility functions for mobile optimization
const MobileUtils = {
  // Smooth scroll for mobile
  smoothScroll: (target) => {
    const element = document.querySelector(target);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },
  
  // Throttle function for performance
  throttle: (func, delay) => {
    let timeoutId;
    let lastExecTime = 0;
    return function (...args) {
      const currentTime = Date.now();
      
      if (currentTime - lastExecTime > delay) {
        func.apply(this, args);
        lastExecTime = currentTime;
      } else {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          func.apply(this, args);
          lastExecTime = Date.now();
        }, delay - (currentTime - lastExecTime));
      }
    };
  },
  
  // Detect mobile browser
  isMobile: () => {
    return window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
};

// Export for use in other scripts
window.MobileUI = MobileUI;
window.MobileUtils = MobileUtils;