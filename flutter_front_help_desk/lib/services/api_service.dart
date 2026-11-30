import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/user.dart';
import '../models/ticket.dart';

class ApiService {
  //static const String baseUrl = 'http://10.0.2.2:3000'; // For Android emulator
   static const String baseUrl = 'http://localhost:3000'; // For web/iOS


  // User methods
  static Future<List<User>> getUsers() async {
    final response = await http.get(Uri.parse('$baseUrl/users'));
    if (response.statusCode == 200) {
      List<dynamic> data = json.decode(response.body);
      return data.map((json) => User.fromJson(json)).toList();
    }
    throw Exception('Failed to load users');
  }

  static Future<User?> getUser(int id) async {
    final response = await http.get(Uri.parse('$baseUrl/users/$id'));
    if (response.statusCode == 200) {
      return User.fromJson(json.decode(response.body));
    }
    return null;
  }

  // 🔐 Login: call POST /login with mail + pwd, return a User object
  static Future<User> login(String mail, String pwd) async {
    final response = await http.post(
      Uri.parse('$baseUrl/login'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'mail': mail, 'pwd': pwd}),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body) as Map<String, dynamic>;
      return User.fromJson(data);
    } else if (response.statusCode == 401) {
      throw Exception('Identifiants invalides');
    } else {
      throw Exception('Erreur serveur (${response.statusCode})');
    }
  }


  static Future<void> updateUserAdmin(int id, bool isAdmin) async {
    await http.patch(
      Uri.parse('$baseUrl/users/$id'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'ad': isAdmin ? 1 : 0}),
    );
  }

  static Future<void> updateUserPassword(int id, String newPassword) async {
    await http.patch(
      Uri.parse('$baseUrl/users/$id/password'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'newmdp': newPassword}),
    );
  }

  static Future<void> updateUserProfile(
    int id, {
    required String nom,
    required String prenom,
    required String dep,
    required String mail,
  }) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/users/$id/profile'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'nom': nom,
        'prenom': prenom,
        'dep': dep,
        'mail': mail,
      }),
    );
    if (response.statusCode != 200) {
      throw Exception('Erreur mise à jour profil (${response.statusCode})');
    }
  }

  static Future<void> createUser(User user) async {
    await http.post(
      Uri.parse('$baseUrl/users'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode(user.toJson()),
    );
  }

  // Ticket methods
  static Future<List<Ticket>> getTickets() async {
    final response = await http.get(Uri.parse('$baseUrl/ticket'));
    if (response.statusCode == 200) {
      List<dynamic> data = json.decode(response.body);
      return data.map((json) => Ticket.fromJson(json)).toList();
    }
    throw Exception('Failed to load tickets');
  }

  static Future<List<Ticket>> getUserTickets(int userId) async {
    final response = await http.get(Uri.parse('$baseUrl/ticket/$userId'));
    if (response.statusCode == 200) {
      List<dynamic> data = json.decode(response.body);
      return data.map((json) => Ticket.fromJson(json)).toList();
    }
    throw Exception('Failed to load user tickets');
  }

  static Future<Ticket?> getTicket(int id) async {
    final response = await http.get(Uri.parse('$baseUrl/ticket/$id/idticket'));
    if (response.statusCode == 200) {
      List<dynamic> data = json.decode(response.body);
      return Ticket.fromJson(data[0]);
    }
    return null;
  }

  static Future<void> updateTicketStatus(int id, String status) async {
    await http.patch(
      Uri.parse('$baseUrl/ticket/$id/idticket'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'ch': status}),
    );
  }

  static Future<void> deleteTicket(int id) async {
    await http.delete(Uri.parse('$baseUrl/ticket/$id'));
  }

  static Future<void> createTicket(Ticket ticket) async {
    await http.post(
      Uri.parse('$baseUrl/ticket'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode(ticket.toJson()),
    );
  }
  // signup methods
  static Future<void> signupStart({
    required String nom,
    required String prenom,
    required String dep,
    required String mail,
    required String pwd,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/signup/start'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'nom': nom,
        'prenom': prenom,
        'dep': dep,
        'mail': mail,
        'pwd': pwd,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Erreur inscription: ${response.body}');
    }
  }

  static Future<void> signupVerify({
    required String mail,
    required String code,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/signup/verify'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'mail': mail,
        'code': code,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Code invalide: ${response.body}');
    }
  }

}
