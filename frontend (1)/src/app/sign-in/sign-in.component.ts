import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { User } from '../user';
import { UserService } from '../user.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css'
})
export class SignInComponent implements OnInit {
  reference!: string; // Déclaration de la propriété de classe
  id!:string;
  userForm!: FormGroup;
  fb: FormBuilder = inject(FormBuilder);
  router: Router = inject(Router);
  user!: User[];
  UserService: UserService = inject(UserService);

  generateReference(): string {
   // Générer deux chiffres aléatoires
    const numbers = Math.floor(100 + Math.random() * 900);
    const numbers2 = Math.floor(1 + Math.random() * 9);

    // Combiner les lettres et les chiffres
    return "REF "+numbers2.toString()+"/"+numbers.toString();
  }

  generateid(): string {
    // Générer deux lettres aléatoires
    const letters = String.fromCharCode(
      Math.floor(Math.random() * 26) + 65,
      Math.floor(Math.random() * 26) + 65
    );

    // Générer deux chiffres aléatoires
    const numbers = Math.floor(10 + Math.random() * 90);

    // Combiner les lettres et les chiffres
    return letters +numbers.toString();
  }

  ngOnInit(): void {
    this.reference = this.generateReference();
    this.id =this.generateid();
    this.userForm = this.fb.nonNullable.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      dep: ['', [Validators.required]],
      ref:[this.reference],
      mail: ['', [Validators.required]],
      pwd: ['', [Validators.required]],
    });
    console.log(this.userForm.value);
  }

  ngcreer(mail:string){
    this.UserService.addUser(this.userForm.value).subscribe(
      response => {
        localStorage.setItem('state', 'connected');
        localStorage.setItem('loggedInUser', `${this.id}|${mail}`);
        this.router.navigate(["/dashboarduser", this.id]);
      },
      error => {
        alert("Erreur lors de la création du compte. Veuillez vérifier que le backend est en cours d'exécution.");
      }
    );
  }


}
