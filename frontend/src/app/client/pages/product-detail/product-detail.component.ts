import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';
import { ProductCardComponent } from '@client/components/product-card/product-card.component';
import { ClientFeedback, ClientFeedbackService } from '@client/services/feedback.service';
import { CartService } from '@client/services/cart.service';
import { ClientProductService } from '@client/services/product.service';
import { WishlistService } from '@client/services/wishtlist.service';
import { toast } from 'ngx-sonner';

interface ReviewThread {
  customer: ClientFeedback;
  replies: ClientFeedback[];
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, BreadcrumbComponent, ProductCardComponent],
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
  relatedProducts = signal<Product[]>([]);
  reviewThreads = computed<ReviewThread[]>(() => this.groupReviewThreads(this.reviews()));
  activeTab = signal<'description' | 'review'>('description');
  isAddingToCart = signal<boolean>(false);

  private route = inject(ActivatedRoute);
  private productService = inject(ClientProductService);
  private feedbackService = inject(ClientFeedbackService);
  private cartService = inject(CartService);
  wishlistService = inject(WishlistService);

  breadcrumbData = signal<BreadcrumbItem[]>([
    { label: 'Shop', link: '/product-category' },
    { label: 'Product Detail' },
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
          this.mainImage.set(uniqueGalleryImages[0] || 'assets/images/noimage.png');
          this.breadcrumbData.set(this.createBreadcrumbData(productData));
          this.loadReviews(productData.id);
          this.loadRelatedProducts(productData);
        } else {
          this.product.set(null);
          this.galleryImages.set([]);
          this.reviews.set([]);
          this.relatedProducts.set([]);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Load product detail failed', err);
        this.product.set(null);
        this.galleryImages.set([]);
        this.reviews.set([]);
        this.relatedProducts.set([]);
        this.isLoading.set(false);
      },
    });
  }

  private createBreadcrumbData(productData: Product): BreadcrumbItem[] {
    const breadcrumbData: BreadcrumbItem[] = [{ label: 'Shop', link: '/product-category' }];
    const categoryId = productData.category?.id ?? productData.category_id;

    if (productData.category?.name) {
      breadcrumbData.push({
        label: productData.category.name,
        link: '/product-category',
        queryParams: categoryId ? { categoryId } : undefined,
      });
    }

    breadcrumbData.push({ label: productData.name || 'Product Detail' });
    return breadcrumbData;
  }

  loadReviews(productId: number) {
    this.feedbackService.paginate({ limit: 20, product_id: productId }).subscribe({
      next: async (res) => {
        const reviews = await this.filterExistingReviewImages(res.data);
        this.reviews.set(reviews);
      },
      error: () => this.reviews.set([]),
    });
  }

  private async filterExistingReviewImages(reviews: ClientFeedback[]): Promise<ClientFeedback[]> {
    return Promise.all(
      reviews.map(async (review) => {
        if (!review.images?.length) return review;

        const checks = await Promise.all(
          review.images.map(async (image) => ({
            image,
            exists: await this.imageExists(image),
          })),
        );

        return {
          ...review,
          images: checks.filter((item) => item.exists).map((item) => item.image),
        };
      }),
    );
  }

  private async imageExists(imageUrl: string): Promise<boolean> {
    if (!imageUrl) return false;
    if (imageUrl.startsWith('data:')) return true;

    try {
      const response = await fetch(imageUrl, {
        method: 'HEAD',
        cache: 'no-store',
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  loadRelatedProducts(productData: Product) {
    const categoryId = productData.category?.id ?? productData.category_id;
    if (!categoryId) {
      this.relatedProducts.set([]);
      return;
    }

    this.productService
      .paginate({ page: 1, limit: 8, categoryId, sortBy: 'createdAt', order: 'DESC' })
      .subscribe({
        next: (res) => {
          const related = res.data
            .filter((item) => item.id !== productData.id)
            .slice(0, 4);
          this.relatedProducts.set(related);
        },
        error: () => this.relatedProducts.set([]),
      });
  }

  private groupReviewThreads(reviews: ClientFeedback[]): ReviewThread[] {
    const customerFeedbacks = reviews
      .filter((review) => !review.staff_id)
      .sort((a, b) => this.timeOf(b.createdAt) - this.timeOf(a.createdAt));

    const staffReplies = reviews
      .filter((review) => !!review.staff_id)
      .sort((a, b) => this.timeOf(a.createdAt) - this.timeOf(b.createdAt));

    return customerFeedbacks.map((customer) => ({
      customer,
      replies: staffReplies.filter((reply) => reply.order_item_id === customer.order_item_id),
    }));
  }

  private timeOf(value?: string | Date): number {
    if (!value) return 0;
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : 0;
  }

  setActiveTab(tab: 'description' | 'review') {
    this.activeTab.set(tab);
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

  removeMissingReviewImage(reviewId: number, imageUrl: string) {
    this.reviews.update((reviews) =>
      reviews.map((review) =>
        review.id === reviewId
          ? {
              ...review,
              images: (review.images || []).filter((image) => image !== imageUrl),
            }
          : review,
      ),
    );
  }

  increaseQty() {
    this.quantity.update((q) => q + 1);
  }

  decreaseQty() {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }
}
