import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  // Bắt buộc phải truyền product vào thì component này mới hoạt động
  @Input({ required: true }) product!: Product;
}
