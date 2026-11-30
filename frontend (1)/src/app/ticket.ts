export class Ticket {
    constructor(
        public id:string,
        public user_id:string,
        public titre:string,
        public description:string,
        public statut:string,
        public priorite:string,
        public date_creation:Date
    ){}
}
