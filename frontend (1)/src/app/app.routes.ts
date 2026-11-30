import { Routes } from '@angular/router';
import { UserloginComponent } from './userlogin/userlogin.component';
import { DashboarduserComponent } from './dashboarduser/dashboarduser.component';
import { ErreurComponent } from './erreur/erreur.component';
import { guardGuard } from './guard.guard';
import { DashboardadminComponent } from './dashboardadmin/dashboardadmin.component';
import { HomeComponent } from './dashboarduser/home/home.component';
import { IAComponent } from './dashboarduser/ia/ia.component';
import { TicketComponent } from './dashboarduser/ticket/ticket.component';
import { ListTicketComponent } from './dashboarduser/list-ticket/list-ticket.component';
import { ChangerMdpComponent } from './dashboarduser/changer-mdp/changer-mdp.component';
import { SignInComponent } from './sign-in/sign-in.component';
import { HomeadminComponent } from './dashboardadmin/homeadmin/homeadmin.component';
import { AllUsersComponent } from './dashboardadmin/all-users/all-users.component';
import { AllProbComponent } from './dashboardadmin/all-prob/all-prob.component';
import { ChangerMdpadminComponent } from './dashboardadmin/changer-mdpadmin/changer-mdpadmin.component';
import { UserInfoComponent } from './dashboardadmin/user-info/user-info.component';

export const routes: Routes = [
    {path:'userlogin',title:'Se connecter',component:UserloginComponent},
    {path:'dashboarduser/:idu',title:'connecter', component:DashboarduserComponent,canActivate:[guardGuard],
        children:[
            {path:'home',title:'Acceuil',component:HomeComponent},
            {path:'ia',title:'IA',component:IAComponent},
            {path:'ticket',title:'Ouvrir un ticket',component:TicketComponent},
            {path:'list-ticket',title:'list de vos tickets',component:ListTicketComponent},
            {path:'changer-mdp',title:'changer votre mdp',component:ChangerMdpComponent},
            {path:'',redirectTo:'home',pathMatch:'full'}
        ]
    },
    {path:'sign-in',title:'Créer un compte',component:SignInComponent},
    {path:'dashboardadmin/:idu',title:'connecter', component:DashboardadminComponent,canActivate:[guardGuard],
        children:[
            {path:'homeadmin',title:'Acceuil',component:HomeadminComponent},
            {path:'all-users',title:'Tous les utulisateurs',component:AllUsersComponent},
            {path:'all-prob',title:'Tous les Tickets',component:AllProbComponent},
            {path:'changer-mdpadmin',title:'changer votre mdp',component:ChangerMdpadminComponent},
            {path:'user-info/:iduu',title:'information sur l utulisateur',component:UserInfoComponent},
            {path:'',redirectTo:'homeadmin',pathMatch:'full'}
        ]
    },
    {path:'',redirectTo:'userlogin',pathMatch:'full'},
    {path:'**',title:'Erreur',component:ErreurComponent}
];
