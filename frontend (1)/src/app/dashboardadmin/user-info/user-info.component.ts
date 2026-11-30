import { Component, inject, OnInit } from '@angular/core';
import { User } from '../../user';
import { UserService } from '../../user.service';
import { ActivatedRoute } from '@angular/router';
import { TicketService } from '../../ticket.service';
import { Ticket } from '../../ticket';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-user-info',
  standalone: true,
  imports: [NgClass,DatePipe],
  templateUrl: './user-info.component.html',
  styleUrl: './user-info.component.css'
})
export class UserInfoComponent implements OnInit{
  user!: User;
  UserService: UserService = inject(UserService);
  TicketService: TicketService = inject(TicketService);
  id: string | null = null;
  Tickets!:Ticket[];
  constructor(private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.id = this.route.snapshot.params['iduu'];
    this.UserService.getUserById(this.route.snapshot.params['iduu']).subscribe(
      data => this.user = data
    )
  }
  onshow(id:string){
    this.TicketService.getTicketbyUser(id).subscribe(
      data => this.Tickets=data
    )
  }
  ondelete(idt:string){
    this.TicketService.deleteTicket(idt).subscribe();
    alert("Ticket supprimer");
    this.TicketService.getTicket().subscribe(
      data=>this.Tickets=data
    );
  }

}
