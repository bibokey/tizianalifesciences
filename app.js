// Medical-themed Tiziana Life Sciences Presentation
class MedicalPresentation {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = document.querySelectorAll('.slide').length;
        this.slides = document.querySelectorAll('.slide');
        this.isTransitioning = false;
        
        // Initialize elements
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.currentSlideElement = document.getElementById('current-slide');
        this.totalSlidesElement = document.getElementById('total-slides');
        
        this.init();
    }
    
    init() {
        // Set total slides counter
        this.totalSlidesElement.textContent = this.totalSlides;
        
        // Add event listeners with proper binding
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.previousSlide();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.nextSlide();
            });
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // Touch/swipe support for mobile
        this.setupTouchNavigation();
        
        // Initialize first slide
        this.updateSlideDisplay();
        this.updateNavigation();
        
        // Initialize medical animations
        this.initializeMedicalAnimations();
        
        console.log('Medical presentation initialized with', this.totalSlides, 'slides');
    }
    
    handleKeydown(e) {
        if (this.isTransitioning) return;
        
        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                this.previousSlide();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
                e.preventDefault();
                this.nextSlide();
                break;
            case 'Home':
                e.preventDefault();
                this.goToSlide(1);
                break;
            case 'End':
                e.preventDefault();
                this.goToSlide(this.totalSlides);
                break;
            case '?':
                e.preventDefault();
                this.showKeyboardShortcuts();
                break;
        }
    }
    
    setupTouchNavigation() {
        let startX = null;
        let startY = null;
        let startTime = null;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY || !startTime) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const deltaX = startX - endX;
            const deltaY = startY - endY;
            const deltaTime = Date.now() - startTime;
            
            // Only trigger if horizontal swipe is longer than vertical, 
            // swipe is long enough, and fast enough
            if (Math.abs(deltaX) > Math.abs(deltaY) && 
                Math.abs(deltaX) > 50 && 
                deltaTime < 300) {
                
                if (deltaX > 0) {
                    this.nextSlide();
                } else {
                    this.previousSlide();
                }
            }
            
            startX = null;
            startY = null;
            startTime = null;
        }, { passive: true });
    }
    
    nextSlide() {
        if (this.isTransitioning || this.currentSlide >= this.totalSlides) {
            console.log('Cannot go to next slide:', { 
                isTransitioning: this.isTransitioning, 
                currentSlide: this.currentSlide, 
                totalSlides: this.totalSlides 
            });
            return;
        }
        
        console.log('Moving to next slide:', this.currentSlide + 1);
        this.currentSlide++;
        this.updateSlideDisplay();
        this.updateNavigation();
        this.triggerSlideTransition('next');
    }
    
    previousSlide() {
        if (this.isTransitioning || this.currentSlide <= 1) {
            console.log('Cannot go to previous slide:', { 
                isTransitioning: this.isTransitioning, 
                currentSlide: this.currentSlide 
            });
            return;
        }
        
        console.log('Moving to previous slide:', this.currentSlide - 1);
        this.currentSlide--;
        this.updateSlideDisplay();
        this.updateNavigation();
        this.triggerSlideTransition('prev');
    }
    
    goToSlide(slideNumber) {
        if (this.isTransitioning || 
            slideNumber < 1 || 
            slideNumber > this.totalSlides || 
            slideNumber === this.currentSlide) return;
        
        const direction = slideNumber > this.currentSlide ? 'next' : 'prev';
        this.currentSlide = slideNumber;
        this.updateSlideDisplay();
        this.updateNavigation();
        this.triggerSlideTransition(direction);
    }
    
    updateSlideDisplay() {
        console.log('Updating slide display to slide:', this.currentSlide);
        
        // Remove active and prev classes from all slides
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            
            const slideNumber = index + 1;
            
            if (slideNumber === this.currentSlide) {
                slide.classList.add('active');
                console.log('Setting slide', slideNumber, 'as active');
            } else if (slideNumber < this.currentSlide) {
                slide.classList.add('prev');
            }
        });
        
        // Update slide counter
        if (this.currentSlideElement) {
            this.currentSlideElement.textContent = this.currentSlide;
        }
        
        // Announce slide change for accessibility
        this.announceSlideChange();
    }
    
    updateNavigation() {
        // Update button states
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentSlide === 1;
        }
        
        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentSlide === this.totalSlides;
        }
        
        console.log('Navigation updated:', { 
            current: this.currentSlide, 
            total: this.totalSlides, 
            prevDisabled: this.currentSlide === 1, 
            nextDisabled: this.currentSlide === this.totalSlides 
        });
    }
    
    triggerSlideTransition(direction) {
        this.isTransitioning = true;
        
        // Dispatch custom event for slide change
        const slideChangeEvent = new CustomEvent('slideChanged', {
            detail: { 
                slideNumber: this.currentSlide,
                direction: direction,
                totalSlides: this.totalSlides
            }
        });
        document.dispatchEvent(slideChangeEvent);
        
        // Reset transition flag after animation completes
        setTimeout(() => {
            this.isTransitioning = false;
            console.log('Transition completed for slide:', this.currentSlide);
        }, 300);
    }
    
    announceSlideChange() {
        // Create or update aria-live region for screen readers
        let announcer = document.getElementById('slide-announcer');
        if (!announcer) {
            announcer = document.createElement('div');
            announcer.id = 'slide-announcer';
            announcer.setAttribute('aria-live', 'polite');
            announcer.setAttribute('aria-atomic', 'true');
            announcer.style.position = 'absolute';
            announcer.style.left = '-10000px';
            announcer.style.width = '1px';
            announcer.style.height = '1px';
            announcer.style.overflow = 'hidden';
            document.body.appendChild(announcer);
        }
        
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        const slideTitle = currentSlideElement?.querySelector('h1')?.textContent || `Slide ${this.currentSlide}`;
        
        announcer.textContent = `${slideTitle}. Slide ${this.currentSlide} of ${this.totalSlides}`;
    }
    
    initializeMedicalAnimations() {
        // Setup slide-specific animations
        document.addEventListener('slideChanged', (e) => {
            const { slideNumber } = e.detail;
            setTimeout(() => this.animateSlideContent(slideNumber), 100);
        });
        
        // Setup hover effects for medical cards
        this.setupMedicalCardEffects();
        
        // Setup progress indicators
        this.setupProgressIndicators();
        
        // Initialize molecule animation
        this.setupMoleculeAnimation();
    }
    
    animateSlideContent(slideNumber) {
        const currentSlide = document.querySelector('.slide.active');
        if (!currentSlide) return;
        
        switch(slideNumber) {
            case 2: // Company Overview
                const overviewCards = currentSlide.querySelectorAll('.medical-card');
                this.staggerAnimation(overviewCards, 200);
                break;
                
            case 3: // SME Definitions
                const progressBars = currentSlide.querySelectorAll('.progress-fill');
                setTimeout(() => {
                    progressBars.forEach(bar => {
                        const targetWidth = bar.style.width;
                        bar.style.width = '0%';
                        setTimeout(() => {
                            bar.style.width = targetWidth;
                        }, 100);
                    });
                }, 300);
                break;
                
            case 4: // Classification
                const statusItems = currentSlide.querySelectorAll('.status-item');
                this.staggerAnimation(statusItems, 150);
                break;
                
            case 5: // Pipeline
                this.animatePipelineTimeline();
                break;
                
            case 6: // Lead Asset
                const featureCards = currentSlide.querySelectorAll('.feature-card');
                this.staggerAnimation(featureCards, 180);
                
                const moleculeDiagram = currentSlide.querySelector('.molecule-diagram');
                if (moleculeDiagram) {
                    this.pulseEffect(moleculeDiagram);
                }
                break;
                
            case 7: // Financial
                this.animateFinancialMetrics();
                break;
                
            case 8: // Partnerships
                const institutionCards = currentSlide.querySelectorAll('.institution-card');
                this.staggerAnimation(institutionCards, 100);
                break;
                
            case 9: // Analysis Framework
                const criterionCards = currentSlide.querySelectorAll('.criterion-card');
                this.staggerAnimation(criterionCards, 200);
                break;
        }
    }
    
    staggerAnimation(elements, delay) {
        elements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * delay);
        });
    }
    
    pulseEffect(element) {
        if (!element) return;
        
        element.style.animation = 'medicalPulse 2s ease-in-out infinite';
        
        // Add pulse animation CSS if not exists
        if (!document.getElementById('medical-pulse-styles')) {
            const pulseStyles = document.createElement('style');
            pulseStyles.id = 'medical-pulse-styles';
            pulseStyles.textContent = `
                @keyframes medicalPulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.9; }
                }
            `;
            document.head.appendChild(pulseStyles);
        }
    }
    
    animateFinancialMetrics() {
        const currentSlide = document.querySelector('.slide.active');
        if (!currentSlide) return;
        
        const metricCards = currentSlide.querySelectorAll('.metric-card');
        const runwayBar = currentSlide.querySelector('.runway-bar');
        
        this.staggerAnimation(metricCards, 150);
        
        if (runwayBar) {
            const runwayUsed = runwayBar.querySelector('.runway-used');
            const runwayRemaining = runwayBar.querySelector('.runway-remaining');
            
            if (runwayUsed && runwayRemaining) {
                runwayUsed.style.width = '0%';
                runwayRemaining.style.width = '100%';
                
                setTimeout(() => {
                    runwayUsed.style.transition = 'width 1s ease';
                    runwayRemaining.style.transition = 'width 1s ease';
                    runwayUsed.style.width = '60%';
                    runwayRemaining.style.width = '40%';
                }, 800);
            }
        }
    }
    
    animatePipelineTimeline() {
        const currentSlide = document.querySelector('.slide.active');
        if (!currentSlide) return;
        
        const timelineBars = currentSlide.querySelectorAll('.timeline-bar');
        
        timelineBars.forEach((bar, index) => {
            const originalClasses = bar.className;
            bar.className = 'timeline-bar';
            
            setTimeout(() => {
                bar.style.transition = 'background 0.8s ease';
                bar.className = originalClasses;
            }, index * 200);
        });
    }
    
    setupProgressIndicators() {
        // Initialize progress bars for slide 3
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            bar.style.transition = 'width 1s ease-out';
        });
    }
    
    setupMoleculeAnimation() {
        const moleculeDiagram = document.querySelector('.molecule-diagram');
        if (moleculeDiagram) {
            moleculeDiagram.addEventListener('mouseenter', () => {
                moleculeDiagram.style.transform = 'rotate(5deg) scale(1.05)';
                moleculeDiagram.style.transition = 'transform 0.3s ease';
            });
            
            moleculeDiagram.addEventListener('mouseleave', () => {
                moleculeDiagram.style.transform = 'rotate(0deg) scale(1)';
            });
        }
    }
    
    setupMedicalCardEffects() {
        const medicalCards = document.querySelectorAll('.medical-card, .feature-card, .criterion-card');
        
        medicalCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-8px)';
                card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    }
    
    showKeyboardShortcuts() {
        // Create or show keyboard shortcuts modal
        let modal = document.getElementById('shortcuts-modal');
        
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'shortcuts-modal';
            modal.className = 'shortcuts-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Keyboard Shortcuts</h3>
                        <button class="close-modal" aria-label="Close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="shortcut-list">
                            <div class="shortcut-item">
                                <span class="key">←/↑</span>
                                <span class="description">Previous slide</span>
                            </div>
                            <div class="shortcut-item">
                                <span class="key">→/↓/Space</span>
                                <span class="description">Next slide</span>
                            </div>
                            <div class="shortcut-item">
                                <span class="key">Home</span>
                                <span class="description">First slide</span>
                            </div>
                            <div class="shortcut-item">
                                <span class="key">End</span>
                                <span class="description">Last slide</span>
                            </div>
                            <div class="shortcut-item">
                                <span class="key">?</span>
                                <span class="description">Show/hide shortcuts</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Add modal styles
            const modalStyles = document.createElement('style');
            modalStyles.textContent = `
                .shortcuts-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.3s ease;
                }
                .shortcuts-modal.show {
                    opacity: 1;
                    pointer-events: all;
                }
                .modal-content {
                    background: var(--color-white);
                    border-radius: var(--radius-lg);
                    padding: var(--space-32);
                    max-width: 400px;
                    width: 90%;
                    border: 3px solid var(--color-medical-blue);
                    box-shadow: var(--shadow-lg);
                }
                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: var(--space-24);
                }
                .modal-header h3 {
                    color: var(--color-medical-blue);
                    margin: 0;
                    font-weight: var(--font-weight-bold);
                }
                .close-modal {
                    background: none;
                    border: none;
                    font-size: 24px;
                    color: var(--color-text-secondary);
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                }
                .close-modal:hover {
                    background: var(--color-bg-1);
                }
                .shortcut-list {
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-12);
                }
                .shortcut-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: var(--space-12);
                    background: var(--color-bg-1);
                    border-radius: var(--radius-base);
                }
                .key {
                    font-family: var(--font-family-mono);
                    background: var(--color-medical-blue);
                    color: var(--color-white);
                    padding: var(--space-6) var(--space-12);
                    border-radius: var(--radius-sm);
                    font-size: var(--font-size-sm);
                    font-weight: var(--font-weight-bold);
                }
                .description {
                    color: var(--color-text);
                    font-size: var(--font-size-sm);
                    font-weight: var(--font-weight-medium);
                }
            `;
            
            document.head.appendChild(modalStyles);
            document.body.appendChild(modal);
            
            // Add event listeners
            modal.querySelector('.close-modal').addEventListener('click', () => {
                modal.classList.remove('show');
            });
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
            
            // Close modal on Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('show')) {
                    modal.classList.remove('show');
                }
            });
        }
        
        modal.classList.toggle('show');
    }
}

// Initialize the medical presentation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing medical presentation...');
    
    try {
        // Initialize main presentation
        const presentation = new MedicalPresentation();
        
        // Add loading complete indicator
        document.body.classList.add('medical-presentation-loaded');
        
        // Trigger initial slide event after a short delay
        setTimeout(() => {
            const firstSlideEvent = new CustomEvent('slideChanged', {
                detail: { slideNumber: 1, direction: 'init', totalSlides: presentation.totalSlides }
            });
            document.dispatchEvent(firstSlideEvent);
        }, 100);
        
        console.log('Tiziana Life Sciences Medical Presentation loaded successfully');
        console.log('Features: Mouse navigation, touch navigation, keyboard shortcuts (?), accessibility support');
        
        // Make presentation available globally for debugging
        window.medicalPresentation = presentation;
        
    } catch (error) {
        console.error('Error initializing medical presentation:', error);
        
        // Fallback: ensure basic functionality works
        const slides = document.querySelectorAll('.slide');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const currentSlideElement = document.getElementById('current-slide');
        const totalSlidesElement = document.getElementById('total-slides');
        
        if (slides.length > 0 && prevBtn && nextBtn) {
            let currentSlide = 1;
            const totalSlides = slides.length;
            
            const updateSlides = () => {
                slides.forEach((slide, index) => {
                    slide.classList.toggle('active', index + 1 === currentSlide);
                });
                prevBtn.disabled = currentSlide === 1;
                nextBtn.disabled = currentSlide === totalSlides;
                if (currentSlideElement) currentSlideElement.textContent = currentSlide;
                if (totalSlidesElement) totalSlidesElement.textContent = totalSlides;
            };
            
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (currentSlide > 1) {
                    currentSlide--;
                    updateSlides();
                }
            });
            
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (currentSlide < totalSlides) {
                    currentSlide++;
                    updateSlides();
                }
            });
            
            updateSlides();
            console.log('Fallback navigation initialized');
        }
    }
});

// Handle visibility change to pause/resume animations
document.addEventListener('visibilitychange', () => {
    const presentationContainer = document.querySelector('.presentation-container');
    if (presentationContainer) {
        if (document.hidden) {
            presentationContainer.style.animationPlayState = 'paused';
        } else {
            presentationContainer.style.animationPlayState = 'running';
        }
    }
});

// Export for potential external use
window.MedicalPresentation = MedicalPresentation;