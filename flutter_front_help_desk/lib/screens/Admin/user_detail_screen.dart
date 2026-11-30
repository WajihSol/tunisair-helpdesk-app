import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../models/user.dart';
import '../../theme/app_theme.dart';
import '../../widgets/custom_app_bar.dart';

class UserDetailScreen extends StatefulWidget {
  final User user;
  const UserDetailScreen({super.key, required this.user});

  @override
  State<UserDetailScreen> createState() => _UserDetailScreenState();
}

class _UserDetailScreenState extends State<UserDetailScreen> {
  bool isAdmin = false;
  final passwordController = TextEditingController();

  @override
  void initState() {
    super.initState();
    isAdmin = widget.user.estadmin;
  }

  Future<void> _toggleAdmin() async {
    try {
      await ApiService.updateUserAdmin(widget.user.id, !isAdmin);
      setState(() => isAdmin = !isAdmin);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(isAdmin ? 'Admin activé' : 'Admin désactivé')),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    }
  }

  Future<void> _updatePassword() async {
    if (passwordController.text.isEmpty) return;

    try {
      await ApiService.updateUserPassword(
        widget.user.id,
        passwordController.text,
      );
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Mot de passe mis à jour')),
      );
      passwordController.clear();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: CustomAppBar(title: '${widget.user.prenom} ${widget.user.nom}'),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: CircleAvatar(
                radius: 50,
                backgroundColor:
                isAdmin ? AppTheme.primaryColor : Colors.grey,
                child: Text(
                  '${widget.user.nom[0]}${widget.user.prenom[0]}',
                  style: const TextStyle(fontSize: 32, color: Colors.white),
                ),
              ),
            ),
            const SizedBox(height: 24),
            _buildInfoCard('ID', widget.user.id.toString()),
            _buildInfoCard('Nom', widget.user.nom),
            _buildInfoCard('Prénom', widget.user.prenom),
            _buildInfoCard('Département', widget.user.dep),
            _buildInfoCard('Référence', widget.user.ref),
            _buildInfoCard('Email', widget.user.mail),

            // ---- bouton "Montrer ses Tickets" ----
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                icon: const Icon(Icons.list),
                label: const Text('Montrer ses Tickets'),
                onPressed: () {
                  Navigator.pushNamed(
                    context,
                    '/user-tickets',
                    arguments: widget.user.id,
                  );
                },
              ),
            ),
            const SizedBox(height: 24),

            // ---- toggle admin ----
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Statut Admin',
                      style:
                      TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    Switch(
                      value: isAdmin,
                      onChanged: (_) => _toggleAdmin(),
                      activeColor: AppTheme.primaryColor,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // ---- reset mot de passe ----

          ],
        ),
      ),
    );
  }

  Widget _buildInfoCard(String label, String value) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '$label: ',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            Expanded(child: Text(value)),
          ],
        ),
      ),
    );
  }
}
