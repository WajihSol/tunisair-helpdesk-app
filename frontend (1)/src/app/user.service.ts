import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { User } from './user';

const API_URL = "http://localhost:3000/users";

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly http: HttpClient = inject(HttpClient);

  constructor() { }
  public getUser(): Observable<User[]> {
    return this.http.get<User[]>(API_URL);
  }

  public getUserById(id:string): Observable<User> {
    return this.http.get<User>(API_URL+"/"+id);
  }

  public changermdp(id:string,newmdp:any): Observable<any>{
    const body = { newmdp };
    return this.http.patch<any>(API_URL+"/"+id+"/password",body);
  }

  public updateUsertoAdmin(id:string,ad:number): Observable<any>{
    const body = { ad };
    return this.http.patch<any>(API_URL+"/"+id,body);
  }

  public addUser(u:User): Observable<User> {
    return this.http.post<User>(API_URL,u);
  }

  public getLoggedInUser(): { id: string; mail: string } | null {
    const userData = localStorage.getItem('loggedInUser');
  if (userData) {
    const [id, mail] = userData.split('|');
    return { id, mail };
  }
  return null;
  }

  public Login(username: string, pwd: string, users: User[]): Observable<boolean> {
    const user = users.find(u => u.mail === username && u.pwd === pwd);
    if (user) {
      localStorage.setItem('state', 'connected');
      localStorage.setItem('loggedInUser', `${user.id}|${user.mail}`);
      return of(true);
    } else {
      localStorage.setItem('state', 'disconnected');
      return of(false);
    }
  }

  public logout(): void {
    localStorage.setItem('state', 'disconnected');
    localStorage.removeItem('loggedInUser');
  }
}
 