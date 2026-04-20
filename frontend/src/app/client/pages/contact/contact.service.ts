import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
  private readonly API_URL = 'http://localhost:3000/api/client/contact';

  constructor(private http: HttpClient) {}

  sendContact(data: ContactPayload): Observable<any> {
    console.log('🚀 Payload gửi đi:', data);
    return this.http.post(this.API_URL, data);
  }
}
