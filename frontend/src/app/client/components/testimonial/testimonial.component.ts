import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-testimonial',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testimonial.component.html',
  styleUrls: ['./testimonial.component.css'],
})
export class TestimonialComponent {
  @ViewChild('testimonialSlider') sliderContainer!: ElementRef;

  // Quản lý vị trí của Bullet
  activeIndex = signal(0);

  testimonials = signal([
    {
      text: 'Phasellus lacinia fermentum bibendum. Interdum et malesuada fames ac ante ipsum primis in faucibus. Sed lacus, eu posuere odio luctus non. Nulla lacinia, eros vel fermentum consectetur,',
      name: 'John Smith',
      role: 'Themeforest',
    },
    {
      text: 'Tuyệt vời! Hệ thống quản trị cực kỳ dễ sử dụng. Giao diện frontend chạy vô cùng mượt mà và tối ưu SEO tốt. Phasellus lacinia fermentum bibendum.',
      name: 'Anna Taylor',
      role: 'Marketing Manager',
    },
    {
      text: 'Tốc độ tải trang nhanh khủng khiếp nhờ việc loại bỏ jQuery và dùng CSS thuần. Một bước đi rất đúng đắn cho dự án nâng cấp hệ thống lần này!',
      name: 'Michael Chen',
      role: 'Tech Lead',
    },
  ]);

  // Hàm chuyển slide khi click vào Bullet
  scrollToIndex(index: number) {
    this.activeIndex.set(index);
    if (this.sliderContainer) {
      const container = this.sliderContainer.nativeElement;
      const slideWidth = container.offsetWidth;
      container.scrollTo({ left: slideWidth * index, behavior: 'smooth' });
    }
  }

  // Hàm tự cập nhật Bullet khi dùng ngón tay vuốt (Swipe) trên màn hình
  onScroll(event: any) {
    const container = event.target;
    const scrollLeft = container.scrollLeft;
    const slideWidth = container.offsetWidth;
    const newIndex = Math.round(scrollLeft / slideWidth);

    if (this.activeIndex() !== newIndex) {
      this.activeIndex.set(newIndex);
    }
  }
}
