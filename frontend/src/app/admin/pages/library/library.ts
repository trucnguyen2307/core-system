import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import Swal from 'sweetalert2';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LibraryImage } from './model/library-image.model';
import { LibraryService } from './service/library.service';
import { PaginationMeta } from '@models/pagination-model';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NgIconsModule],
  templateUrl: './library.html',
})
export class Library {
  private libraryService = inject(LibraryService);

  images = signal<LibraryImage[]>([]);
  loading = signal(true);
  search = signal('');
  selectedFolder = signal('all');
  copiedPath = signal<string | null>(null);
  selectedPaths = signal<Set<string>>(new Set());
  bulkDeleting = signal(false);
  folders = signal<string[]>([]);
  totalSize = signal(0);
  meta = signal<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 24,
    totalPages: 0,
  });

  folderOptions = computed(() => ['all', ...this.folders()]);

  pages = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    const pages: (number | string)[] = [];

    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }

    return pages;
  });

  currentPage = computed(() => this.meta().page);
  currentLimit = computed(() => this.meta().limit);
  totalItems = computed(() => this.meta().total);
  totalPages = computed(() => Math.max(1, this.meta().totalPages || 1));

  rangeStart = computed(() => {
    const { total, page, limit } = this.meta();
    if (!total) return 0;
    return (page - 1) * limit + 1;
  });

  rangeEnd = computed(() => {
    const { total, page, limit } = this.meta();
    return Math.min(page * limit, total);
  });

  constructor() {
    this.loadImages();
  }

  loadImages() {
    this.loading.set(true);
    this.libraryService
      .getImages({
        page: this.meta().page,
        limit: this.meta().limit,
        search: this.search().trim(),
        folder: this.selectedFolder(),
      })
      .subscribe({
        next: (res) => {
          this.images.set(res.data);
          this.meta.set(res.meta);
          this.folders.set(res.folders);
          this.totalSize.set(res.totalSize);
          this.syncSelectionWithPage(res.data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  applyFilters() {
    this.meta.update((meta) => ({ ...meta, page: 1 }));
    this.loadImages();
  }

  goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), this.totalPages());
    if (nextPage === this.currentPage()) return;

    this.meta.update((meta) => ({ ...meta, page: nextPage }));
    this.loadImages();
  }

  changeLimit(limit: number | string) {
    const nextLimit = Number(limit);
    if (!Number.isFinite(nextLimit) || nextLimit < 1) return;

    this.meta.update((meta) => ({ ...meta, page: 1, limit: nextLimit }));
    this.loadImages();
  }

  canPrev(): boolean {
    return this.currentPage() > 1;
  }

  canNext(): boolean {
    return this.currentPage() < this.totalPages();
  }

  refresh() {
    this.loadImages();
  }

  selectedCount = computed(() => this.selectedPaths().size);

  allPageSelected = computed(() => {
    const images = this.images();
    if (!images.length) return false;
    const selected = this.selectedPaths();
    return images.every((image) => selected.has(image.path));
  });

  toggleImageSelection(image: LibraryImage, event?: Event) {
    event?.stopPropagation();

    this.selectedPaths.update((current) => {
      const next = new Set(current);
      if (next.has(image.path)) {
        next.delete(image.path);
      } else {
        next.add(image.path);
      }
      return next;
    });
  }

  toggleSelectCurrentPage() {
    const images = this.images();
    if (!images.length) return;

    this.selectedPaths.update((current) => {
      const next = new Set(current);
      const shouldClear = images.every((image) => next.has(image.path));

      images.forEach((image) => {
        if (shouldClear) {
          next.delete(image.path);
        } else {
          next.add(image.path);
        }
      });

      return next;
    });
  }

  clearSelection() {
    this.selectedPaths.set(new Set());
  }

  deleteSelectedImages() {
    const paths = Array.from(this.selectedPaths());
    if (!paths.length || this.bulkDeleting()) return;

    Swal.fire({
      title: `Delete ${paths.length} image${paths.length > 1 ? 's' : ''}?`,
      text: 'Selected files will be removed from the uploads folder.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete selected',
      confirmButtonColor: '#ef4444',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.bulkDeleting.set(true);

      forkJoin(
        paths.map((path) =>
          this.libraryService.deleteImage(path).pipe(
            catchError(() =>
              of({
                deleted: false,
                path,
              }),
            ),
          ),
        ),
      ).subscribe({
        next: () => {
          this.bulkDeleting.set(false);
          this.clearSelection();
          this.loadImages();
        },
        error: () => {
          this.bulkDeleting.set(false);
        },
      });
    });
  }

  copyUrl(image: LibraryImage) {
    navigator.clipboard.writeText(image.url).then(() => {
      this.copiedPath.set(image.path);
      window.setTimeout(() => this.copiedPath.set(null), 1400);
    });
  }

  openImage(image: LibraryImage) {
    window.open(image.url, '_blank', 'noopener,noreferrer');
  }

  deleteImage(image: LibraryImage) {
    Swal.fire({
      title: 'Delete image?',
      text: image.name,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#ef4444',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.libraryService.deleteImage(image.path).subscribe({
        next: () => {
          this.images.update((images) => images.filter((item) => item.path !== image.path));
          this.selectedPaths.update((selected) => {
            const next = new Set(selected);
            next.delete(image.path);
            return next;
          });
          this.meta.update((meta) => ({
            ...meta,
            total: Math.max(meta.total - 1, 0),
            totalPages: Math.ceil(Math.max(meta.total - 1, 0) / meta.limit),
          }));
        },
      });
    });
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, index);

    return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  isSelected(image: LibraryImage): boolean {
    return this.selectedPaths().has(image.path);
  }

  private syncSelectionWithPage(images: LibraryImage[]) {
    const visiblePaths = new Set(images.map((image) => image.path));
    this.selectedPaths.update((selected) => {
      const next = new Set(Array.from(selected).filter((path) => visiblePaths.has(path)));
      return next;
    });
  }
}
