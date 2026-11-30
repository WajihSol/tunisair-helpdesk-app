import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketService } from '../../ticket.service';
import { UserService } from '../../user.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './ticket.component.html',
  styleUrl: './ticket.component.css'
})
export class TicketComponent implements OnInit{
  ticketForm!: FormGroup;
  UserService: UserService = inject(UserService);
  TicketService: TicketService = inject(TicketService);
  fb:FormBuilder =inject(FormBuilder);
  route: ActivatedRoute=inject(ActivatedRoute);
  id!:string;

  constructor() {}

  ngOnInit() {
    this.id = this.route.parent?.snapshot.params['idu'];
    this.ticketForm = this.fb.group({
      user_id:[this.id],
      titre: ['', Validators.required],
      description: ['', Validators.required],
      statut: ['ouvert', Validators.required],
      priorite: ['basse', Validators.required],
      date_creation: [{ value: new Date(), disabled: true }],
    });
  }

  onSubmit() {
    if (this.ticketForm.valid) {
      console.log('Ticket ouvert avec les données : ', this.ticketForm.value);
      this.TicketService.addTicket(this.ticketForm.value).subscribe();
      alert("ticket ajouter avec succées ")

    } else {
      console.log('Le formulaire est invalide');
    }
  }
}
