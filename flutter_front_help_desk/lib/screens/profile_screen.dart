import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';
import '../models/user.dart';
import '../widgets/custom_app_bar.dart';
import '../theme/app_theme.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  User? _user;
  bool _isLoading = true;

  final _nomController = TextEditingController();
  final _prenomController = TextEditingController();
  final _depController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadCurrentUser();
  }

  @override
  void dispose() {
    _nomController.dispose();
    _prenomController.dispose();
    _depController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _loadCurrentUser() async {
    final prefs = await SharedPreferences.getInstance();
    final userId = prefs.getInt('userId'); // make sure you set this at login

    if (userId == null) {
      setState(() => _isLoading = false);
      return;
    }

    final user = await ApiService.getUser(userId);
    if (!mounted) return;

    setState(() {
      _user = user;
      _isLoading = false;
      if (user != null) {
        _nomController.text = user.nom;
        _prenomController.text = user.prenom;
        _depController.text = user.dep;
        _emailController.text = user.mail;
      }
    });
  }

  Future<void> _saveProfile() async {
    if (_user == null) return;

    try {
      await ApiService.updateUserProfile(
        _user!.id,
        nom: _nomController.text.trim(),
        prenom: _prenomController.text.trim(),
        dep: _depController.text.trim(),
        mail: _emailController.text.trim(),
      );
      if (_passwordController.text.isNotEmpty) {
        await ApiService.updateUserPassword(
          _user!.id,
          _passwordController.text,
        );
      }

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Profil mis à jour')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Mon profil'),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _user == null
          ? const Center(child: Text('Utilisateur introuvable'))
          : SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            CircleAvatar(
              radius: 50,
              backgroundColor: AppTheme.primaryColor,
              child: Text(
                '${_user!.nom.isNotEmpty ? _user!.nom[0] : ''}'
                    '${_user!.prenom.isNotEmpty ? _user!.prenom[0] : ''}',
                style: const TextStyle(
                  fontSize: 32,
                  color: Colors.white,
                ),
              ),
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _nomController,
              decoration: const InputDecoration(labelText: 'Nom'),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: _prenomController,
              decoration: const InputDecoration(labelText: 'Prénom'),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: _depController,
              decoration:
              const InputDecoration(labelText: 'Département'),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: _emailController,
              decoration:
              const InputDecoration(labelText: 'Email'),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: _passwordController,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'Nouveau mot de passe (optionnel)',
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _saveProfile,
                child: const Text('Enregistrer'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

