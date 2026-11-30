import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { User } from '../user';
import { UserService } from '../user.service';

@Component({
  selector: 'app-dashboarduser',
  standalone: true,
  imports: [RouterOutlet,RouterLink],
  templateUrl: './dashboarduser.component.html',
  styleUrl: './dashboarduser.component.css'
})
export class DashboarduserComponent implements OnInit{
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
