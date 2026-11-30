import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Ticket } from './ticket';

const API_URL = "http://localhost:3000/ticket";

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private readonly http: HttpClient = inject(HttpClient);

  constructor() { }
  public getTicket(): Observable<Ticket[]> {
      return this.http.get<Ticket[]>(API_URL);
  }
  public getTicketbyUser(user_id:string): Observable<Ticket[]> {
      return this.http.get<Ticket[]>(API_URL+"/"+user_id);
  }
  public addTicket(t:Ticket): Observable<Ticket> {
    return this.http.post<Ticket>(API_URL,t);
  }
  public deleteTicket(id:string): Observable<Ticket>{
    return this.http.delete<Ticket>(API_URL+"/"+id)
  }
  public closeTicket(id:string,ch:string): Observable<any>{
      const body = { ch };
      return this.http.patch<any>(API_URL+"/"+id+"/idticket",body);
    }
}
