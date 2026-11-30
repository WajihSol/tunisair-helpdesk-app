import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '../../user.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-changer-mdpadmin',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './changer-mdpadmin.component.html',
  styleUrl: './changer-mdpadmin.component.css'
})
export class ChangerMdpadminComponent implements OnInit{
  passwordForm!: FormGroup;
  userService: UserService = inject(UserService);
  fb: FormBuilder = inject(FormBuilder);
  id!:string;
  route: ActivatedRoute=inject(ActivatedRoute);

  constructor() {
  }
  ngOnInit(): void {
    this.id = this.route.parent?.snapshot.params['idu'];
    this.passwordForm = this.fb.group({
      newmdp: ['', [Validators.required, Validators.minLength(4)]],
      confirmmdp: ['', [Validators.required]]
    });
  }
  onSubmit() {
    if (this.passwordForm.valid) {
      const {newmdp, confirmmdp } = this.passwordForm.value;

      if (newmdp !== confirmmdp) {
        alert('Les nouveaux mots de passe ne correspondent pas.');
        return;
      }

      this.userService.changermdp(this.id, newmdp).subscribe(
        (response) => {
          alert('Mot de passe changé avec succès !');
          this.passwordForm.reset();
        }
      );
    } else {
      alert('Veuillez remplir tous les champs correctement.');
    }
  }
}
