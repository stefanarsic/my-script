(function() {
  'use strict';

  const BrandCarousel = {
    config: {
      containerClass: 'brand-carousel-container',
      trackClass: 'brand-carousel-track',
      itemClass: 'brand-item',
      animationDuration: 140,
      apiEndpoint: 'https://discdeg-kv.anondev.workers.dev/api/brands/all',
      brands: [],
      featuredBrands: []
    },
    initialized: false,

    init: function(options) {
      if (this.initialized) {
        console.log("Already initialized");
        return;
      }
      
      if (window.location.href.includes('/Admin/Settings/GetHomePageOffer')) {
        return;
      }
      
      this.initialized = true;
      
      if (options) {
        Object.assign(this.config, options);
      }
      this.injectStyles();
      this.fetchBrands();
    },

    async fetchBrands() {
      try {
        const response = await fetch(this.config.apiEndpoint);
        const data = await response.json();
        
        this.config.brands = data.brands || [];
        this.config.featuredBrands = data.featuredBrands || [];
        
        this.render();
        this.renderFeaturedBanner();
      } catch (error) {
        console.error('Brand Carousel: Failed to fetch brands', error);
      }
    },

    injectStyles: function() {
      if (document.getElementById('brand-carousel-styles')) return;

      const style = document.createElement('style');
      style.id = 'brand-carousel-styles';
      style.textContent = `
        .${this.config.containerClass} {
          width: 100%;
          border: 2px solid #df0219;
          border-radius: 6px;
          padding: 12px 0;
          margin: 20px 0;
          background: linear-gradient(to bottom, #ffffff 0%, #f8f8f8 100%);
          box-shadow: 0 3px 8px rgba(223, 2, 25, 0.15);
          overflow: hidden;
          position: relative;
        }

        .${this.config.containerClass}::before,
        .${this.config.containerClass}::after {
          content: '';
          position: absolute;
          top: 0;
          width: 80px;
          height: 100%;
          z-index: 2;
          pointer-events: none;
        }

        .${this.config.containerClass}::before {
          left: 0;
          background: linear-gradient(to right, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%);
        }

        .${this.config.containerClass}::after {
          right: 0;
          background: linear-gradient(to left, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%);
        }

        .${this.config.trackClass} {
          display: flex;
          animation: scrollBrands ${this.config.animationDuration}s linear infinite;
          width: fit-content;
        }

        .${this.config.trackClass}:hover {
          animation-play-state: paused;
        }

        .${this.config.itemClass} {
          flex-shrink: 0;
          width: 120px;
          height: 60px;
          margin: 0 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s ease;
        }

        .${this.config.itemClass}:hover {
          transform: scale(1.1);
        }

        .${this.config.itemClass} img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          filter: grayscale(20%);
          transition: filter 0.3s ease;
        }

        .${this.config.itemClass}:hover img {
          filter: grayscale(0%);
        }

        .featured-brands-banner {
          width: 100%;
          border: 1px solid #df0219;
          border-radius: 4px;
          padding: 8px 0;
          padding-top: 20px;
          margin-bottom: 15px;
          background: linear-gradient(135deg, #fff 0%, #ffffffff 100%);
          box-shadow: 0 2px 6px rgba(223, 2, 25, 0.1);
          overflow: visible;
          position: relative;
        }

        .featured-brands-title {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 14px;
          font-weight: 600;
          color: #df0219;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0;
          padding: 0 15px;
          background: #fff;
          border: 1px solid #df0219;
          border-radius: 4px;
          z-index: 10;
        }

        .featured-brands-track {
          display: block;
          position: relative;
          width: 100%;
          height: 65px;
          overflow: hidden;
        }

        .featured-brand-item {
          flex-shrink: 0;
          width: 130px;
          height: 65px;
          margin: 0 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s ease;
          position: absolute;
        }

        .featured-brand-item:hover {
          transform: scale(1.15);
        }

        .featured-brand-item img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          filter: grayscale(0%);
        }

        @keyframes scrollBrands {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes scrollFeaturedBrands {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `;
      document.head.appendChild(style);
    },

    createBrandItem: function(brand) {
      return `
        <div class="${this.config.itemClass}">
          <img src="${brand.logo}" alt="${brand.name}">
        </div>
      `;
    },

    createFeaturedBrandItem: function(brand) {
      return `
        <div class="featured-brand-item">
          <img src="${brand.logo}" alt="${brand.name}">
        </div>
      `;
    },

    getActiveFeaturedBrands: function() {
      const currentTime = Math.floor(Date.now() / 1000);
      return this.config.featuredBrands.filter(brand => 
        brand.ends_at > currentTime
      );
    },

    renderFeaturedBanner: function() {
      const activeBrands = this.getActiveFeaturedBrands();
      if (activeBrands.length === 0) return;

      const targetElement = document.querySelector('.column-middle');
      if (!targetElement) {
        console.warn('Brand Carousel: Target element .column-middle not found');
        return;
      }

      const existingBanner = targetElement.querySelector('.featured-brands-banner');
      if (existingBanner) {
        return;
      }

      const brandsHTML = activeBrands.map(brand => this.createFeaturedBrandItem(brand)).join('');

      const bannerHTML = `
        <div class="featured-brands-banner">
          <div class="featured-brands-title">Ngarkesat e fundit</div>
          <div class="featured-brands-track" id="featuredBrandsTrack">
            ${brandsHTML}
          </div>
        </div>
      `;

      targetElement.insertAdjacentHTML('afterbegin', bannerHTML);
      this.startFeaturedCarousel();
    },

    startFeaturedCarousel: function() {
      const track = document.getElementById('featuredBrandsTrack');
      if (!track) return;

      if (track.dataset.animating === 'true') return;
      track.dataset.animating = 'true';

      const items = Array.from(track.children);
      if (items.length === 0) return;

      const containerWidth = track.parentElement.offsetWidth;
      const itemWidth = 170;
      const speed = 1;
      let paused = false;

      track.addEventListener('mouseenter', function() { paused = true; });
      track.addEventListener('mouseleave', function() { paused = false; });

      items.forEach((item, index) => {
        item.style.position = 'absolute';
        item.style.left = `${containerWidth + (index * itemWidth)}px`;
      });

      const animate = () => {
        if (!paused) {
          items.forEach((item) => {
            let currentLeft = parseFloat(item.style.left);
            currentLeft -= speed;

            if (currentLeft < -itemWidth) {
              currentLeft = containerWidth;
            }

            item.style.left = `${currentLeft}px`;
          });
        }

        requestAnimationFrame(animate);
      };

      animate();
    },

    render: function() {
      const targetElement = document.querySelector('.column-footer');
      if (!targetElement) {
        console.warn('Brand Carousel: Target element .column-footer not found');
        return;
      }

      const brandsHTML = this.config.brands.map(brand => this.createBrandItem(brand)).join('');
      const duplicatedBrandsHTML = brandsHTML + brandsHTML;

      const carouselHTML = `
        <div class="${this.config.containerClass}">
          <div class="${this.config.trackClass}">
            ${duplicatedBrandsHTML}
          </div>
        </div>
      `;

      targetElement.innerHTML = carouselHTML;
    }
  };

  if (typeof window !== 'undefined') {
    window.BrandCarousel = BrandCarousel;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      BrandCarousel.init();
    });
  } else {
    BrandCarousel.init();
  }

})();
