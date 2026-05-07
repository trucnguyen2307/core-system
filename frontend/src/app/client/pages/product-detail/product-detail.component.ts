import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@/auth/auth.service';
import { Product } from '@admin/pages/products/model/product.model';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { ClientFeedback, ClientFeedbackService } from '@client/services/feedback.service';
import { CartService } from '@client/services/cart.service';
import { ClientProductService } from '@client/services/product.service';
import { WishlistService } from '@client/services/wishtlist.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, BreadcrumbComponent],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  isLoading = signal<boolean>(true);
  quantity = signal<number>(1);
  mainImage = signal<string>('');
  galleryImages = signal<string[]>([]);
  reviews = signal<ClientFeedback[]>([]);
  reviewRating = signal<number>(5);
  reviewComment = signal<string>('');
  isSubmittingReview = signal<boolean>(false);
  reviewMessage = signal<string>('');
  reviewError = signal<string>('');
  activeTab = signal<'description' | 'review'>('description');
  isAddingToCart = signal<boolean>(false);

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ClientProductService);
  private feedbackService = inject(ClientFeedbackService);
  private cartService = inject(CartService);
  wishlistService = inject(WishlistService);
  authService = inject(AuthService);

  breadcrumbData = signal<BreadcrumbItem[]>([
    { label: 'Home', link: '/' },
    { label: 'Shop', link: '/product-category' },
  ]);

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadProductDetail(id);
      }
    });
  }

  loadProductDetail(id: number) {
    this.isLoading.set(true);

    this.productService.getById(id).subscribe({
      next: (res: any) => {
        const productData = res?.data ? res.data : res;
        if (productData && productData.id) {
          this.product.set(productData);
          const galleryImages = [
            productData?.image_url,
            ...(productData?.product_images?.map((image: any) => image.image_url) || []),
          ].filter((image): image is string => !!image);
          const uniqueGalleryImages = Array.from(new Set(galleryImages));

          this.galleryImages.set(uniqueGalleryImages);
          this.mainImage.set(uniqueGalleryImages[0] || '/images/no-image.jpg');
          this.breadcrumbData.set([
            { label: 'Home', link: '/' },
            { label: 'Shop', link: '/product-category' },
            { label: productData?.name || 'Product detail' },
          ]);
          this.loadReviews(productData.id);
        } else {
          this.product.set(null);
          this.galleryImages.set([]);
          this.reviews.set([]);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Load product detail failed', err);
        this.product.set(null);
        this.galleryImages.set([]);
        this.reviews.set([]);
        this.isLoading.set(false);
      },
    });
  }

  loadReviews(productId: number) {
    this.feedbackService.paginate({ limit: 20, product_id: productId }).subscribe({
      next: (res) => this.reviews.set(res.data),
      error: () => this.reviews.set([]),
    });
  }

  setReviewRating(rating: number) {
    this.reviewRating.set(rating);
  }

  setActiveTab(tab: 'description' | 'review') {
    this.activeTab.set(tab);
  }

  submitReview() {
    const productId = this.product()?.id;
    if (!productId) return;

    this.reviewMessage.set('');
    this.reviewError.set('');

    if (!this.authService.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }

    this.isSubmittingReview.set(true);
    this.feedbackService
      .createReview({
        product_id: productId,
        rating: this.reviewRating(),
        comment: this.reviewComment().trim(),
      })
      .subscribe({
        next: () => {
          this.reviewComment.set('');
          this.reviewRating.set(5);
          this.reviewMessage.set('Thanks you review product.');
          this.loadReviews(productId);
          this.isSubmittingReview.set(false);
        },
        error: (err) => {
          this.reviewError.set(
            err?.error?.message || 'You need buy product before rate to product.',
          );
          this.isSubmittingReview.set(false);
        },
      });
  }

  addToCart() {
    const product = this.product();
    if (!product || this.isAddingToCart()) return;

    this.isAddingToCart.set(true);
    this.cartService.addToCart(product.id, this.quantity()).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.isAddingToCart.set(false);
        toast.success('Added to cart', { description: product.name });
      },
      error: (err) => {
        this.isAddingToCart.set(false);
        toast.error(err?.error?.message ?? 'Could not add product to cart');
      },
    });
  }

  toggleWishlist() {
    const product = this.product();
    if (!product) return;

    const isAlreadyWished = this.isInWishlist();
    this.wishlistService.toggleWishlist(product);

    if (isAlreadyWished) {
      toast.info('Removed from wishlist', { description: product.name });
    } else {
      toast.success('Added to wishlist', { description: product.name });
    }
  }

  isInWishlist(): boolean {
    const product = this.product();
    return product ? this.wishlistService.isInWishlist(product.id) : false;
  }

  changeMainImage(imgUrl: string) {
    this.mainImage.set(imgUrl);
  }

  increaseQty() {
    this.quantity.update((q) => q + 1);
  }

  decreaseQty() {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }
}
