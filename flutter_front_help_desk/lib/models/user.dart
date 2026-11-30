class User {
  final int id;
  final String nom;
  final String prenom;
  final String dep;
  final String ref;
  final bool estadmin;
  final String mail;
  final String pwd;

  User({
    required this.id,
    required this.nom,
    required this.prenom,
    required this.dep,
    required this.ref,
    required this.estadmin,
    required this.mail,
    required this.pwd,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      nom: json['nom'] ?? '',
      prenom: json['prenom'] ?? '',
      dep: json['dep'] ?? '',
      ref: json['ref'] ?? '',
      estadmin: json['estadmin'] == true ||
          json['estadmin'] == 1 ||
          json['estadmin'] == "1",

      mail: json['mail'] ?? '',
      pwd: json['pwd'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'nom': nom,
      'prenom': prenom,
      'dep': dep,
      'ref': ref,
      'estadmin': estadmin ? 1 : 0,
      'mail': mail,
      'pwd': pwd,
    };
  }
}
