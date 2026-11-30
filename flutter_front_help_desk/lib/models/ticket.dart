class Ticket {
  final int id;
  final int userId;
  final String titre;
  final String description;
  final String statut;
  final String priorite;
  final String dateCreation;

  Ticket({
    required this.id,
    required this.userId,
    required this.titre,
    required this.description,
    required this.statut,
    required this.priorite,
    required this.dateCreation,
  });

  factory Ticket.fromJson(Map<String, dynamic> json) {
    return Ticket(
      id: json['id'],
      userId: json['user_id'],
      titre: json['titre'] ?? '',
      description: json['description'] ?? '',
      statut: json['statut'] ?? '',
      priorite: json['priorite'] ?? '',
      dateCreation: json['date_creation'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'user_id': userId,
      'titre': titre,
      'description': description,
      'statut': statut,
      'priorite': priorite,
      'date_creation': dateCreation,
    };
  }
}
