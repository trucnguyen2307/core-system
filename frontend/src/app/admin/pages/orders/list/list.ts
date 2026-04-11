import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrderService } from '../service/order.service';
import { Order } from '../model/order.model';
import { NgIconComponent, provideIcons } from '@ng-icons/core'; // 👈 Import Component này
import { heroPencilSquare, heroTrash, heroEye } from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-order-list',
  standalone: true,
  templateUrl: './list.html',
  imports: [CommonModule, RouterLink, FormsModule,NgIconComponent],
})
export class OrderList implements OnInit {
  orders = signal<Order[] | null>(null);
  keyword: string = '';
  selectedStatus: string = 'all';

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAll().subscribe({
      next: (res: any) => {
        const data = res.data || res;
        console.log('don hang', data[0]);
        this.orders.set(res.data || res); 
      }
    });
  }
  deleteOrder(id: string){
    console.log('Id:', id);
    if(!id){
      console.error('Loi: id undefine')
      return;
    }
    if(confirm(`Xac nhan xoa don hang nay?`)){
      this.orderService.remove(id).subscribe(() => this.loadOrders());
    }
  }
}