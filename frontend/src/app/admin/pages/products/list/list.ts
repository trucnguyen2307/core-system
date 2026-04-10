import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common'; // <--- Thêm cái này
import { RouterLink } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { ProductService } from '../service/product.service';
import { Product } from '../model/product.model';

@Component({
  selector: 'app-list',
  standalone: true,
  // Thêm CommonModule vào đây để dùng được | number, | date, *ngIf, *ngFor
  imports: [CommonModule, RouterLink, NgIconsModule], 
  templateUrl: './list.html',
})
export class List implements OnInit {
  private productService = inject(ProductService);
  
  products = signal<Product[]>([]);

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getAll().subscribe({
      next: (res: any) => {
        // Tùy vào cấu trúc Backend trả về, thường là res.data hoặc res
        this.products.set(res.data || res); 
      }
    });
  }

  deleteProduct(code: string) {
    if (confirm(`Bạn có chắc muốn xóa sản phẩm ${code}?`)) {
      this.productService.remove(code).subscribe(() => this.loadProducts());
    }
  }
}