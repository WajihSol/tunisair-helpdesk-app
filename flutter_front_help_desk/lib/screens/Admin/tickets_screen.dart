import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../models/ticket.dart';
import 'ticket_detail_screen.dart';
import '../../widgets/custom_app_bar.dart';

class TicketsScreen extends StatefulWidget {
  const TicketsScreen({super.key});

  @override
  State<TicketsScreen> createState() => _TicketsScreenState();
}

class _TicketsScreenState extends State<TicketsScreen> {
  List<Ticket> tickets = [];
  bool isLoading = true;
  String searchQuery = '';
  int selectedUserId = 0; // 0 = tous les utilisateurs

  @override
  void initState() {
    super.initState();
    _loadTickets();
  }

  // Fonction pour charger les tickets depuis l'API
  Future<void> _loadTickets() async {
    setState(() => isLoading = true);
    try {
      final allTickets = await ApiService.getTickets();
      setState(() {
        tickets = allTickets;
        isLoading = false;
      });
    } catch (e) {
      setState(() => isLoading = false);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur: $e')),
      );
    }
  }

  // Fonction pour supprimer un ticket
  Future<void> _deleteTicket(int id) async {
    bool confirm = await showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Supprimer le ticket'),
        content: const Text('Êtes-vous sûr de vouloir supprimer ce ticket ?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Annuler'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Supprimer', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    ) ?? false;

    if (!confirm) return;

    try {
      await ApiService.deleteTicket(id);
      setState(() {
        tickets.removeWhere((t) => t.id == id);
      });
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Ticket supprimé avec succès')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur lors de la suppression: $e')),
      );
    }
  }

  // Logique de filtrage et de tri
  List<Ticket> get _filteredTickets {
    var filtered = tickets.where((ticket) {
      final matchesSearch = ticket.titre.toLowerCase().contains(searchQuery.toLowerCase()) ||
          ticket.description.toLowerCase().contains(searchQuery.toLowerCase());
      final matchesUser = selectedUserId == 0 || ticket.userId == selectedUserId;
      return matchesSearch && matchesUser;
    }).toList();

    // Tri par priorité (Haute > Moyenne > Basse)
    filtered.sort((a, b) {
      final priorityOrder = {'Haute': 1, 'Moyenne': 2, 'Basse': 3};
      return (priorityOrder[a.priorite] ?? 3).compareTo(priorityOrder[b.priorite] ?? 3);
    });

    return filtered;
  }

  Color _getPriorityColor(String priority) {
    switch (priority.toLowerCase()) {
      case 'haute': return Colors.red;
      case 'moyenne': return Colors.orange;
      case 'basse': return Colors.green;
      default: return Colors.grey;
    }
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'ouvert': return Colors.blue;
      case 'en cours': return Colors.orange;
      case 'fermé': return Colors.green;
      default: return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Gestion Tickets'),
      body: Column(
        children: [
          _buildFilters(),
          Expanded(
            child: RefreshIndicator(
              onRefresh: _loadTickets,
              child: _buildTicketsList(),
            ),
          ),
        ],
      ),
    );
  }

  // Barre de recherche et filtre par utilisateur
  Widget _buildFilters() {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              onChanged: (value) => setState(() => searchQuery = value),
              decoration: InputDecoration(
                hintText: 'Rechercher...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                filled: true,
                fillColor: Colors.grey[100],
              ),
            ),
          ),
          const SizedBox(width: 8),
          DropdownButton<int>(
            value: selectedUserId,
            items: [
              const DropdownMenuItem(value: 0, child: Text('Tous')),
              ...tickets.map((t) => t.userId).toSet().map((id) => DropdownMenuItem(
                value: id,
                child: Text('User $id'),
              )),
            ],
            onChanged: (value) => setState(() => selectedUserId = value ?? 0),
          ),
        ],
      ),
    );
  }

  // Liste des tickets
  Widget _buildTicketsList() {
    if (isLoading) return const Center(child: CircularProgressIndicator());
    if (_filteredTickets.isEmpty) {
      return Center(child: Text(searchQuery.isEmpty ? 'Aucun ticket' : 'Aucun résultat'));
    }

    return ListView.builder(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      itemCount: _filteredTickets.length,
      itemBuilder: (context, index) {
        final ticket = _filteredTickets[index];
        return Card(
          elevation: 2,
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ListTile(
            contentPadding: const EdgeInsets.all(12),
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => TicketDetailScreen(ticket: ticket),
                ),
              ).then((_) => _loadTickets()); // Rafraîchir après retour
            },
            leading: CircleAvatar(
              backgroundColor: _getPriorityColor(ticket.priorite),
              child: Text(ticket.priorite[0].toUpperCase(),
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
            ),
            title: Text(ticket.titre, style: const TextStyle(fontWeight: FontWeight.bold)),
            subtitle: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 4),
                Text(ticket.description, maxLines: 1, overflow: TextOverflow.ellipsis),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: _getStatusColor(ticket.statut),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(ticket.statut, style: const TextStyle(color: Colors.white, fontSize: 10)),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      ticket.dateCreation.split('T')[0],
                      style: const TextStyle(fontSize: 11, color: Colors.grey),
                    ),
                  ],
                ),
              ],
            ),
            trailing: IconButton(
              icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
              onPressed: () => _deleteTicket(ticket.id),
            ),
          ),
        );
      },
    );
  }
}