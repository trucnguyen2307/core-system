import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface ContactPayload {
  fullname: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private readonly API_URL = `${environment.apiUrl}/client/contact`;

  constructor(private http: HttpClient) {}

  sendContact(data: ContactPayload): Observable<any> {
    console.log('🚀 Payload gửi đi:', data);
    return this.http.post(this.API_URL, data);
  }
}
