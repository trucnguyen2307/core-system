import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import {
  TableActionEvent,
  TableColumn,
  TablePaginationChangeEvent,
  TablePaginationMeta,
} from './model/table-list.interface';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '@models/pagination-model';
import { RouterModule } from '@angular/router';

type TableFetchFn<T> = (
  params: { page: number; limit: number } & Record<string, any>,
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
  addLabel = input<string>('Thêm mới');

  title = input<string | null>(null);
  subtitle = input<string | null>(null);
  breadcrumbs = input<{ label: string; link?: string }[]>([]);

  rowKey = input<string>('id');

  meta = input<TablePaginationMeta | null>(null);
  page = input<number>(1);
  limit = input<number>(10);

  fetch = input<TableFetchFn<T> | null>(null);
  query = input<Record<string, any>>({});

  actionClick = output<TableActionEvent<T>>();
  paginationChange = output<TablePaginationChangeEvent>();

  private readonly internalData = signal<T[]>([]);
  private readonly internalMeta = signal<TablePaginationMeta | null>(null);
  private readonly internalLoading = signal<boolean>(false);
  private readonly internalPage = signal<number>(1);
  private readonly internalLimit = signal<number>(10);
  private readonly refreshCounter = signal<number>(0);
  private readonly initialized = signal<boolean>(false);
  private requestSeq = 0;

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

    effect(() => {
      if (!this.fetch()) return;
      this.query(); // track query ref changes
      untracked(() => this.internalPage.set(1));
    });

    effect((onCleanup) => {
      const fetchFn = this.fetch();
      if (!fetchFn) return;

      this.refreshCounter();
      const page = this.internalPage();
      const limit = this.internalLimit();
      const query = this.query();

      const seq = ++this.requestSeq;
      this.internalLoading.set(true);

      const sub = fetchFn({ page, limit, ...query }).subscribe({
        next: (res) => {
          if (seq !== this.requestSeq) return;
          this.internalData.set(res.data);
          this.internalMeta.set(res.meta);
          this.internalLoading.set(false);
        },
        error: () => {
          if (seq !== this.requestSeq) return;
          this.internalLoading.set(false);
        },
      });

      onCleanup(() => sub.unsubscribe());
    });
  }

  refresh() {
    if (!this.fetch()) return;
    this.refreshCounter.update((v) => v + 1);
  }

  trackByRow = (row: T, index: number) => {
    const key = this.rowKey();
    return (key && (row as any)?.[key] != null ? (row as any)[key] : index) as unknown;
  };

  handleAction(type: 'edit' | 'delete' | 'add', item?: T) {
    this.actionClick.emit({ action: type, item });
  }

  getCellValue(col: TableColumn<T>, row: T): unknown {
    if (col.value) return col.value(row);
    const key = col.key as string;
    return (row as any)?.[key];
  }

  getProp(row: T, key: string): unknown {
    return (row as any)?.[key];
  }

  goToPage(page: number) {
    const nextPage = Math.min(Math.max(1, page), this.totalPages());
    if (this.fetch()) {
      this.internalPage.set(nextPage);
      return;
    }
    this.paginationChange.emit({ page: nextPage, limit: this.currentLimit() });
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
}
