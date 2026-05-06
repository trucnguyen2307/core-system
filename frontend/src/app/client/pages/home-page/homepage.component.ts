import { PopularProductsComponent } from './../../components/popular-product/popular-product.component';
import { Category, Product } from '@admin/pages/products/model/product.model';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { BrandCarouselComponent } from '@client/components/brands-carousel/brand-carousel.component';
import { ProductCardComponent } from '@client/components/product-card/product-card.component';
import { QuickViewService } from '@client/components/quickview/quickview.service';
import { SliderComponent } from '@client/components/slider/slider.component';
import { TestimonialComponent } from '@client/components/testimonial/testimonial.component';
import { KnowledgeShareComponent } from '@client/components/knowledge-share/knowledge-share.component';
import { ClientCategoryService } from '@client/services/categoryproduct.service';
import { ClientProductService } from '@client/services/product.service';

@Component({
  selector: 'app-homepage',
  standalone: true,
  templateUrl: './homepage.component.html',
  imports: [
    BrandCarouselComponent,
    TestimonialComponent,
    ProductCardComponent,
    CommonModule,
    PopularProductsComponent,
    SliderComponent,
    KnowledgeShareComponent,
  ],
})
export class HomepageComponent implements OnInit {
  categories = signal<Category[]>([]);
  activeCategoryId = signal<number | null>(null);
  tabProducts = signal<Product[]>([]);
  featuredCategoryIds = [1, 2, 3, 4, 5];

  private productService = inject(ClientProductService);
  private quickViewService = inject(QuickViewService);
  private categoriesService = inject(ClientCategoryService);

  ngOnInit() {
    this.loadCategoriesAndFirstTab();
  }

  loadCategoriesAndFirstTab() {
    this.categoriesService.getAllCategories().subscribe({
      next: (res: any[]) => {
        let filteredCats = res.filter((cat) => this.featuredCategoryIds.includes(cat.id));
        filteredCats = filteredCats.slice(0, 5);
        this.categories.set(filteredCats);
        if (filteredCats && filteredCats.length > 0) {
          this.selectTab(filteredCats[0].id);
        }
      },
    });
  }

  selectTab(categoryId: number) {
    this.activeCategoryId.set(categoryId);
    this.tabProducts.set([]);
    this.productService
      .paginate({ limit: 8, categoryId: categoryId, sortBy: 'createdAt', order: 'DESC' })
      .subscribe({
        next: (res) => {
          this.tabProducts.set(res.data);
        },
      });
  }

  openQuickView(product: Product) {
    this.quickViewService.open(product);
  }
}
