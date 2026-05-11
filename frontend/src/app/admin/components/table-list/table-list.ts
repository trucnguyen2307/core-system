import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import {
  TableActionEvent,
  TableColumn,
  TableFilterOption,
  TablePaginationChangeEvent,
  TablePaginationMeta,
  TableTimelineConfig,
} from './model/table-list.interface';
import { Observable, Subject } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { RouterModule } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

type TableFetchFn<T> = (
  params: { page: number; limit: number; search?: string; status?: string } & Record<string, any>,
) => Observable<PaginatedResponse<T>>;

@Component({
  selector: 'app-table-list',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIconComponent],
  templateUrl: './table-list.html',
})
export class TableListComponent<T extends Record<string, any> = any> {
  columns = input.required<TableColumn<T>[]>();
  data = input<T[]>([]);
  loading = input<boolean>(false);

  showAdd = input<boolean>(true);
  addLabel = input<string>('Add New');

  title = input<string | null>(null);
  subtitle = input<string | null>(null);
  breadcrumbs = input<{ label: string; link?: string }[]>([]);

  rowKey = input<string>('id');

  meta = input<TablePaginationMeta | null>(null);
  page = input<number>(1);
  limit = input<number>(8);

  statusOptions = input<string[]>([]);

  fetch = input<TableFetchFn<T> | null>(null);
  query = input<Record<string, any>>({});

  actionClick = output<TableActionEvent<T>>();
  paginationChange = output<TablePaginationChangeEvent>();

  searchPlaceholder = input<string>('Search...');
  searchChange = output<string>();
  statusChange = output<string>();

  enabledActions = input<TableActionEvent['action'][]>(['edit', 'delete']);

  filterConfigs = input<TableFilterOption[]>([]);

  showExport = input<boolean>(false);
  exportClick = output<void>();

  private readonly internalFilters = signal<Record<string, any>>({});
  private readonly internalData = signal<T[]>([]);
  private readonly internalMeta = signal<TablePaginationMeta | null>(null);
  private readonly internalLoading = signal<boolean>(false);
  private readonly internalPage = signal<number>(1);
  private readonly internalLimit = signal<number>(10);
  private readonly internalSearch = signal<string>('');
  private readonly internalStatus = signal<string>('');
  private readonly refreshCounter = signal<number>(0);
  private readonly initialized = signal<boolean>(false);
  private readonly updatedRowId = signal<any>(null);

  private requestSeq = 0;
  private readonly searchSubject = new Subject<string>();

  readonly rows = computed(() => (this.fetch() ? this.internalData() : this.data()));
  readonly paginationMeta = computed(() => (this.fetch() ? this.internalMeta() : this.meta()));
  readonly isLoading = computed(() => (this.fetch() ? this.internalLoading() : this.loading()));

  readonly currentPage = computed(() => this.paginationMeta()?.page ?? this.page());
  readonly currentLimit = computed(() => this.paginationMeta()?.limit ?? this.limit());
  readonly totalPages = computed(() => Math.max(1, this.paginationMeta()?.totalPages ?? 1));
  readonly totalItems = computed(() => this.paginationMeta()?.total ?? this.rows().length);

  readonly canPrev = computed(() => this.currentPage() > 1);
  readonly canNext = computed(() => this.currentPage() < this.totalPages());

  readonly rangeStart = computed(() => {
    if (this.totalItems() === 0) return 0;
    return (this.currentPage() - 1) * this.currentLimit() + 1;
  });

  readonly rangeEnd = computed(() =>
    Math.min(this.currentPage() * this.currentLimit(), this.totalItems()),
  );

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

  constructor() {
    effect(() => {
      if (!this.fetch()) return;
      if (this.initialized()) return;

      const meta = this.meta();
      const nextPage = meta?.page ?? this.page();
      const nextLimit = meta?.limit ?? this.limit();

      untracked(() => {
        this.internalPage.set(nextPage);
        this.internalLimit.set(nextLimit);
        this.initialized.set(true);
      });
    });

    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((value) => {
        this.internalSearch.set(value);
        this.searchChange.emit(value);
      });

    effect(() => {
      const s = this.internalSearch();
      const st = this.internalStatus();
      const q = this.query();

      untracked(() => {
        this.internalPage.set(1);
      });
    });

    effect((onCleanup) => {
      const fetchFn = this.fetch();
      if (!fetchFn) return;

      this.refreshCounter();

      const page = this.internalPage();
      const limit = this.internalLimit();
      const search = this.internalSearch();
      const status = this.internalStatus();
      const query = this.query();
      const extraFilters = this.internalFilters();

      const params = { page, limit, search, status, ...query, ...extraFilters };

      const seq = ++this.requestSeq;
      this.internalLoading.set(true);

      const sub = fetchFn(params).subscribe({
        next: (res) => {
          if (seq !== this.requestSeq) return;
          this.internalData.set(res.data);
          this.internalMeta.set(res.meta);
          this.internalLoading.set(false);
        },
        error: (err) => {
          console.error('API Error:', err);
          this.internalLoading.set(false);
        },
      });

      onCleanup(() => sub.unsubscribe());
    });
  }

  /**
   * Force reload data from API
   */
  refresh() {
    if (!this.fetch()) return;
    this.refreshCounter.update((v) => v + 1);
  }

  /**
   * Update or insert a row in real-time (used by socket)
   */
  updateRowRealtime(partial: Partial<T> & { id: any }) {
    if (!this.fetch()) return;

    const key = this.rowKey();

    this.internalData.update((rows) => {
      const index = rows.findIndex((r) => (r as any)[key] === partial[key]);

      if (index === -1) {
        return [partial as unknown as T, ...rows];
      }

      const updated = [...rows];
      updated[index] = {
        ...updated[index],
        ...partial,
      };

      return updated;
    });

    this.updatedRowId.set(partial[key]);

    setTimeout(() => {
      this.updatedRowId.set(null);
    }, 2000);
  }

  trackByRow = (row: T, index: number) => {
    const key = this.rowKey();
    return (key && (row as any)?.[key] != null ? (row as any)[key] : index) as unknown;
  };

  handleAction(
    type: 'edit' | 'delete' | 'add' | 'block' | 'cancel' | 'accept' | 'reply' | 'toggle',
    item?: T,
  ) {
    const allColumns = this.columns();
    const actionCol = allColumns.find((col) => col.type === 'action');

    if (item && actionCol?.actionGuard && actionCol.actionGuard(item)) {
      if (type !== 'add') return;
    }

    this.actionClick.emit({ action: type, item });
  }

  getCellValue(col: TableColumn<T>, row: T): unknown {
    if (col.value) return col.value(row);
    const key = col.key as string;
    return (row as any)?.[key];
  }

  getCellImages(col: TableColumn<T>, row: T): string[] {
    const value = this.getCellValue(col, row);

    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
    }

    if (typeof value === 'string' && value.length > 0) {
      return [value];
    }

    return [];
  }

  removeBrokenImage(row: T, col: TableColumn<T>, image: string) {
    const key = col.key as string;
    const current = (row as any)?.[key];

    if (Array.isArray(current)) {
      (row as any)[key] = current.filter((item) => item !== image);
    }
  }

  getCellLink(col: TableColumn<T>, row: T): string | any[] | null | undefined {
    return col.link?.(row);
  }

  getCellQueryParams(col: TableColumn<T>, row: T): Record<string, any> | null | undefined {
    return col.queryParams?.(row);
  }

  getProp(row: T, key: string): any {
    const item = row as any;

    if (key === 'name') {
      return item.name || item.fullName || item.username;
    }

    return item[key];
  }

  goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), this.totalPages());

    if (this.fetch()) {
      this.internalPage.set(nextPage);
      return;
    }

    this.paginationChange.emit({ page: nextPage, limit: this.currentLimit() });
  }

  checkDisabled(disabled: boolean | ((row: T) => boolean) | undefined, item: T): boolean {
    if (disabled === undefined) return false;
    if (typeof disabled === 'function') {
      return disabled(item);
    }
    return disabled;
  }

  changeLimit(limit: number) {
    const nextLimit = Number(limit);

    if (!Number.isFinite(nextLimit) || nextLimit < 1) return;

    if (this.fetch()) {
      this.internalLimit.set(nextLimit);
      this.internalPage.set(1);
      return;
    }

    this.paginationChange.emit({ page: 1, limit: nextLimit });
  }

  onSearch(value: string) {
    this.searchSubject.next(value);
  }

  onStatusChange(value: string) {
    this.internalStatus.set(value);
    this.statusChange.emit(value);
  }

  onSortChange(item: any, value: any, col: TableColumn<T>) {
    const sort = Number(value);

    if (!Number.isInteger(sort) || sort < 1) return;

    this.actionClick.emit({
      action: 'sort',
      item,
      value: sort,
    });
  }

  shouldShowTimelineItem(config: TableTimelineConfig[], row: any, key: string): boolean {
    const collapse = config.find((t) => t.terminalMode === 'collapse' && row[t.key]);
    return !collapse || collapse.key === key;
  }

  getTimelineBarPct(config: TableTimelineConfig[], row: any): number {
    const terminal = config.find((t) => t.terminalMode && row[t.key]);
    if (terminal) return 100;
    const normal = config.filter((t) => !t.terminalMode);
    return normal.length > 0 ? (normal.filter((t) => row[t.key]).length / normal.length) * 100 : 0;
  }

  getTimelineBarColor(config: TableTimelineConfig[], row: any): string {
    const collapse = config.find((t) => t.terminalMode === 'collapse' && row[t.key]);
    if (collapse) return collapse.barColor ?? '#f43f5e';
    const expand = config.find((t) => t.terminalMode === 'expand' && row[t.key]);
    if (expand) return expand.barColor ?? '#10b981';
    return '#10b981';
  }

  onFilterChange(key: string, value: string) {
    this.internalFilters.update((prev) => {
      const next = { ...prev };

      if (value === '') {
        delete next[key];
      } else {
        next[key] = value;
      }

      return next;
    });

    this.internalPage.set(1);
  }
}
