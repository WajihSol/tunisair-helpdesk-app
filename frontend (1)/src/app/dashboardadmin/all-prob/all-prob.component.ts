import { Component, inject, OnInit } from '@angular/core';
import { Ticket } from '../../ticket';
import { TicketService } from '../../ticket.service';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-all-prob',
  standalone: true,
  imports: [NgClass,DatePipe],
  templateUrl: './all-prob.component.html',
  styleUrl: './all-prob.component.css'
})
export class AllProbComponent implements OnInit{
  tickets!: Ticket[]
  TicketService: TicketService = inject(TicketService);
  route: ActivatedRoute = inject(ActivatedRoute);
  ngOnInit(): void {
    this.TicketService.getTicket().subscribe(
      data => this.tickets = data 
    )
  }
  onload(){
    this.TicketService.getTicket().subscribe(
      data => this.tickets = data
    )
  }
  ondelete(idt:string){
    this.TicketService.deleteTicket(idt).subscribe();
    this.TicketService.getTicket().subscribe(
      res =>{
        this.onload()
        alert("Ticket supprimer");
      }
    );
  }
  onClose(id:string){
    this.TicketService.closeTicket(id,"fermé").subscribe(
      res =>{
        this.onload()
        alert("Ticket fermée avec succées");
      }
    );
  }
}
