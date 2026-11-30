import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../../user.service';
import { User } from '../../user';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-all-users',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './all-users.component.html',
  styleUrl: './all-users.component.css'
})
export class AllUsersComponent implements OnInit{
  UserService: UserService = inject(UserService);
  user!: User[];
  id: string | null = null;
  constructor(private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.id = this.route.parent?.snapshot.params['idu'];
    this.UserService.getUser().subscribe(
      data => this.user = data
    )
  }
  onload(){
    this.UserService.getUser().subscribe(
      data => this.user = data
    )
  }
  onActiveAdmin(id:string){
    this.UserService.updateUsertoAdmin(id,1).subscribe(
      res =>{
        this.onload()
        alert("Admin activer avec succées");
      }
    )
  }
  onDesactiveAdmin(id:string){
    this.UserService.updateUsertoAdmin(id,0).subscribe(
      res =>{
        this.onload()
        alert("Admin desactiver avec succées");
      }
    )
  }
}
