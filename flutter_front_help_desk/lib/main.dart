import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'screens/login_screen.dart';
import 'screens/Admin/home_screen.dart';
import 'screens/User/user_home_screen.dart';
import 'screens/User/user_tickets_screen.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const TunisAirApp());
}

class TunisAirApp extends StatelessWidget {
  const TunisAirApp({super.key});

  Future<Widget> _startScreen() async {
    final prefs = await SharedPreferences.getInstance();
    final isLoggedIn = prefs.getBool('isLoggedIn') ?? false;
    final isAdmin = prefs.getBool('isAdmin') ?? false;

    if (!isLoggedIn) return const LoginScreen();
    if (isAdmin) return const HomeScreen();
    return const UserHomeScreen();
  }


  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Widget>(
      future: _startScreen(),
      builder: (context, snapshot) {
        final home = snapshot.connectionState == ConnectionState.done
            ? snapshot.data ?? const LoginScreen()
            : const Scaffold(
          body: Center(child: CircularProgressIndicator()),
        );

        return MaterialApp(
          title: 'TunisAir Ticket System',
          theme: AppTheme.lightTheme,
          home: home,
          debugShowCheckedModeBanner: false,
          onGenerateRoute: (settings) {
            // used by UserDetailScreen "Montrer ses Tickets"
            if (settings.name == '/user-tickets') {
              final userId = settings.arguments as int;
              return MaterialPageRoute(
                builder: (_) => UserTicketsScreen(userId: userId),
              );
            }
            return null;
          },
        );
      },
    );
  }
}
