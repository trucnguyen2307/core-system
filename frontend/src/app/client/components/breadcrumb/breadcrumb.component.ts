import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface BreadcrumbItem {
  label: string;
  link?: string | unknown[];
  queryParams?: Record<string, string | number | boolean | null | undefined>;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './breadcrumb.component.html',
})
export class BreadcrumbComponent {
  @Input({ required: true }) title: string = '';
  @Input({ required: true }) items: BreadcrumbItem[] = [];

  get trail(): BreadcrumbItem[] {
    return this.items.filter((item, index) => {
      const isDuplicateHome = index === 0 && item.label.trim().toLowerCase() === 'home';
      return item.label.trim() && !isDuplicateHome;
    });
  }
}
