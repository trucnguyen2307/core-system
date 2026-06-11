import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ClientProductService } from '@client/services/product.service';
import { Product } from '@admin/pages/products/model/product.model';
import { WishlistService } from '@client/services/wishtlist.service';
import { AuthService } from '@/auth/auth.service';
import { CartService } from '@client/services/cart.service';
import { WishlistSidebarComponent } from '@client/components/wishlist-sidebar/wishlist-sidebar.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule, WishlistSidebarComponent, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  isSearchOpen: boolean = false;
  searchQuery: string = '';
  suggestedProducts = signal<Product[]>([]);
  isSearching = signal(false);
  searchPage = signal(1);
  searchTotalPages = signal(1);
  isWishlistSidebarOpen: boolean = false;
  authService = inject(AuthService);
  cartService = inject(CartService);

  private searchSubject = new Subject<string>();
  private readonly searchLimit = 5;
  private productService = inject(ClientProductService);
  public wishlistService = inject(WishlistService);

  wishlistCount = computed(() => this.wishlistService.wishlistItems().length);

  constructor(private router: Router) {}

  ngOnInit() {
    if (this.authService.isClientUser()) {
      this.cartService.refreshCount();
    }

    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => {
          const cleanQuery = query.trim().replace(/[^\p{L}\p{N}\s]/gu, '');

          if (!cleanQuery) {
            this.suggestedProducts.set([]);
            this.searchPage.set(1);
            this.searchTotalPages.set(1);
            return [];
          }

          this.isSearching.set(true);
          this.searchPage.set(1);
          return this.productService.paginate({
            search: cleanQuery,
            searchFields: ['name'],
            page: 1,
            limit: this.searchLimit,
          });
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.suggestedProducts.set(res.data || []);
          this.searchPage.set(res.meta?.page || 1);
          this.searchTotalPages.set(res.meta?.totalPages || 1);
          this.isSearching.set(false);
        },
        error: (err) => {
          console.error('Lỗi khi tải gợi ý', err);
          this.isSearching.set(false);
        },
      });
  }

  onSearchInput(value: string) {
    this.searchSubject.next(value);
  }

  goToSearchPage(page: number, event?: Event) {
    if (event) event.stopPropagation();
    const cleanQuery = String(this.searchQuery)
      .trim()
      .replace(/[^\p{L}\p{N}\s]/gu, '');

    if (!cleanQuery || page < 1 || page > this.searchTotalPages()) return;

    this.isSearching.set(true);
    this.productService
      .paginate({
        search: cleanQuery,
        searchFields: ['name'],
        page,
        limit: this.searchLimit,
      })
      .subscribe({
        next: (res: any) => {
          this.suggestedProducts.set(res.data || []);
          this.searchPage.set(res.meta?.page || page);
          this.searchTotalPages.set(res.meta?.totalPages || 1);
          this.isSearching.set(false);
        },
        error: (err) => {
          console.error('Lá»—i khi táº£i gá»£i Ã½', err);
          this.isSearching.set(false);
        },
      });
  }

  goToProduct(id: number) {
    this.router.navigate(['/product-detail', id]);
    this.closeSearch();
  }

  openSearch(event: Event) {
    event.preventDefault();
    this.isSearchOpen = true;
  }

  closeSearch() {
    this.isSearchOpen = false;
    this.searchQuery = '';
    this.suggestedProducts.set([]);
    this.searchPage.set(1);
    this.searchTotalPages.set(1);
  }

  onSubmit(event?: Event) {
    if (event) event.preventDefault();
    let cleanQuery = String(this.searchQuery)
      .trim()
      .replace(/[^\p{L}\p{N}\s]/gu, '');
    if (!cleanQuery) return;

    this.router.navigate(['/product-category'], {
      queryParams: { search: cleanQuery },
    });
    this.closeSearch();
  }
  logout() {
    this.authService.logout('/auth/logout', '/login').subscribe();
  }

  avatarUrl(avatar?: string | null): string {
    if (!avatar) return '';
    return avatar.startsWith('http') ? avatar.replace(/https?:\/\/localhost:3000/, environment.apiSocket) : `${environment.apiSocket}/${avatar}`;
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
  goToOrderHistory() {
    this.router.navigate(['/order-history']);
  }
}
