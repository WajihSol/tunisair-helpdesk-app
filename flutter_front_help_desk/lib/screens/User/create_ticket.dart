import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../models/ticket.dart';

class CreateTicketScreen extends StatefulWidget {
  const CreateTicketScreen({super.key, required this.userId});

  final int userId; // id of the logged-in user

  @override
  State<CreateTicketScreen> createState() => _CreateTicketScreenState();
}

class _CreateTicketScreenState extends State<CreateTicketScreen> {
  final _formKey = GlobalKey<FormState>();

  final _titreController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _statutController = TextEditingController(text: 'Ouvert');
  final _dateController = TextEditingController();

  String _selectedPriorite = 'Moyenne'; // Basse / Moyenne / Haute

  @override
  void dispose() {
    _titreController.dispose();
    _descriptionController.dispose();
    _statutController.dispose();
    _dateController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    try {
      await ApiService.createTicket(
        Ticket(
          id: 0,
          userId: widget.userId,
          titre: _titreController.text,
          description: _descriptionController.text,
          statut: _statutController.text,     // always "Ouvert"
          priorite: _selectedPriorite,        // from dropdown
          dateCreation: _dateController.text.isEmpty
              ? DateTime.now().toString().split(' ')[0]
              : _dateController.text,
        ),
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Ticket créé avec succès!')),
      );
      Navigator.pop(context);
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
      appBar: AppBar(title: const Text('Créer un ticket')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: ListView(
            children: [
              TextFormField(
                controller: _titreController,
                decoration: const InputDecoration(labelText: 'Titre'),
                validator: (v) =>
                v == null || v.isEmpty ? 'Requis' : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _descriptionController,
                maxLines: 3,
                decoration:
                const InputDecoration(labelText: 'Description'),
                validator: (v) =>
                v == null || v.isEmpty ? 'Requis' : null,
              ),
              const SizedBox(height: 12),

              // Statut non modifiable
              TextFormField(
                controller: _statutController,
                decoration: const InputDecoration(labelText: 'Statut'),
                enabled: false,
              ),
              const SizedBox(height: 12),

              // Priorité: dropdown
              InputDecorator(
                decoration:
                const InputDecoration(labelText: 'Priorité'),
                child: DropdownButtonHideUnderline(
                  child: DropdownButton<String>(
                    value: _selectedPriorite,
                    items: const [
                      DropdownMenuItem(
                        value: 'Basse',
                        child: Text('Basse'),
                      ),
                      DropdownMenuItem(
                        value: 'Moyenne',
                        child: Text('Moyenne'),
                      ),
                      DropdownMenuItem(
                        value: 'Haute',
                        child: Text('Haute'),
                      ),
                    ],
                    onChanged: (value) {
                      setState(() {
                        _selectedPriorite = value ?? 'Moyenne';
                      });
                    },
                  ),
                ),
              ),
              const SizedBox(height: 12),

              TextFormField(
                controller: _dateController,
                decoration:
                const InputDecoration(labelText: 'Date création'),
                onTap: () {
                  _dateController.text =
                  DateTime.now().toString().split(' ')[0];
                },
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton(
                  onPressed: _submit,
                  child: const Text(
                    'Créer Ticket',
                    style: TextStyle(fontSize: 18),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
