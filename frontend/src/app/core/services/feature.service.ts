import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FeatureService {

  private api = `${environment.apiUrl}/feature-toggles`;

  private featuresSubject = new BehaviorSubject<any>({});
  features$ = this.featuresSubject.asObservable();

  constructor(private http: HttpClient) {}

  // 🔥 LOAD DATA
  load() {
    this.http.get<any[]>(this.api).subscribe(res => {
      const map: any = {};
      res.forEach(f => map[f.name] = f);
      this.featuresSubject.next(map);
    });
  }

  // 🔥 TOGGLE
  toggle(id: number, enabled: boolean) {
    return this.http.patch(`${this.api}/${id}/toggle`, { enabled });
  }
}
