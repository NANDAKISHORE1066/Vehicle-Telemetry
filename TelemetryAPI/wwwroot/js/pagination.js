// Pagination and Lazy Loading Utilities

class PaginationManager {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.currentPage = 1;
        this.pageSize = options.pageSize || 20;
        this.totalItems = 0;
        this.items = [];
        this.renderCallback = options.renderCallback;
        this.paginationContainer = null;
    }

    setItems(items) {
        this.items = items;
        this.totalItems = items.length;
        this.currentPage = 1;
        this.render();
    }

    getCurrentPageItems() {
        const start = (this.currentPage - 1) * this.pageSize;
        const end = start + this.pageSize;
        return this.items.slice(start, end);
    }

    getTotalPages() {
        return Math.ceil(this.totalItems / this.pageSize);
    }

    goToPage(page) {
        const totalPages = this.getTotalPages();
        if (page < 1 || page > totalPages) return;

        this.currentPage = page;
        this.render();
    }

    nextPage() {
        this.goToPage(this.currentPage + 1);
    }

    previousPage() {
        this.goToPage(this.currentPage - 1);
    }

    changePageSize(newSize) {
        this.pageSize = newSize;
        this.currentPage = 1;
        this.render();
    }

    render() {
        if (!this.container) return;

        // Show loading
        this.showLoading();

        // Simulate async operation with setTimeout for smooth loading
        setTimeout(() => {
            const items = this.getCurrentPageItems();

            // Clear container
            this.container.innerHTML = '';

            // Render items
            if (this.renderCallback) {
                items.forEach(item => {
                    this.renderCallback(item, this.container);
                });
            }

            // Render pagination controls
            this.renderPagination();

            // Hide loading
            this.hideLoading();
        }, 100);
    }

    showLoading() {
        if (!this.container) return;

        const loadingHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
            </div>
        `;
        this.container.innerHTML = loadingHTML;
    }

    hideLoading() {
        const spinner = this.container.querySelector('.loading-spinner');
        if (spinner) spinner.remove();
    }

    renderPagination() {
        // Remove existing pagination
        if (this.paginationContainer) {
            this.paginationContainer.remove();
        }

        const totalPages = this.getTotalPages();
        if (totalPages <= 1) return;

        // Create pagination container
        this.paginationContainer = document.createElement('div');
        this.paginationContainer.className = 'pagination-container';

        // Previous button
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn';
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.disabled = this.currentPage === 1;
        prevBtn.onclick = () => this.previousPage();
        this.paginationContainer.appendChild(prevBtn);

        // Page buttons
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'pagination-buttons';

        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            const firstBtn = this.createPageButton(1);
            buttonContainer.appendChild(firstBtn);
            if (startPage > 2) {
                const dots = document.createElement('span');
                dots.textContent = '...';
                dots.style.padding = '6px';
                dots.style.color = 'var(--text-secondary)';
                buttonContainer.appendChild(dots);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = this.createPageButton(i);
            buttonContainer.appendChild(pageBtn);
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                const dots = document.createElement('span');
                dots.textContent = '...';
                dots.style.padding = '6px';
                dots.style.color = 'var(--text-secondary)';
                buttonContainer.appendChild(dots);
            }
            const lastBtn = this.createPageButton(totalPages);
            buttonContainer.appendChild(lastBtn);
        }

        this.paginationContainer.appendChild(buttonContainer);

        // Pagination info
        const info = document.createElement('div');
        info.className = 'pagination-info';
        const start = (this.currentPage - 1) * this.pageSize + 1;
        const end = Math.min(this.currentPage * this.pageSize, this.totalItems);
        info.textContent = `Showing ${start}-${end} of ${this.totalItems}`;
        this.paginationContainer.appendChild(info);

        // Next button
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn';
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.disabled = this.currentPage === totalPages;
        nextBtn.onclick = () => this.nextPage();
        this.paginationContainer.appendChild(nextBtn);

        // Add to container parent
        if (this.container.parentElement) {
            this.container.parentElement.appendChild(this.paginationContainer);
        }
    }

    createPageButton(pageNum) {
        const btn = document.createElement('button');
        btn.className = 'page-btn';
        if (pageNum === this.currentPage) {
            btn.classList.add('active');
        }
        btn.textContent = pageNum;
        btn.onclick = () => this.goToPage(pageNum);
        return btn;
    }
}

// Lazy Loading Manager for Infinite Scroll
class LazyLoader {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.items = [];
        this.loadedCount = 0;
        this.batchSize = options.batchSize || 20;
        this.renderCallback = options.renderCallback;
        this.loading = false;
        this.allLoaded = false;

        this.setupIntersectionObserver();
    }

    setItems(items) {
        this.items = items;
        this.loadedCount = 0;
        this.allLoaded = false;

        if (this.container) {
            this.container.innerHTML = '';
        }

        this.loadMore();
    }

    setupIntersectionObserver() {
        // Create sentinel element
        this.sentinel = document.createElement('div');
        this.sentinel.className = 'lazy-load-sentinel';
        this.sentinel.style.height = '1px';

        // Intersection Observer
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.loading && !this.allLoaded) {
                    this.loadMore();
                }
            });
        }, {
            rootMargin: '200px'
        });
    }

    loadMore() {
        if (this.loading || this.allLoaded) return;

        this.loading = true;
        this.showLoadingIndicator();

        setTimeout(() => {
            const start = this.loadedCount;
            const end = Math.min(start + this.batchSize, this.items.length);
            const batch = this.items.slice(start, end);

            batch.forEach(item => {
                if (this.renderCallback) {
                    this.renderCallback(item, this.container);
                }
            });

            this.loadedCount = end;
            this.loading = false;
            this.hideLoadingIndicator();

            if (this.loadedCount >= this.items.length) {
                this.allLoaded = true;
                this.observer.disconnect();
                this.sentinel.remove();
            } else {
                // Re-append sentinel
                if (this.container && !this.container.contains(this.sentinel)) {
                    this.container.appendChild(this.sentinel);
                    this.observer.observe(this.sentinel);
                }
            }
        }, 300);
    }

    showLoadingIndicator() {
        if (!this.container) return;

        const indicator = document.createElement('div');
        indicator.className = 'loading-spinner lazy-indicator';
        indicator.innerHTML = '<div class="spinner"></div>';
        this.container.appendChild(indicator);
    }

    hideLoadingIndicator() {
        const indicator = this.container?.querySelector('.lazy-indicator');
        if (indicator) indicator.remove();
    }
}

// Skeleton Loader
function createSkeletonCard() {
    const card = document.createElement('div');
    card.className = 'vehicle-card-xs skeleton skeleton-card';
    return card;
}

function showSkeletonGrid(containerId, count = 12) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        container.appendChild(createSkeletonCard());
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PaginationManager, LazyLoader, createSkeletonCard, showSkeletonGrid };
}
