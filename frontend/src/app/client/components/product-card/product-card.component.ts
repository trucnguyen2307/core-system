import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '@admin/pages/products/model/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css'],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() quickViewClick = new EventEmitter<Product>();
  @Input() viewMode: 'grid' | 'list' = 'grid';

  onQuickViewClick(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.quickViewClick.emit(this.product);
  }
}
