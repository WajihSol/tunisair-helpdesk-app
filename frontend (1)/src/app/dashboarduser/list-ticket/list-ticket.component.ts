import { Component, inject, OnInit } from '@angular/core';
import { Ticket } from '../../ticket';
import { TicketService } from '../../ticket.service';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-list-ticket',
  standalone: true,
  imports: [NgClass,DatePipe],
  templateUrl: './list-ticket.component.html',
  styleUrl: './list-ticket.component.css'
})
export class ListTicketComponent implements OnInit{
  tickets!:Ticket[]
  TicketService: TicketService = inject(TicketService);
  route: ActivatedRoute=inject(ActivatedRoute);
  id!:string

  ngOnInit(): void {
    this.id=this.route.parent?.snapshot.params['idu'];
    this.TicketService.getTicketbyUser(this.id).subscribe(
      data=>this.tickets=data
    );
  }

  ondelete(idt:string){
    this.TicketService.deleteTicket(idt).subscribe();
    alert("Ticket supprimer");
    this.TicketService.getTicketbyUser(this.id).subscribe(
      data=>this.tickets=data
    );
  }
}
