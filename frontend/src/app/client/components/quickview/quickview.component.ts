import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  ElementRef,
  OnInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '@admin/pages/products/model/product.model';
import { WishlistService } from '@client/services/wishtlist.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-quickview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quickview.component.html',
  styleUrls: ['./quickview.component.css'],
})
export class QuickViewComponent implements OnInit, OnDestroy {
  @Input() product: Product | null = null;
  @Input() isOpen: boolean = false;
  @Output() closeView = new EventEmitter<void>();
  quantity = signal(1);
  wishlistService = inject(WishlistService);

  constructor(private el: ElementRef) {}
  ngOnInit() {
    document.body.appendChild(this.el.nativeElement);
  }

  ngOnDestroy() {
    if (this.el.nativeElement.parentNode) {
      this.el.nativeElement.parentNode.removeChild(this.el.nativeElement);
    }
  }

  increaseQty() {
    this.quantity.update((q) => q + 1);
  }

  decreaseQty() {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }

  close() {
    this.quantity.set(1);
    this.closeView.emit();
  }

  onToggleWishlist(event: Event) {
    event.preventDefault();
    if (this.product) {
      const isAlreadyWished = this.checkIsWished();
      this.wishlistService.toggleWishlist(this.product);
      if (isAlreadyWished) {
        toast.info('Đã xóa khỏi danh sách yêu thích', {
          description: this.product.name,
        });
      } else {
        toast.success('Đã thêm vào danh sách yêu thích!', {
          description: this.product.name,
        });
      }
    }
  }

  checkIsWished() {
    if (!this.product) return false;
    return this.wishlistService.isInWishlist(this.product.id);
  }
}
