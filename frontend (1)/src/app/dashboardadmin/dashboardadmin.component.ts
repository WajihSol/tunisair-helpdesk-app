import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../user.service';
import { User } from '../user';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboardadmin',
  standalone: true,
  imports: [RouterOutlet,RouterLink],
  templateUrl: './dashboardadmin.component.html',
  styleUrl: './dashboardadmin.component.css'
})
export class DashboardadminComponent implements OnInit{
  id: string | null = null;
    UserService: UserService = inject(UserService);
    user!:User;
    router: Router = inject(Router);
    isAuthorized: boolean = false;
  
    constructor(private route: ActivatedRoute) {}
  
    ngOnInit(): void {
      this.id = this.route.snapshot.params['idu'];
      this.UserService.getUserById(this.route.snapshot.params['idu']).subscribe(
        data=>this.user=data
      )
      const loggedInUser = this.UserService.getLoggedInUser();
      if (loggedInUser && loggedInUser.id === this.id) {
        this.isAuthorized = true;
      } else {
        this.router.navigate(['/userlogin']);
      }
    }
    onDisconnect() {
      this.UserService.logout()
      this.router.navigate(['']);
    }
}
