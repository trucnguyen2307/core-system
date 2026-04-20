import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
import { ClientProductService } from '@client/services/product.service';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '@client/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, BreadcrumbComponent],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  isLoading = signal<boolean>(true);
  quantity = signal<number>(1);
  mainImage = signal<string>('');

  private route = inject(ActivatedRoute);
  private productService = inject(ClientProductService);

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
          this.mainImage.set(productData?.image_url || 'assets/images/no-image.jpg');
          this.breadcrumbData.set([
            { label: 'Home', link: '/' },
            { label: 'Shop', link: '/product-category' },
            { label: productData?.name || 'Chi tiết sản phẩm' },
          ]);
        } else {
          this.product.set(null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Lỗi tải chi tiết sản phẩm', err);
        this.product.set(null);
        this.isLoading.set(false);
      },
    });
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
