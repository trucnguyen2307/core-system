import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  ElementRef,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product, ProductImage } from '@admin/pages/products/model/product.model';
import { WishlistService } from '@client/services/wishtlist.service';
import { ClientProductService } from '@client/services/product.service';
import { CartService } from '@client/services/cart.service';
import { environment } from 'src/environments/environment';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-quickview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './quickview.component.html',
  styleUrls: ['./quickview.component.css'],
})
export class QuickViewComponent implements OnInit, OnDestroy, OnChanges {
  @Input() product: Product | null = null;
  @Input() isOpen: boolean = false;
  @Output() closeView = new EventEmitter<void>();

  quantity = signal(1);
  selectedProduct = signal<Product | null>(null);
  mainImage = signal('/images/no-image.jpg');
  galleryImages = signal<string[]>([]);
  isLoadingDetail = signal(false);
  isAddingToCart = signal(false);

  wishlistService = inject(WishlistService);
  private productService = inject(ClientProductService);
  private cartService = inject(CartService);

  constructor(private el: ElementRef) {}

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['product'] || changes['isOpen']) && this.isOpen && this.product) {
      this.prepareProduct(this.product);
      this.loadProductDetail(this.product.id);
    }
  }

  ngOnInit() {
    document.body.appendChild(this.el.nativeElement);
  }

  ngOnDestroy() {
    if (this.el.nativeElement.parentNode) {
      this.el.nativeElement.parentNode.removeChild(this.el.nativeElement);
    }
  }

  increaseQty() {
    const stock = this.selectedProduct()?.stock;
    this.quantity.update((q) => {
      if (stock && q >= stock) return q;
      return q + 1;
    });
  }

  decreaseQty() {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }

  close() {
    this.quantity.set(1);
    this.isAddingToCart.set(false);
    this.selectedProduct.set(null);
    this.galleryImages.set([]);
    this.mainImage.set('/images/no-image.jpg');
    this.closeView.emit();
  }

  onToggleWishlist(event: Event) {
    event.preventDefault();
    const product = this.selectedProduct() || this.product;
    if (!product) return;

    const isAlreadyWished = this.checkIsWished();
    this.wishlistService.toggleWishlist(product);

    if (isAlreadyWished) {
      toast.info('Removed from wishlist', { description: product.name });
    } else {
      toast.success('Added to wishlist', { description: product.name });
    }
  }

  checkIsWished() {
    const product = this.selectedProduct() || this.product;
    if (!product) return false;
    return this.wishlistService.isInWishlist(product.id);
  }

  changeMainImage(imageUrl: string) {
    this.mainImage.set(imageUrl);
  }

  addToCart() {
    const product = this.selectedProduct() || this.product;
    if (!product || this.isAddingToCart()) return;

    const quantity = Math.max(1, Number(this.quantity()) || 1);

    this.isAddingToCart.set(true);
    this.cartService.addToCart(product.id, quantity).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.isAddingToCart.set(false);
        toast.success('Added to cart', {
          description: `${product.name} x${quantity}`,
        });
        this.close();
      },
      error: (err) => {
        this.isAddingToCart.set(false);
        toast.error(err?.error?.message ?? err?.message ?? 'Could not add product to cart');
      },
    });
  }

  private loadProductDetail(productId: number) {
    this.isLoadingDetail.set(true);
    this.productService.getById(productId).subscribe({
      next: (res: any) => {
        const detail = res?.data ?? res;
        if (detail?.id) {
          this.prepareProduct(detail);
        }
        this.isLoadingDetail.set(false);
      },
      error: () => {
        this.isLoadingDetail.set(false);
      },
    });
  }

  private prepareProduct(product: Product) {
    this.selectedProduct.set(product);

    const gallery = [
      product.image_url,
      ...(product.product_images?.map((image: ProductImage) => image.image_url) || []),
    ]
      .filter((image): image is string => !!image)
      .map((image) => this.normalizeImageUrl(image));

    const uniqueGallery = Array.from(new Set(gallery));
    this.galleryImages.set(uniqueGallery);
    this.mainImage.set(uniqueGallery[0] || 'assets/images/noimage.png');
  }

  private normalizeImageUrl(imageUrl: string): string {
    if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
      return imageUrl;
    }

    if (imageUrl.startsWith('uploads/')) {
      return `${environment.apiSocket}/${imageUrl}`;
    }

    return `/${imageUrl}`;
  }
}
