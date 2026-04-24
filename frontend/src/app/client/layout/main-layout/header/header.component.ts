import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ClientProductService } from '@client/services/product.service';
import { Product } from '@admin/pages/products/model/product.model';
import { WishlistService } from '@client/services/wishtlist.service';
import { AuthService } from '@/auth/auth.service';
import { CartService } from '@client/services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  isSearchOpen: boolean = false;
  searchQuery: string = '';
  suggestedProducts = signal<Product[]>([]);
  isSearching = signal(false);
  isWishlistSidebarOpen: boolean = false;
  authService = inject(AuthService);
  cartService = inject(CartService);

  private searchSubject = new Subject<string>();
  private productService = inject(ClientProductService);
  public wishlistService = inject(WishlistService);

  wishlistCount = computed(() => this.wishlistService.wishlistItems().length);

  constructor(private router: Router) {}

  ngOnInit() {
    if (this.authService.currentUser()) {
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
            return [];
          }

          this.isSearching.set(true);
          return this.productService.paginate({
            search: cleanQuery,
            searchFields: ['name'],
            limit: 5,
          });
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.suggestedProducts.set(res.data || []);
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
  removeFromWishlist(product: Product) {
    this.wishlistService.toggleWishlist(product);
  }

  logout() {
    this.authService.clearUser();
    this.router.navigate(['/login']);
  }
  goToProfile() {
  this.router.navigate(['/profile']);
}
}
