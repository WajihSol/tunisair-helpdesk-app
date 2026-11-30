import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../user.service';
import { Router, RouterLink } from '@angular/router';
import { User } from '../user';

@Component({
  selector: 'app-userlogin',
  standalone: true,
  imports: [ReactiveFormsModule,RouterLink],
  templateUrl: './userlogin.component.html',
  styleUrl: './userlogin.component.css'
})
export class UserloginComponent implements OnInit {
  readonly UserService: UserService = inject(UserService);
  title = 'tunisair';
  userForm!: FormGroup;
  fb: FormBuilder = inject(FormBuilder);
  router: Router = inject(Router);
  user!: User[];
  loginError: boolean = false;
  ngOnInit(): void {
    this.userForm = this.fb.nonNullable.group({
      login: ['', [Validators.required,Validators.email]],
      pwd: ['', [Validators.required]],
    });
  }

  onConnect(login: string, pwd: string) {
      this.UserService.getUser().subscribe(
        data => {
          this.user = data;
          this.UserService.Login(login, pwd, this.user).subscribe(
            response => {
              if (response) {
                const connectedUser = this.user.find(u => u.mail === login && u.pwd === pwd);
                if (connectedUser) {
                  if(connectedUser.estadmin==true){
                    this.router.navigate(["/dashboardadmin", connectedUser.id]);
                    return;
                  }
                  else{
                    this.router.navigate(["/dashboarduser", connectedUser.id]);
                    return;
                  }
                  
                }
              } else {
                this.loginError = true;
                alert("email est mot de passe Introuvable");
              }
            }
          );
        },
        error => {
          this.loginError = true;
          alert("Erreur de connexion au serveur. Veuillez vérifier que le backend est en cours d'exécution.");
        }
      );
    }
    
}
